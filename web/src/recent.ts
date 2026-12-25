// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// The launcher's own folders (components/Launcher.tsx), besides the apps'
// groups: Recent, the terminal apps run last in this browser (localStorage
// `kw.recent`, the newest first), and Popular, a fixed choice from all the
// groups. The apps stay in their groups too, which search goes by.
import { store } from "./prefs.ts";

const MAX = 9;

/** Popular's apps, by id, in this order. One the page does not have (or hides) is left out. */
export const POPULAR: readonly string[] = [
	"android", "firefox", "youtube", "discord", "kde", "plasma-mobile", "steam", "minecraft", "writer", "gimp", "retroarch", "supertux", "openttd", "doom", "wesnoth",
	"supertuxkart", "vlc", "krita", "audacity", "chromium", "gcompris",
];

/** The apps run last, by id, the newest first. */
export function recentApps(): string[] {
	try {
		const v: unknown = JSON.parse(store("recent") ?? "[]");
		return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, MAX) : [];
	} catch { return []; }
}

export function noteRecent(id: string): void {
	store("recent", JSON.stringify([id, ...recentApps().filter((x) => x !== id)].slice(0, MAX)));
}
