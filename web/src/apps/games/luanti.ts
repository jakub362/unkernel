// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// Luanti (Minetest until 2024): the free voxel game engine (SDL2, OpenGL)
// with Debian's Minetest Game, as a window on the page's Wayland desktop
// (wayland.ts), in the guest's GL (virgl). Its own window, not a session's:
// it needs the page's GPU.
import type { TerminalApp } from "../types.ts";
import { SDL_WL, SDL_WL_PACKAGES } from "../sdlwl.ts";

export default {
	id: "luanti",
	title: "Luanti (Minetest)",
	desc: "A free block-building game, in a window on the page",
	// A block.
	icon: { svg: '<path d="M12 2.500 20.500 7 12 11.500 3.500 7Z"/><path d="M3 8.500 11.200 13v8.500L3 17Z" opacity=".75"/><path d="M21 8.500 12.800 13v8.500L21 17Z" opacity=".5"/>' },
	colors: ["#84cc16", "#3f6212"],
	needs: { net: true, wayland: true },
	packages: { debian: ["luanti", "luanti-game-minetest", ...SDL_WL_PACKAGES] },
	commands: [`${SDL_WL} /usr/games/luanti`],
} satisfies TerminalApp;
