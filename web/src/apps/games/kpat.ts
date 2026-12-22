// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// KPatience: KDE's patience card games (Qt 6), as a window on the page's Wayland
// desktop (wayland.ts; Debian), drawn in software. On the KDE image it is
// installed; on Debian the first of these games brings Qt and KDE's
// libraries. In a session bus of its own (KDE's programs look for one).
import type { TerminalApp } from "../types.ts";
import { KDE_GAME_PACKAGES } from "../kdegame.ts";

export default {
	id: "kpat",
	title: "KPatience",
	desc: "Patience card games: Klondike, FreeCell, Spider and more",
	// Two playing cards.
	icon: { svg: '<path fill-rule="evenodd" d="M10 5h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm4 5-2.6 3.4L14 16.8l2.6-3.4Z"/><path d="M14 3H6a2 2 0 0 0-2 2v11h2.2V5.2H14Z" opacity=".7"/>' },
	colors: ["#22c55e", "#14532d"],
	needs: { net: true, wayland: true },
	inSession: true,
	packages: { debian: ["kpat", ...KDE_GAME_PACKAGES] },
	commands: ["dbus-run-session -- /usr/games/kpat"],
} satisfies TerminalApp;
