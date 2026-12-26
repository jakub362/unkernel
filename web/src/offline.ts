// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
//
// Apps kept for use without a network (.agents/web.md, Offline): an app's
// menu, Use Offline, downloads the page itself, the parts of the system image
// that hold the base system and the app with all it depends on (offline.txt,
// made by offline.py), and registers public/offline-sw.js, which answers from
// that. What else is read while online is kept as well. Only the apps of the
// KDE image that offline.txt names: not a website, nor what downloads itself. Without an app kept there is no
// worker and no copy: every load comes from the network.
import { parseReads, readParts } from "./ahead.ts";
import type { App } from "./apps/types.ts";
import type { MenuEntry } from "./components/Menu.tsx";
import { DISTROS_OFFERED } from "./config.ts";
import { createStore } from "./core/index.ts";
import { fmtBytes } from "./format.ts";
import { KW } from "./kw.ts";
import { PRIVATE } from "./private.ts";
import { swSupported } from "./sw.ts";

const IDS = "kw.offline", IMAGE = "kw-offline-image", SHELL = "kw-offline-shell-", ROOT = import.meta.env.BASE_URL, SW = `${ROOT}offline-sw.js`;
const CHUNK = 262144, BLOCK = 16, AT_ONCE = 6;

const imageUrl = new URL(DISTROS_OFFERED.find((d) => d.name === "kde")?.url ?? "/", location.href);
/** The names of its pieces, on this site also where the image is on another (KW_NET). */
const image = imageUrl.pathname;
/** A built page (it has /offline.json) with an image under its contents' name. */
export const offlineSupported = import.meta.env.PROD && !PRIVATE && swSupported() && typeof caches !== "undefined" && /-[0-9a-f]{16}\.erofs$/.test(image);

const read = (): string[] => { try { return JSON.parse(localStorage.getItem(IDS) ?? "[]") as string[]; } catch { return []; } };
const write = (ids: string[]) => {
	try { if (ids.length) localStorage.setItem(IDS, JSON.stringify(ids)); else localStorage.removeItem(IDS); } catch {}
	offline$.set({ ids });
};
/** The apps kept; the download that runs, in bytes; what the copies take (null: not known). */
export const offline$ = createStore<{ ids: string[]; busy: { title: string; done: number; all: number } | null; bytes: number | null }>({ ids: read(), busy: null, bytes: null });
/** What offline.txt names, once it is loaded. */
let known: Map<string, string> | null = null;

/** The pieces of the image that these need; `base`: the system's own too. */
function piecesOf(ids: string[], base: boolean): Set<number> {
	const out = new Set<number>();
	for (const id of base ? ["base", ...ids] : ids) for (const [a, b] of known?.has(id) ? readParts(known.get(id)!) : []) for (let c = a / CHUNK; c * CHUNK < b; c++) out.add(c);
	return out;
}
async function piecesHere(): Promise<Set<number>> {
	const urls = (await (await caches.open(IMAGE)).keys()).map((r) => new URL(r.url));
	return new Set(urls.filter((u) => u.pathname === image).map((u) => Number(u.searchParams.get("c"))));
}
const tellWorker = async () => {
	const r = await navigator.serviceWorker.getRegistration(ROOT);
	r?.active?.postMessage({ t: "kw-offline" }, [new MessageChannel().port2]);
};

async function keepFile(cache: Cache, f: string, how: RequestCache): Promise<void> {
	const a = await fetch(f, { cache: how });
	if (!a.ok) throw new Error(`${f}: HTTP ${a.status}`);
	await cache.put(f, new Response(await a.arrayBuffer(), { headers: a.headers }));
}

/** The build's files under a cache of its own, then the older builds' copies go. */
async function keepShell(): Promise<void> {
	const r = await fetch(`${ROOT}offline.json`, { cache: "no-cache" });
	if (!r.ok) throw new Error(`offline.json: HTTP ${r.status}`);
	const { build, files } = await r.json() as { build: string; files: string[] };
	const name = SHELL + build;
	if (!(await (await caches.open(name)).match(ROOT))) {
		const cache = await caches.open(name), todo = [...files];
		await Promise.all(Array.from({ length: AT_ONCE }, async () => {
			for (let f = todo.shift(); f; f = todo.shift()) {
				if (await cache.match(f)) continue;
				// The browser's own cache may break off a large answer it has no room for: then past it.
				await keepFile(cache, f, "default").catch(() => keepFile(cache, f, "no-store"));
			}
		}));
		// Last: a copy that has it is whole.
		const page = await fetch(ROOT, { cache: "no-cache" });
		if (!page.ok) throw new Error(`/: HTTP ${page.status}`);
		await cache.put(ROOT, page);
	}
	for (const n of await caches.keys()) if (n.startsWith(SHELL) && n !== name) await caches.delete(n);
}

