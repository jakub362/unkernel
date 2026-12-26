// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// The apps that had a window when the page went away, opened again. A Wayland
// app cannot outlive the page: its windows, and a GL app's drawing, are kept
// by the page's compositor and WebGL2 (.agents/web.md, Wayland desktop), so
// also a resumed session comes back with them ended. Its files are there, and
// so is what the app itself saved.
// - trackApps(): the launcher apps with a window, in localStorage kw.open,
//   written while the system runs. What closes because the system does
//   (Suspend, the page leaving, the relay's link gone) stays in the list.
// - reopenApps("resumed"): one after the other, without a question: the
//   session was to come back as it was.
// - reopenApps("booted"): a fresh boot (the tab was closed or killed with no
//   session saved, which a running GL app rules out) offers them in a toast.
// Reboot, a private tab and a second tab: none of it.
import { APPS } from "./apps/index.ts";
import { WAYLAND } from "./appwindows.ts";
import { isPageApp } from "./apps/types.ts";
import type { TerminalApp } from "./apps/types.ts";
import { KW } from "./kw.ts";
import { relaunch } from "./launcher.ts";
import { PRIVATE } from "./private.ts";
import { openIds } from "./open-ids.ts";
import { ready } from "./running.ts";
import { isRunning, ui$ } from "./store.ts";
import { wm, wm$ } from "./wm.ts";

const KEY = "kw.open", SETTLE_MS = 1500, OFFER_MS = 15000;

const app = (id: string): TerminalApp | undefined => {
	const a = APPS.find((x) => x.id === id);
	return a && !isPageApp(a) && a.needs?.wayland ? a : undefined;
};
const read = (): string[] => { try { return openIds(localStorage.getItem(KEY), (id) => !!app(id)); } catch { return []; } };
const write = (ids: string[]) => { try { if (ids.length) localStorage.setItem(KEY, JSON.stringify(ids)); else localStorage.removeItem(KEY); } catch {} };

let tracking = false;
function trackApps(): void {
	if (tracking) return;
	tracking = true;
	let timer: ReturnType<typeof setTimeout> | undefined, leaving = false;
	addEventListener("pagehide", () => { leaving = true; });
	addEventListener("pageshow", () => { leaving = false; });
	const usable = () => { const s = ui$().get(); return !leaving && isRunning(s) && !s.suspend && s.wayland.attached; };
	wm$.subscribe(() => {
		// Later: windows also go because the system does, which the state tells a moment after.
		timer ??= setTimeout(() => {
			timer = undefined;
			if (usable()) write([...new Set(wm.list().filter((w) => w.appId === WAYLAND).map((w) => w.meta?.id ?? "").filter((id) => app(id)))]);
		}, SETTLE_MS);
	});
}

/** Once the system runs (boot.ts); `how`: "fresh" after Reboot. */
export async function reopenApps(how: "resumed" | "booted" | "fresh"): Promise<void> {
	if (PRIVATE) return;
	const apps = read().map((id) => app(id)!);
	if (how === "fresh") write([]);
	await new Promise<void>((resolve) => {
		const look = () => { if (ready()) { off(); resolve(); } };
		const off = ui$().subscribe(look);
		look();
	});
	const run = async () => { for (const a of apps) await relaunch(a); };
	if (apps.length && how === "resumed") {
		KW.ui!.hostLog(`[host] opening again: ${apps.map((a) => a.title).join(", ")}`);
		await run();
	} else if (apps.length && how === "booted") {
		KW.ui!.toast(`Open last time: ${apps.map((a) => a.title).join(", ")}`, { action: apps.length > 1 ? "Open them again" : "Open it again", run: () => void run(), ms: OFFER_MS });
	}
	trackApps();
}
