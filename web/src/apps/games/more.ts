// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// The Games folder's games that need nothing but their package (../quick.ts).
import { qt, sdl, x11 } from "../quick.ts";

export default [
	sdl("wesnoth", "Battle for Wesnoth", "Turn-based fantasy strategy with long campaigns", "⚔️", "/usr/games/wesnoth"),
	x11("freeciv", "Freeciv", "Build a civilization, turn by turn", "🏛️", "/usr/games/freeciv-gtk3.22", "freeciv-client-gtk3"),
	qt("kbreakout", "KBreakOut", "Break the bricks with a ball and a bar", "🧱", "/usr/games/kbreakout"),
	qt("granatier", "Granatier", "Bombs in a maze, for two or more", "💣", "/usr/games/granatier"),
	qt("kolf", "Kolf", "Minigolf with a course editor", "⛳", "/usr/games/kolf"),
	qt("ksnakeduel", "KSnakeDuel", "Light cycles and snake", "🐍", "/usr/games/ksnakeduel"),
	sdl("frozen-bubble", "Frozen Bubble", "Penguins shoot bubbles", "🐧", "/usr/games/frozen-bubble --no-fullscreen"),
	sdl("pingus", "Pingus", "Lead the penguins home, like Lemmings", "🐧", "/usr/games/pingus"),
	sdl("numptyphysics", "Numpty Physics", "Draw shapes that fall and roll", "✏️", "/usr/games/numptyphysics"),
	sdl("burgerspace", "BurgerSpace", "Build burgers by walking over them", "🍔", "/usr/games/burgerspace"),
	sdl("simutrans", "Simutrans", "Trains, trucks and planes: run a transport company", "🚂", "/usr/games/simutrans -screensize 1024x640", "simutrans", "simutrans-pak64"),
	sdl("lincity-ng", "LinCity NG", "Build a city and keep it going", "🏙️", "/usr/games/lincity-ng -w -S 1024x768"),
	sdl("crawl", "Dungeon Crawl", "Stone Soup: a deep roguelike with tiles", "🗡️", "/usr/games/crawl-tiles", "crawl-tiles"),
	x11("nethack", "NetHack", "The classic dungeon, in a window", "🐉", "/usr/games/nethack -windowtype:Qt", "nethack-qt"),
	x11("angband", "Angband", "Down a hundred levels to Morgoth", "👹", "/usr/games/angband -mx11 -- -n1", "angband", "xfonts-base"),
	x11("torcs", "TORCS", "Car racing with real physics", "🏎️", "/usr/games/torcs"),
	x11("colobot", "Colobot", "Program robots in a strategy game", "🤖", "/usr/games/colobot"),
];
