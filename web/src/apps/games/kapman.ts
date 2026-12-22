// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// Kapman: KDE's maze chase game (Qt 6), as a window on the page's Wayland
// desktop (wayland.ts; Debian), drawn in software. On the KDE image it is
// installed; on Debian the first of these games brings Qt and KDE's
// libraries. In a session bus of its own (KDE's programs look for one).
import type { TerminalApp } from "../types.ts";
import { KDE_GAME_PACKAGES } from "../kdegame.ts";

export default {
	id: "kapman",
	title: "Kapman",
	desc: "Eat the pills in the maze and keep clear of the ghosts",
	// A wedge-mouthed disc and two pills.
	icon: { svg: '<path d="M9.500 4a8 8 0 1 0 6.900 12L9.500 12l6.900-4a8 8 0 0 0-6.900-4Z"/><circle cx="16.500" cy="12" r="1.500"/><circle cx="21" cy="12" r="1.500"/>' },
	colors: ["#facc15", "#713f12"],
	needs: { net: true, wayland: true },
	inSession: true,
	packages: { debian: ["kapman", ...KDE_GAME_PACKAGES] },
	commands: ["dbus-run-session -- /usr/games/kapman"],
} satisfies TerminalApp;
