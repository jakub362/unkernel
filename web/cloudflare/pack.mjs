// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// Lays out a built page (web/.output) as the Static Assets of worker.js:
//   node web/cloudflare/pack.mjs OUT-DIR
// index.html comes from the built server, the images are cut into 1 MiB
// pieces (NAME.d/00000...) with their size in NAME.d/size, and the
// precompressed copies stay out (Cloudflare compresses). It prints what it
// wrote; the page is read under KW_BASE as it was built, and KW_FILES=<dir> goes to
// files/ (the pieces guest/tools/arduino-ide.sh makes). The files are hard links or slices, so OUT-DIR is on the same disk.
import { spawn } from "node:child_process";
import { createReadStream } from "node:fs";
import { cp, mkdir, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";

const out = path.resolve(process.argv[2] ?? "cf-out"), web = path.resolve(import.meta.dirname, "..");
const pub = path.join(web, ".output/public"), CHUNK = 1048576;
await mkdir(out, { recursive: true });
for (const f of await readdir(pub, { recursive: true, withFileTypes: true })) {
	if (!f.isFile() || /\.(br|gz|zst)$/.test(f.name)) continue;
	const src = path.join(f.parentPath, f.name), to = path.join(out, path.relative(pub, src));
	await mkdir(path.dirname(to), { recursive: true });
	if (!f.name.endsWith(".erofs")) { await cp(src, to); continue; }
	await mkdir(`${to}.d`, { recursive: true });
	let n = 0;
	for await (const piece of createReadStream(src, { highWaterMark: CHUNK })) await writeFile(`${to}.d/${String(n++).padStart(5, "0")}`, piece);
	await writeFile(`${to}.d/size`, String((await stat(src)).size));
	console.log(`${f.name}: ${n} pieces`);
}
if (process.env.KW_FILES) await cp(process.env.KW_FILES, path.join(out, "files"), { recursive: true });
const base = `/${(process.env.KW_BASE ?? "").replace(/^\/+|\/+$/g, "")}/`.replace("//", "/");
const port = 8123, server = spawn(process.execPath, [path.join(web, ".output/server/index.mjs")], { env: { ...process.env, PORT: String(port) }, stdio: "ignore" });
try {
	for (let i = 0; ; i++) {
		const r = await fetch(`http://localhost:${port}${base}`).catch(() => null);
		if (r?.ok) { await writeFile(path.join(out, "index.html"), await r.text()); break; }
		if (i > 50) throw new Error("the built server did not answer");
		await new Promise((x) => setTimeout(x, 200));
	}
} finally { server.kill(); }
