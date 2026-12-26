// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
//
// unkernel-kde: jeden darmowy Worker, ktory trzyma cala strone "Linux z KDE
// w przegladarce" (fork unkernela). Co robi i po co:
//
//   1. STRONA. Pliki strony i jadro Linuksa leza w Static Assets tego Workera
//      i ida do przegladarki bez uruchamiania kodu (te zapytania sa darmowe).
//   2. /distros/NAZWA.erofs: OBRAZ SYSTEMU. Plik ma ponad 1 GB, a Cloudflare
//      przyjmuje pliki do 25 MiB, wiec lezy w kawalkach po 1 MiB
//      (/distros/NAZWA.erofs.d/00000 i dalej). Przegladarka prosi o maly
//      wycinek (naglowek Range), a Worker sklada go z kawalkow. Zastepuje
//      R2, ktore wymaga karty.
//   3. /wisp/: INTERNET dla Linuksa. Przegladarka nie umie otworzyc zwyklego
//      polaczenia TCP. Linux wysyla je tu przez WebSocket (protokol Wisp v1),
//      a Durable Object otwiera je naprawde. Przyjmuje tylko strony z
//      ALLOWED_HOSTS i tylko TCP, bez portow pocztowych.
//      Cloudflare nie pozwala Workerom laczyc sie w ten sposob z serwerami
//      stojacymi za Cloudflare, wiec czesc stron sie nie otworzy.
//      WISP=off w zmiennych Workera wylacza te czesc.
//      /files/: gotowe programy, ktorych nikt inny nie wydaje na ARM (Arduino
//      IDE 2), w kawalkach po 20 MiB, tez w Static Assets.
//   4. /mirror/deb/: PACZKI. Przekazuje pliki z deb.debian.org, zeby apt i
//      Discover szly zwyklym pobieraniem, a nie przez punkt 3.
//      /mirror/steam/ tak samo przekazuje pliki klienta Steam prosto z serwera
//      Valve (nic nie jest tu przechowywane): przegladarka nie moze pobrac ich
//      sama, a Linux w emulatorze robi to wielokrotnie wolniej.
//      /mirror/aptoide/ to samo dla katalogu aplikacji na Androida (tylko
//      wyszukiwanie; pliki .apk Linux pobiera sam, prosto od Aptoide).
//
// Limity darmowego planu: 100 000 uruchomien Workera dziennie (punkty 2-4).
import { DurableObject } from "cloudflare:workers";
import { connect } from "cloudflare:sockets";

