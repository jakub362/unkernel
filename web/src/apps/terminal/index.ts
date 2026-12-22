// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// The launcher's Terminal fun folder: games and toys that need no more than
// a terminal, each in a window of its own.
import { term } from "../quick.ts";
import { defineGroup } from "../types.ts";

export default defineGroup({
	id: "terminal-fun", title: "Terminal fun", desc: "Games and toys in a terminal",
	icon: "⌨️", colors: ["#22c55e", "#052e16"],
}, [
	term("ninvaders", "nInvaders", "Space Invaders in text", "👾", "/usr/games/ninvaders"),
	term("moon-buggy", "Moon Buggy", "Drive over the craters: space jumps", "🌙", "/usr/games/moon-buggy"),
	term("pacman4console", "Pacman", "Pac-Man in text", "🟡", "/usr/games/pacman4console"),
	term("bastet", "Bastet", "Falling blocks that hate you", "🟥", "/usr/games/bastet"),
	term("nudoku", "nudoku", "Sudoku in text", "🔢", "/usr/games/nudoku"),
	term("greed", "Greed", "Eat the numbers, do not get stuck", "🍕", "/usr/games/greed"),
	term("tetris-bsd", "Tetris (BSD)", "The falling blocks of BSD Unix", "🧱", "/usr/games/tetris-bsd", "bsdgames"),
	term("adventure", "Colossal Cave", "The first adventure game, 1977", "🔦", "/usr/games/adventure", "bsdgames"),
	term("cmatrix", "cmatrix", "The green rain: q ends it", "🟩", "cmatrix -b"),
	term("sl", "Steam locomotive", "What you get for mistyping ls", "🚂", "/usr/games/sl"),
	term("fastfetch", "fastfetch", "This machine at a glance", "📇", "fastfetch"),
	term("btop", "btop", "Processes, memory and network, drawn", "📊", "btop --utf-force"),
	term("cowsay", "Cow with a fortune", "A cow tells you something", "🐄", "/usr/games/fortune | /usr/games/cowsay", "cowsay", "fortune-mod", "fortunes-min"),
]);
