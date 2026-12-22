// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// KSudoku: KDE's sudoku (Qt 6), as a window on the page's Wayland
// desktop (wayland.ts; Debian), drawn in software. On the KDE image it is
// installed; on Debian the first of these games brings Qt and KDE's
// libraries. In a session bus of its own (KDE's programs look for one).
import type { TerminalApp } from "../types.ts";
import { KDE_GAME_PACKAGES } from "../kdegame.ts";

export default {
	id: "ksudoku",
	title: "KSudoku",
	desc: "Sudoku and its variants, in a window on the page",
	// A three by three grid.
	icon: { svg: '<path fill-rule="evenodd" d="M3 3h18v18H3Zm2 2v3.700h3.700V5Zm5.200 0v3.700h3.600V5Zm5.100 0v3.700H19V5ZM5 10.200v3.600h3.700v-3.600Zm10.300 0v3.600H19v-3.600ZM5 15.300V19h3.700v-3.700Zm5.200 0V19h3.600v-3.700Zm5.100 0V19H19v-3.700Z"/>' },
	colors: ["#fb923c", "#7c2d12"],
	needs: { net: true, wayland: true },
	inSession: true,
	packages: { debian: ["ksudoku", ...KDE_GAME_PACKAGES] },
	commands: ["dbus-run-session -- /usr/games/ksudoku"],
} satisfies TerminalApp;