const CHUNK = 1048576;
/** The largest range answered: a free Worker may read 50 assets per request. */
const MAX_RANGE = 32 * CHUNK;
/** Pages that may use /wisp/ and /mirror/, besides this Worker's own. */
const ALLOWED_HOSTS = ["skj-tech.online"];
const BLOCKED_PORTS = new Set([25, 465, 587]);
const ISOLATED = {
	"cross-origin-opener-policy": "same-origin",
	"cross-origin-embedder-policy": "require-corp",
	"cross-origin-resource-policy": "same-origin",
};
const text = (status, body, headers = {}) => new Response(body, { status, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", ...ISOLATED, ...headers } });

export function allowed(request, url) {
	const o = request.headers.get("origin");
	if (!o) return false;
	let h;
	try { h = new URL(o).hostname; } catch { return false; }
	return h === url.hostname || ALLOWED_HOSTS.some((a) => h === a || h.endsWith(`.${a}`));
}

/** One image, from its pieces. The size is in the index asset NAME.d/size. */
async function image(request, env, url) {
	if (request.method !== "GET" && request.method !== "HEAD") return text(405, "GET or HEAD\n");
	const m = /^\/distros\/([a-z0-9]+-[0-9a-f]{16}\.erofs)$/.exec(url.pathname);
	const piece = (n) => env.ASSETS.fetch(new URL(`/distros/${m[1]}.d/${n}`, url.origin));
	const idx = m && await piece("size");
	if (!idx?.ok) return text(404, "no such image\n");
	const size = Number(await idx.text());
	const headers = {
		...ISOLATED, "accept-ranges": "bytes", "content-type": "application/octet-stream",
		etag: `"${m[1]}"`, "cache-control": "public, max-age=31536000, immutable",
	};
	if (request.method === "HEAD") return new Response(null, { headers: { ...headers, "content-length": String(size) } });
	const r = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get("range") ?? "");
	if (!r) return text(400, `this image has ${size} bytes: ask for a part of it (Range: bytes=0-1048575)\n`);
	const from = Number(r[1]), to = Math.min(size - 1, r[2] === "" ? Infinity : Number(r[2]), from + MAX_RANGE - 1);
	if (from >= size || to < from) return text(416, "", { "content-range": `bytes */${size}` });
	let n = Math.floor(from / CHUNK);
	const last = Math.floor(to / CHUNK);
	const read = async (i) => {
		const res = await piece(String(i).padStart(5, "0"));
		if (!res.ok) throw new Error(`piece ${i}: ${res.status}`);
		const b = new Uint8Array(await res.arrayBuffer()), at = i * CHUNK;
		return b.subarray(Math.max(0, from - at), Math.min(b.length, to + 1 - at));
	};
	const head = await read(n);
	const body = n === last ? head : new ReadableStream({
		start(c) { c.enqueue(head); },
		async pull(c) {
			c.enqueue(await read(++n));
			if (n === last) c.close();
		},
	});
	return new Response(body, { status: 206, headers: { ...headers, "content-range": `bytes ${from}-${to}/${size}`, "content-length": String(to - from + 1) } });
}

/** Valve's manifest of the Steam client and the packages it names, as they come. */
async function steam(request, url) {
	const p = /^\/mirror\/steam\/(steam_client_linuxarm64|[a-z0-9_]+\.zip\.(?:[0-9a-f]{40}|vz\.[0-9a-f]{40}_\d+))$/.exec(url.pathname)?.[1];
	if (!p || request.method !== "GET") return text(404, "not mirrored\n");
	const res = await fetch(`https://client-update.steamstatic.com/${p}`);
	const out = new Response(res.body, res);
	for (const [k, v] of Object.entries(ISOLATED)) out.headers.set(k, v);
	return out;
}

/** Aptoide's public catalogue: a search, or one app's newest file. */
async function aptoide(request, url) {
	const p = /^\/mirror\/aptoide\/api\/7\/(apps\/search|app\/getMeta)$/.exec(url.pathname)?.[1];
	if (!p || request.method !== "GET") return text(404, "not mirrored\n");
	const to = new URL(`https://ws75.aptoide.com/api/7/${p}`);
	for (const k of ["query", "limit", "trusted", "package_name"]) if (url.searchParams.has(k)) to.searchParams.set(k, url.searchParams.get(k).slice(0, 200));
	const res = await fetch(to, { headers: { "user-agent": "unkernel-android-store/1.0" }, cf: { cacheEverything: true, cacheTtlByStatus: { "200-299": 3600, "300-599": 0 } } });
	return new Response(res.body, { status: res.status, headers: { "content-type": "application/json", "cache-control": "no-store", ...ISOLATED } });
}

/** deb.debian.org's files, for apt. */
async function mirror(request, url) {
	if (url.pathname.startsWith("/mirror/aptoide/")) return aptoide(request, url);
	if (url.pathname.startsWith("/mirror/steam/")) return steam(request, url);
	const p = /^\/mirror\/deb(\/debian(?:-security)?\/[A-Za-z0-9._~+:%\/-]*)$/.exec(url.pathname)?.[1];
	if (!p || (request.method !== "GET" && request.method !== "HEAD")) return text(404, "not mirrored\n");
	const h = new Headers();
	for (const k of ["range", "if-modified-since", "if-none-match", "if-range"]) if (request.headers.has(k)) h.set(k, request.headers.get(k));
	const res = await fetch(`https://deb.debian.org${p}`, { method: request.method, headers: h, cf: p.includes("/pool/") ? { cacheEverything: true, cacheTtl: 604800 } : undefined });
	const out = new Response(res.body, res);
	for (const [k, v] of Object.entries(ISOLATED)) out.headers.set(k, v);
	return out;
}

const VM = `<!doctype html><meta charset="utf-8"><title>unkernel preview</title><p>This preview is answered by the unkernel page that runs the machine. Reload normally, or open the preview again from that page. <a href="/">Open unkernel</a>`;

export default {
	async fetch(request, env) {
		const url = new URL(request.url);
		try {
			if (url.pathname.startsWith("/distros/")) return await image(request, env, url);
			if (url.pathname.startsWith("/mirror/")) return await mirror(request, url);
			if (url.pathname.startsWith("/vm/")) return new Response(VM, { status: 503, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", ...ISOLATED } });
			if (url.pathname === "/wisp/") {
				if (request.headers.get("upgrade")?.toLowerCase() !== "websocket") return text(426, "Internet dla Linuksa na tej stronie (Wisp v1, WebSocket).\n");
				if (env.WISP === "off") return text(503, "wylaczone (WISP=off)\n");
				if (!allowed(request, url)) return text(403, "tylko dla strony, ktora jest na tym Workerze\n");
				return await env.WISP_ROOM.get(env.WISP_ROOM.newUniqueId()).fetch(request);
			}
			return await env.ASSETS.fetch(request);
		} catch (e) {
			console.error(url.pathname, e);
			return text(502, "blad Workera\n");
		}
	},
};

const CONNECT = 1, DATA = 2, CONTINUE = 3, CLOSE = 4;
const CREDIT = 128, MAX_STREAMS = 256;
/**
 * What may be on its way to a page that says what it took (js/core/net-wisp.ts):
 * of one connection, and of all (then only what the page will confirm, which
 * it does by the quarter of WINDOW). A WebSocket here takes whatever is sent and
 * keeps it in memory, and past 128 MB the object is killed with every connection.
 */
const WINDOW = 4 << 20, WINDOW_ALL = 24 << 20;

/** One page's connections (Wisp v1): one object per WebSocket, nothing stored. */
export class Wisp extends DurableObject {
	async fetch() {
		const [client, ws] = Object.values(new WebSocketPair());
		ws.accept();
		ws.binaryType = "arraybuffer";
		const streams = new Map();
		let counts = false, sent = 0, waiting = [];
		const wake = () => { const w = waiting; waiting = []; for (const f of w) f(); };
		const send = (type, id, body = new Uint8Array()) => {
			const b = new Uint8Array(5 + body.length);
			b[0] = type;
			new DataView(b.buffer).setUint32(1, id, true);
			b.set(body, 5);
			try { ws.send(b); } catch { /* it closed */ }
		};
		const credit = (id) => { const b = new Uint8Array(id ? 4 : 8), v = new DataView(b.buffer); v.setUint32(0, CREDIT, true); if (!id) v.setUint32(4, WINDOW, true); send(CONTINUE, id, b); };
		const end = (id, reason) => {
			const s = streams.get(id);
			if (!s) return;
			streams.delete(id);
			sent -= s.sent;
			wake();
			if (reason !== undefined) send(CLOSE, id, new Uint8Array([reason]));
			s.socket.close().catch(() => {});
		};
		const open = (id, body) => {
			const port = body[1] | (body[2] << 8), host = new TextDecoder().decode(body.subarray(3));
			if (body[0] !== 1 || BLOCKED_PORTS.has(port)) return send(CLOSE, id, new Uint8Array([0x48]));
			if (!port || !/^[A-Za-z0-9._:-]{1,253}$/.test(host)) return send(CLOSE, id, new Uint8Array([0x41]));
			if (streams.has(id) || streams.size >= MAX_STREAMS) return send(CLOSE, id, new Uint8Array([0x49]));
			let socket;
			try { socket = connect({ hostname: host, port }, { allowHalfOpen: true }); } catch { return send(CLOSE, id, new Uint8Array([0x42])); }
			const s = { socket, writer: socket.writable.getWriter(), queue: Promise.resolve(), taken: 0, sent: 0 };
			streams.set(id, s);
			socket.closed.catch(() => {});
			(async () => {
				try {
					await socket.opened;
					for await (const part of socket.readable) {
						if (streams.get(id) !== s) return;
						for (let i = 0; i < part.length; i += 65536) send(DATA, id, part.subarray(i, i + 65536));
						s.sent += part.length;
						sent += part.length;
						while (counts && s.sent && (s.sent >= WINDOW || (sent >= WINDOW_ALL && s.sent >= WINDOW / 4)) && streams.get(id) === s) await new Promise((f) => waiting.push(f));
					}
					end(id, 0x02);
				} catch {
					// Not logged: the logs would list the sites somebody visits.
					end(id, 0x44);
				}
			})();
		};
		ws.addEventListener("message", ({ data }) => {
			if (!(data instanceof ArrayBuffer) || data.byteLength < 5) return;
			const b = new Uint8Array(data), id = new DataView(data).getUint32(1, true), body = b.subarray(5);
			if (b[0] === CONNECT) return open(id, body);
			if (b[0] === CONTINUE && !id) counts = true;
			const s = streams.get(id);
			if (!s) return;
			if (b[0] === CONTINUE && body.length >= 4) {
				const n = Math.min(new DataView(data).getUint32(5, true), s.sent);
				s.sent -= n;
				sent -= n;
				return wake();
			}
			if (b[0] === CLOSE) return end(id);
			if (b[0] !== DATA) return;
			s.queue = s.queue.then(() => s.writer.write(body)).then(() => {
				if (++s.taken >= CREDIT / 2 && streams.get(id) === s) { s.taken = 0; credit(id); }
			}).catch(() => end(id, 0x03));
		});
		const stop = () => { for (const id of [...streams.keys()]) end(id); };
		ws.addEventListener("close", () => { stop(); try { ws.close(); } catch { /* closed */ } });
		ws.addEventListener("error", stop);
		credit(0);
		return new Response(null, { status: 101, webSocket: client });
	}
}
