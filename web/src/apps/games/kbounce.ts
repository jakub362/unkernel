// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// KBounce: KDE's ball and wall puzzle (Qt 6), as a window on the page's Wayland
// desktop (wayland.ts; Debian), drawn in software. On the KDE image it is
// installed; on Debian the first of these games brings Qt and KDE's
// libraries. In a session bus of its own (KDE's programs look for one).
import type { TerminalApp } from "../types.ts";
import { KDE_GAME_PACKAGES } from "../kdegame.ts";

export default {
	id: "kbounce",
	title: "KBounce",
	desc: "Wall off the bouncing balls, in a window on the page",
	// Balls in a walled field.
	icon: { svg: '<path fill-rule="evenodd" d="M3 3h18v18H3Zm2 2v14h6V5Zm8 0v8h6V5Zm0 10v4h6v-4Z"/><circle cx="8" cy="10" r="1.800"/><circle cx="16" cy="9" r="1.800"/>' },
	colors: ["#38bdf8", "#0c4a6e"],
	needs: { net: true, wayland: true },
	inSession: true,
	packages: { debian: ["kbounce", ...KDE_GAME_PACKAGES] },
	commands: ["dbus-run-session -- /usr/games/kbounce"],
} satisfies TerminalApp;
