// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
//
// unkernel-net: Worker od samej sieci. Strona unkernela lezy gdzie indziej
// (folder /unkernel/ na skj-tech.online), a ten Worker daje jej to, czego
// zwykle pliki nie umieja. Co robi i po co:
//
//   /wisp/      INTERNET dla Linuksa (opis: worker.js, punkt 3).
//   /mirror/    PACZKI Debiana, Steam i katalog Aptoide (worker.js, punkt 4).
//   /distros/   OBRAZ SYSTEMU (4,9 GB) i /files/ (Arduino IDE 2): leza w
//               Workerze unkernel-kde, a ten je tylko podaje dalej przez
//               wiazanie IMAGES, bo nie zmieszcza sie na zwyklej stronie.
//
// Nie ma tu zadnej strony ani ustawien. Odpowiada tylko stronom z
// ALLOWED_HOSTS w worker.js. WISP=off w zmiennych wylacza internet.
import main, { allowed, Wisp } from "./worker.js";

export { Wisp };

const PARTS = /^\/(distros|files|mirror|wisp)\//;

export default {
	async fetch(request, env, ctx) {
		const url = new URL(request.url), origin = request.headers.get("origin");
		if (!PARTS.test(url.pathname)) return new Response("unkernel-net: siec dla strony https://skj-tech.online/unkernel/\n", { status: url.pathname === "/" ? 200 : 404, headers: { "content-type": "text/plain; charset=utf-8" } });
		if (!allowed(request, url)) return new Response("tylko dla skj-tech.online\n", { status: 403 });
		if (url.pathname === "/wisp/") return main.fetch(request, env, ctx);
		const cors = { "access-control-allow-origin": origin, vary: "Origin", "cross-origin-resource-policy": "cross-origin" };
		if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...cors, "access-control-allow-methods": "GET, HEAD", "access-control-allow-headers": request.headers.get("access-control-request-headers") ?? "", "access-control-max-age": "86400" } });
		const res = url.pathname.startsWith("/mirror/") ? await main.fetch(request, env, ctx) : await env.IMAGES.fetch(request);
		const out = new Response(res.body, res);
		for (const [k, v] of Object.entries(cors)) out.headers.set(k, v);
		out.headers.set("access-control-expose-headers", "content-range, content-length, accept-ranges, etag, last-modified");
		return out;
	},
};
