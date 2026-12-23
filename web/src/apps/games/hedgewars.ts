// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// Hedgewars: the artillery game. Its menus are Qt, the game itself is a
// second program (SDL2, OpenGL) with a window of its own; both on the
// page's Wayland desktop (wayland.ts; Debian).
import type { TerminalApp } from "../types.ts";
import { SDL_WL, SDL_WL_PACKAGES } from "../sdlwl.ts";

export default {
	id: "hedgewars",
	title: "Hedgewars",
	desc: "Hedgehogs with bazookas: a turn-based artillery game",
	// A round bomb with a fuse.
	icon: { svg: '<circle cx="11" cy="14" r="7.500"/><path d="M15 5.500 17 3.500l2 2-2 2ZM19.500 2l.8 1.700L22 4.500l-1.700.8-.8 1.700-.8-1.700Z"/>' },
	colors: ["#f472b6", "#831843"],
	slow: 1,
	needs: { net: true, wayland: true },
	packages: { debian: ["hedgewars", "qtwayland5", ...SDL_WL_PACKAGES] },
	commands: [`${SDL_WL} /usr/games/hedgewars`],
} satisfies TerminalApp;
