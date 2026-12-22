// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// SuperTux: the penguin's 2D platformer, as a window on the page's Wayland
// desktop (wayland.ts; Debian): SDL2 on Wayland (the session's
// SDL_VIDEODRIVER, kw-wayland.sh), drawn with OpenGL where the page has
// guest GL, else with SDL's software renderer (--renderer sdl).
import type { TerminalApp } from "../types.ts";
import { SDL_WL, SDL_WL_PACKAGES } from "../sdlwl.ts";

export default {
	id: "supertux",
	title: "SuperTux",
	desc: "A jump and run game with Tux, in a window on the page",
	// A penguin (crafted).
	icon: { svg: '<path fill-rule="evenodd" d="M12 2a5 5 0 0 1 5 5v3c2 2 3 4.500 3 7l-2.500-1.500A7 7 0 0 1 15 20h-6a7 7 0 0 1-2.500-4.500L4 17c0-2.500 1-5 3-7V7a5 5 0 0 1 5-5Zm0 8.500c-2 0-3.200 2-3.200 4.300S10 19 12 19s3.200-2 3.200-4.200-1.200-4.300-3.200-4.300Z"/><path d="M8 20h3v2H7Zm5 0h3l1 2h-4Z"/><path d="M10.500 7.500h3L12 9.500Z" fill="#f59e0b"/>' },
	colors: ["#60a5fa", "#1e40af"],
	needs: { net: true, wayland: true },
	waylandIds: ["supertux2"],
	packages: { debian: ["supertux", ...SDL_WL_PACKAGES] },
	commands: [`${SDL_WL} /usr/games/supertux2 $([ -c /dev/dri/renderD128 ] || echo "--renderer sdl")`],
} satisfies TerminalApp;
