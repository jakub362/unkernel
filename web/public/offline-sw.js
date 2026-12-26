// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// The page without a network. src/offline.ts registers this worker, at
// scope /, only once an app is kept for offline use, and removes it with the
// last one (.agents/web.md, Offline). Two caches, both filled by the page:
// - kw-offline-shell-<build>: "/" and the build's files. "/" comes from the
//   network when it answers within NAV_MS, so an online load is the newest
//   deploy and never the copy; /assets/ names hold their contents' hash, so
//   the copy is used first.
// - kw-offline-image: the system image in pieces of 256 KiB, each under
//   /distros/<name>?c=<number>. A Range request that the pieces cover is
//   answered from them; another goes to the network, and its pieces are
//   added, so what an app has read once it can read again offline.
// Everything else, the guest's preview (/vm/, vm-sw.js) included, is not
// touched. A plain script, as vm-sw.js.
"use strict";

/** The page's folder on its site ("/", or KW_BASE): this script is in it. */
const ROOT = new URL("./", self.location.href).pathname;
const NAV_MS = 4000, CHUNK = 262144;
const IMAGE = "kw-offline-image", SHELL = "kw-offline-shell-";
/** Pieces kept of what is read along the way: 3 GiB. */
const MAX_PIECES = 12288;
const IMAGE_RE = /^\/distros\/[a-z0-9]+-[0-9a-f]{16}\.erofs$/;
const RELAYED = ["vm/", "mirror/", "wisp/"].map((d) => ROOT + d);

self.addEventListener("install", () => { self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(self.clients.claim()); });

self.addEventListener("fetch", (e) => {
	const url = new URL(e.request.url);
	if (e.request.method !== "GET") return;
	// The image may be on another site (KW_NET): its pieces go by its path all the same.
	if (IMAGE_RE.test(url.pathname)) {
		const m = /^bytes=(\d+)-(\d+)$/.exec(e.request.headers.get("range") ?? "");
		if (m && !e.request.headers.has("x-kw-keep")) e.respondWith(image(e, url.pathname, Number(m[1]), Number(m[2])));
	} else if (url.origin !== location.origin || RELAYED.some((d) => url.pathname.startsWith(d))) return;
	else if (url.pathname.startsWith(`${ROOT}assets/`)) e.respondWith(kept(url.pathname).then((r) => r ?? fetch(e.request)));
	else if (e.request.mode !== "navigate" || url.pathname === ROOT) e.respondWith(fromNetwork(e.request, url.pathname));
});

/** The shell's copy of a path: the newest build's that has it. */
async function kept(path) {
	for (const name of (await caches.keys()).filter((n) => n.startsWith(SHELL)).reverse()) {
		const r = await (await caches.open(name)).match(path);
		if (r) return r;
	}
}

async function fromNetwork(request, path) {
	const net = fetch(request);
	const copy = await Promise.race([net.then(() => null, () => kept(path)), new Promise((r) => setTimeout(r, NAV_MS)).then(() => kept(path))]);
	return copy ?? net;
}

/** The numbers of the pieces here, per image; read once per life of this worker. */
const have = new Map();
function pieces(path) {
	let p = have.get(path);
	if (!p) have.set(path, p = caches.open(IMAGE).then(async (c) => new Set((await c.keys()).map((r) => new URL(r.url)).filter((u) => u.pathname === path).map((u) => Number(u.searchParams.get("c"))))));
	return p;
}
// The page added or removed pieces: look again.
self.addEventListener("message", (e) => {
	if (e.data?.t !== "kw-offline") return;
	have.clear();
	e.ports[0]?.postMessage("ok");
});

/**
 * Where an answer had to stop without a network, and when: the guest's kernel
 * reads ahead, so a request asks for more than the program needs, and one
 * missing piece must not take the ones here with it. The answer gives the
 * pieces up to the missing one and breaks off; the disk (js/core/block.ts)
 * keeps those and asks for the rest again, which is refused for good
 * (`REFUSE`), so the kernel gets an error for its read-ahead, which it
 * ignores. A program that does need a missing piece asks for it alone, and
 * that request fails as any does without a network: it waits for one.
 */
const cut = new Map(), CUT_MS = 5000, REFUSE = 410;

async function image(e, path, from, to) {
	const set = await pieces(path), c0 = Math.floor(from / CHUNK), c1 = Math.floor(to / CHUNK);
	let n = 0; // pieces here from the first on
	while (c0 + n <= c1 && set.has(c0 + n)) n++;
	if (c0 + n > c1) {
		const r = await fromPieces(path, from, to, c0, n, true);
		if (r) return r;
	}
	try {
		const r = await fetch(e.request);
		if (r.status === 206 && from % CHUNK === 0 && set.size < MAX_PIECES) e.waitUntil(learn(path, from, r.clone(), set).catch(() => {}));
		return r;
	} catch (err) {
		if (n) {
			cut.set(c0 + n, Date.now());
			const r = await fromPieces(path, from, to, c0, n, false);
			if (r) return r;
		}
		let later = Date.now() - (cut.get(c0) ?? 0) < CUT_MS;
		for (let c = c0 + 1; !later && c <= c1; c++) later = set.has(c);
		if (later) return new Response(null, { status: REFUSE });
		throw err;
	}
}

/** An answer to [from, to] from n pieces from c0 on; `whole`: they are all of it, else it breaks off after them. */
async function fromPieces(path, from, to, c0, n, whole) {
	const cache = await caches.open(IMAGE);
	const found = await Promise.all(Array.from({ length: n }, (_, i) => cache.match(`${path}?c=${c0 + i}`)));
	if (!found.every(Boolean)) { have.delete(path); return null; } // the browser dropped some
	const size = Number(found[0].headers.get("x-kw-size")), end = Math.min(to, size - 1);
	const blob = new Blob(await Promise.all(found.map((r) => r.blob()))).slice(from - c0 * CHUNK, end + 1 - c0 * CHUNK);
	const body = whole ? blob : new ReadableStream({
		async start(c) {
			c.enqueue(new Uint8Array(await blob.arrayBuffer()));
			// Not at once: an error drops what is still queued.
			setTimeout(() => c.error(new Error("offline")), 200);
		},
	});
	return new Response(body, { status: 206, headers: head(found[0], from, end, size, end - from + 1) });
}

function head(from, a, b, size, length) {
	return {
		"content-type": "application/octet-stream", "content-range": `bytes ${a}-${b}/${size}`, "content-length": String(length), "accept-ranges": "bytes",
		etag: from.headers.get("etag") ?? "", "cross-origin-resource-policy": "same-origin", "cache-control": "no-store",
	};
}

/** Keep the whole pieces of a Range answer (offline.ts keepRange() does the same for what is asked for). */
async function learn(path, from, r, set) {
	const size = Number(/\/(\d+)$/.exec(r.headers.get("content-range") ?? "")?.[1]);
	const data = await r.arrayBuffer(), cache = await caches.open(IMAGE);
	if (!size) return;
	for (let at = 0; at < data.byteLength; at += CHUNK) {
		const c = (from + at) / CHUNK, end = Math.min(at + CHUNK, data.byteLength);
		if (set.has(c) || (end - at < CHUNK && from + end !== size)) continue;
		await cache.put(`${path}?c=${c}`, new Response(data.slice(at, end), { headers: { "x-kw-size": String(size), etag: r.headers.get("etag") ?? "" } }));
		set.add(c);
	}
}