/** Fetch pieces into the cache, `onBytes` hearing of each request's. */
async function keepPieces(want: number[], onBytes: (n: number) => void): Promise<void> {
	const cache = await caches.open(IMAGE);
	const runs: [number, number][] = [];
	for (const c of want.sort((a, b) => a - b)) {
		const last = runs.at(-1);
		if (last && last[1] === c && Math.floor(c / BLOCK) === Math.floor(last[0] / BLOCK)) last[1]++;
		else runs.push([c, c + 1]);
	}
	await Promise.all(Array.from({ length: AT_ONCE }, async () => {
		for (let run = runs.shift(); run; run = runs.shift()) {
			const [from, to] = run;
			// The query: Chromium lets one request at a time through to one URL's cache entry.
			const r = await fetch(`${imageUrl.href}?kwo=${from}`, { headers: { range: `bytes=${from * CHUNK}-${to * CHUNK - 1}`, "x-kw-keep": "1" }, cache: "no-store" });
			const size = Number(/\/(\d+)$/.exec(r.headers.get("content-range") ?? "")?.[1]);
			if (r.status !== 206 || !size) throw new Error(`the system image: HTTP ${r.status}`);
			const data = await r.arrayBuffer();
			for (let c = from; c < to && c * CHUNK < size; c++) {
				const part = data.slice((c - from) * CHUNK, (c - from + 1) * CHUNK);
				await cache.put(`${image}?c=${c}`, new Response(part, { headers: { "x-kw-size": String(size), etag: r.headers.get("etag") ?? "" } }));
			}
			onBytes(data.byteLength);
		}
	}));
}

/** The pieces that `ids` need and are not here. */
async function missing(ids: string[]): Promise<number[]> {
	const here = await piecesHere();
	return [...piecesOf(ids, true)].filter((c) => !here.has(c));
}

async function download(title: string, ids: string[], want: number[]): Promise<void> {
	const all = want.length * CHUNK;
	let done = 0;
	offline$.set({ busy: { title, done, all } });
	try {
		await navigator.storage?.persist?.().catch(() => false);
		await keepShell();
		await keepPieces(want, (n) => offline$.set({ busy: { title, done: (done += n), all } }));
		write(ids);
		await navigator.serviceWorker.register(SW, { scope: ROOT, updateViaCache: "none" });
		await tellWorker();
	} finally {
		offline$.set({ busy: null });
		void measure();
	}
}

export async function keepOffline(app: App): Promise<void> {
	const ui = KW.ui!;
	if (offline$.get().busy) { ui.toast("Another app is being downloaded"); return; }
	const ids = [...new Set([...offline$.get().ids, app.id])];
	try {
		const want = await missing(ids);
		const size = fmtBytes(want.length * CHUNK);
		if (!(await ui.ask({
			title: `Use ${app.title} offline?`,
			msg: `${size} are downloaded and kept in this browser. Then the system and this app start without a network. The next apps take less: they share most of it.`,
			ok: "Download", cancel: "Cancel",
		}))) return;
		ui.toast(`${app.title}: downloading for offline use. Settings, Storage shows how far it is`);
		await download(app.title, ids, want);
		ui.toast(`${app.title} is ready for offline use`);
	} catch (e) {
		ui.toast(`${app.title} was not downloaded: ${(e as Error).message}`);
	}
}

export async function dropOffline(...gone: string[]): Promise<void> {
	const ids = offline$.get().ids.filter((id) => !gone.includes(id));
	write(ids);
	if (!ids.length) {
		await (await navigator.serviceWorker.getRegistration(ROOT))?.unregister();
		for (const n of await caches.keys()) if (n === IMAGE || n.startsWith(SHELL)) await caches.delete(n);
	} else {
		const stay = piecesOf(ids, true), cache = await caches.open(IMAGE);
		for (const c of piecesOf(gone, false)) if (!stay.has(c)) await cache.delete(`${image}?c=${c}`);
		await tellWorker();
	}
	void measure();
}

/** What the copies take: the image's pieces, all of one size, and the page's files. */
async function measure(): Promise<void> {
	if (!offline$.get().ids.length) { offline$.set({ bytes: null }); return; }
	let bytes = (await piecesHere()).size * CHUNK;
	for (const n of (await caches.keys()).filter((k) => k.startsWith(SHELL))) for (const r of await (await caches.open(n)).matchAll()) bytes += Number(r.headers.get("content-length")) || 0;
	offline$.set({ bytes });
}

/**
 * At a load (boot.ts): the apps kept stay usable after a new deploy, whose
 * files and image, if it is another, are fetched now; not where the browser
 * asks to save data. Without a network it does nothing.
 */
export async function startOffline(): Promise<void> {
	if (!offlineSupported) return;
	known = await import("./offline.txt?raw").then((m) => parseReads(m.default).of, () => null);
	const { ids } = offline$.get();
	if (!ids.length || !known) return;
	void measure();
	await navigator.serviceWorker.register(SW, { scope: ROOT, updateViaCache: "none" }).catch(() => {});
	if (!navigator.onLine || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
	try {
		await keepShell();
		const cache = await caches.open(IMAGE);
		for (const r of await cache.keys()) if (new URL(r.url).pathname !== image) await cache.delete(r);
		const want = await missing(ids);
		if (want.length) await download("KDE", ids, want);
	} catch (e) {
		console.warn("offline copy:", e);
	}
}

/** An app's menu entry: Use Offline or Remove Offline Copy; none for what cannot be kept. */
export function offlineItems(app: App): MenuEntry[] {
	if (!offlineSupported) return [];
	if (offline$.get().ids.includes(app.id)) return [{ label: "Remove Offline Copy", run: () => void dropOffline(app.id) }];
	return known?.has(app.id) ? [{ label: "Use Offline", disabled: !!offline$.get().busy, run: () => void keepOffline(app) }] : [];
}
