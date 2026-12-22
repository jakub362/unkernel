// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// KBlocks: KDE's falling blocks game (Qt 6), as a window on the page's Wayland
// desktop (wayland.ts; Debian), drawn in software. On the KDE image it is
// installed; on Debian the first of these games brings Qt and KDE's
// libraries. In a session bus of its own (KDE's programs look for one).
import type { TerminalApp } from "../types.ts";
import { KDE_GAME_PACKAGES } from "../kdegame.ts";

export default {
	id: "kblocks",
	title: "KBlocks",
	desc: "Falling blocks, in a window on the page",
	// Falling blocks.
	icon: { svg: '<path d="M4 15h5v5H4Zm5.500 0h5v5h-5Zm5.500 0h5v5h-5Zm-5.500-5.500h5v5h-5Z"/><path d="M4 3h5v5H4Z" opacity=".6"/>' },
	colors: ["#a855f7", "#3b0764"],
	needs: { net: true, wayland: true },
	inSession: true,
	packages: { debian: ["kblocks", ...KDE_GAME_PACKAGES] },
	commands: ["dbus-run-session -- /usr/games/kblocks"],
} satisfies TerminalApp;
