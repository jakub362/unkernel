// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// OpenTTD: the transport business game (SDL2), as a window on the page's
// Wayland desktop (wayland.ts; Debian), with the free OpenGFX graphics,
// drawn in software.
import type { TerminalApp } from "../types.ts";
import { SDL_WL, SDL_WL_PACKAGES } from "../sdlwl.ts";

export default {
	id: "openttd",
	title: "OpenTTD",
	desc: "Build railways, roads and airports, in a window on the page",
	// A locomotive.
	icon: { svg: '<path fill-rule="evenodd" d="M4 4h8v2h-1v4h6V7h2v3a2 2 0 0 1 2 2v4H3v-6h1Zm2 2v4h3V6Z"/><circle cx="7" cy="18.500" r="2.200"/><circle cx="16.500" cy="18.500" r="2.200"/>' },
	colors: ["#f87171", "#7f1d1d"],
	needs: { net: true, wayland: true },
	inSession: true,
	packages: { debian: ["openttd", "openttd-opengfx", "openttd-opensfx", ...SDL_WL_PACKAGES] },
	commands: [`${SDL_WL} /usr/games/openttd -v sdl`],
} satisfies TerminalApp;
