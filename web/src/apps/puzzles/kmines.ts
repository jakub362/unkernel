// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// KMines: KDE's minesweeper (Qt 6), as a window on the page's Wayland
// desktop (wayland.ts; Debian), drawn in software. On the KDE image it is
// installed; on Debian the first of these games brings Qt and KDE's
// libraries. In a session bus of its own (KDE's programs look for one).
import type { TerminalApp } from "../types.ts";
import { KDE_GAME_PACKAGES } from "../kdegame.ts";

export default {
	id: "kmines",
	title: "KMines",
	desc: "Minesweeper, in a window on the page",
	// A mine with its spikes.
	icon: { svg: '<circle cx="12" cy="12" r="5.5"/><path d="M11 2.5h2V6h-2Zm0 15.500h2v3.500h-2ZM2.500 11H6v2H2.500Zm15.500 0h3.500v2H18Z"/><path d="m5 6.400 1.400-1.400L9 7.600 7.600 9Zm10 10 1.400-1.400 2.600 2.600-1.400 1.400ZM17.600 5 19 6.400 16.400 9 15 7.600ZM7.600 15 9 16.400 6.400 19 5 17.600Z"/>' },
	colors: ["#94a3b8", "#1e293b"],
	needs: { net: true, wayland: true },
	inSession: true,
	packages: { debian: ["kmines", ...KDE_GAME_PACKAGES] },
	commands: ["dbus-run-session -- /usr/games/kmines"],
} satisfies TerminalApp;
