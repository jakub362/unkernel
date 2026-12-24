#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
//
// home.mjs KEY: a way out to the internet for the Linux of the unkernel-kde
// page, through the network of the computer that runs this (Node 22 or newer).
// The page's own server is a Cloudflare Worker, which cannot reach sites that
// are behind Cloudflare themselves (Discord, ChatGPT, Canva...); it passes
// those connections, and only those, on to here.
//
//   docker run -d --restart unless-stopped --name unkernel-home node:22-alpine sh -c \
//     'wget -qO /tmp/home.mjs https://unkernel-kde.skj-tech.workers.dev/home.mjs && exec node /tmp/home.mjs KEY'
//
// KEY is a secret of yours, 20 characters or more: whoever has it uses your
// connection. Open the page once with #home=KEY on each device.
// Nothing listens here: it connects out. Addresses of the local network
// (router, NAS, Home Assistant...) and mail ports are refused.
import dns from "node:dns/promises";
import net from "node:net";

const KEY = process.argv[2] ?? process.env.KEY ?? "", SERVER = process.env.SERVER ?? "wss://unkernel-kde.skj-tech.workers.dev";
if (!/^[A-Za-z0-9_-]{20,100}$/.test(KEY)) { console.error("usage: node home.mjs KEY   (20 to 100 letters, digits, - and _)"); process.exit(1); }

const CONNECT = 1, DATA = 2, CONTINUE = 3, CLOSE = 4, CREDIT = 128, MAX_STREAMS = 512;
const BLOCKED_PORTS = new Set([25, 465, 587]);

const local = new net.BlockList();
for (const [a, n] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 3]]) local.addSubnet(a, n, "ipv4");
// IPv6: only global unicast, without the ranges that embed an IPv4 address
const publicV6 = new net.BlockList(); publicV6.addSubnet("2000::", 3, "ipv6");
const embedded = new net.BlockList(); embedded.addSubnet("2002::", 16, "ipv6"); embedded.addSubnet("2001::", 32, "ipv6");
export const isPublic = (a) => (net.isIPv4(a) ? !local.check(a, "ipv4") : net.isIPv6(a) && publicV6.check(a, "ipv6") && !embedded.check(a, "ipv6"));

/** The host's addresses that are not in the local network, IPv4 first. */
async function resolve(host) {
	const all = net.isIP(host) ? [host] : (await dns.lookup(host, { all: true })).map((a) => a.address);
	return all.filter(isPublic).sort((a, b) => net.isIPv6(a) - net.isIPv6(b));
}

let wait = 1000, asked = 0;
function run() {
	const ws = new WebSocket(`${SERVER}/home/?key=${KEY}`), streams = new Map(); // "page/stream" -> { sock, taken }
	ws.binaryType = "arraybuffer";
	let alive = true, timer;
	const send = (page, type, id, body = new Uint8Array()) => {
		if (ws.readyState !== WebSocket.OPEN) return;
		const b = new Uint8Array(9 + body.length), v = new DataView(b.buffer);
		v.setUint32(0, page, true); b[4] = type; v.setUint32(5, id, true); b.set(body, 9); ws.send(b);
	};
	const end = (k, page, id, reason) => {
		const s = streams.get(k); if (!s) return;
		streams.delete(k); s.sock?.destroy();
		if (reason !== undefined) send(page, CLOSE, id, new Uint8Array([reason]));
	};
	const open = async (k, page, id, body) => {
		const port = body[1] | (body[2] << 8), host = new TextDecoder().decode(body.subarray(3)), s = { taken: 0, queue: [] };
		if (body[0] !== 1 || !port || BLOCKED_PORTS.has(port) || streams.size >= MAX_STREAMS) return send(page, CLOSE, id, new Uint8Array([0x48]));
		streams.set(k, s); asked++;
		let to; try { to = (await resolve(host))[0]; } catch { return end(k, page, id, 0x42); }
		if (streams.get(k) !== s) return;
		if (!to) return end(k, page, id, 0x48);
		const sock = (s.sock = net.connect({ host: to, port, noDelay: true }));
		sock.setTimeout(20000, () => { if (sock.connecting) sock.destroy(new Error("timeout")); });
		for (const [d, f] of s.queue) sock.write(d, f);
		s.queue = null;
		sock.on("data", (d) => {
			for (let i = 0; i < d.length; i += 65536) send(page, DATA, id, d.subarray(i, i + 65536));
			// The slower side sets the pace: no more than 4 MB on the way
			if (ws.bufferedAmount > 4 << 20) { sock.pause(); const t = setInterval(() => { if (ws.bufferedAmount < 1 << 20 || ws.readyState !== WebSocket.OPEN) { clearInterval(t); sock.resume(); } }, 20); }
		});
		sock.on("end", () => end(k, page, id, 0x02)); sock.on("error", () => end(k, page, id, 0x44)); sock.on("close", () => end(k, page, id, 0x02));
	};
	ws.onopen = () => { console.log(new Date().toISOString(), "connected: the page can use this network"); timer = setInterval(() => { if (!alive) return ws.close(); alive = false; ws.send("ping"); }, 30000); };
	ws.onmessage = ({ data }) => {
		wait = 1000; alive = true;
		if (typeof data === "string" || data.byteLength < 4) return;
		const b = new Uint8Array(data), v = new DataView(data), page = v.getUint32(0, true);
		// A page's number alone: that page is gone
		if (b.length < 9) { for (const k of [...streams.keys()]) if (k.startsWith(`${page}/`)) end(k); return; }
		const id = v.getUint32(5, true), k = `${page}/${id}`, body = b.subarray(9), s = streams.get(k);
		if (b[4] === CONNECT) { if (!s) void open(k, page, id, body); return; }
		if (!s) return;
		if (b[4] === CLOSE) return end(k);
		if (b[4] !== DATA) return;
		const done = () => { if (++s.taken >= CREDIT / 2 && streams.get(k) === s) { s.taken = 0; const c = new Uint8Array(4); new DataView(c.buffer).setUint32(0, CREDIT, true); send(page, CONTINUE, id, c); } };
		if (s.queue) s.queue.push([body, done]); else s.sock.write(body, done);
	};
	ws.onerror = () => {};
	ws.onclose = (e) => {
		clearInterval(timer); for (const s of streams.values()) s.sock?.destroy(); streams.clear();
		console.log(new Date().toISOString(), `disconnected (${e.code}${e.reason ? ` ${e.reason}` : ""}, ${asked} connections so far), again in ${wait / 1000} s`);
		setTimeout(run, wait); wait = Math.min(wait * 2, 60000);
	};
}
run();
