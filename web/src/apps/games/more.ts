// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// The Games folder's games that need nothing but their package (../quick.ts).
import { gtk, qt, sdl, x11 } from "../quick.ts";

export default [
	sdl("wesnoth", "Battle for Wesnoth", "Turn-based fantasy strategy with long campaigns", "⚔️", "/usr/games/wesnoth"),
	gtk("freeciv", "Freeciv", "Build a civilization, turn by turn", "🏛️", "/usr/games/freeciv-gtk3.22", "freeciv-client-gtk3"),
	qt("kbreakout", "KBreakOut", "Break the bricks with a ball and a bar", "🧱", "/usr/games/kbreakout"),
	qt("granatier", "Granatier", "Bombs in a maze, for two or more", "💣", "/usr/games/granatier"),
	qt("kolf", "Kolf", "Minigolf with a course editor", "⛳", "/usr/games/kolf"),
	qt("bovo", "Bovo", "Five in a row", "⭕", "/usr/games/bovo"),
	qt("katomic", "KAtomic", "Slide atoms together into molecules", "⚛️", "/usr/games/katomic"),
	qt("klines", "Kolor Lines", "Line up five balls of a colour", "🔵", "/usr/games/klines"),
	qt("kreversi", "KReversi", "Reversi against the computer", "⚫", "/usr/games/kreversi"),
	qt("ksnakeduel", "KSnakeDuel", "Light cycles and snake", "🐍", "/usr/games/ksnakeduel"),
	gtk("quadrapassel", "Quadrapassel", "Falling blocks, GNOME's", "🟦", "/usr/games/quadrapassel"),
	gtk("gnome-mines", "Mines", "Minesweeper, GNOME's", "🚩", "/usr/games/gnome-mines"),
	gtk("gnome-sudoku", "GNOME Sudoku", "Sudoku with hints", "🔢", "/usr/games/gnome-sudoku"),
	gtk("gnome-chess", "Chess", "Chess against an engine", "♟️", "/usr/games/gnome-chess", "gnome-chess", "gnuchess"),
	gtk("gnome-2048", "2048", "Add up the tiles to 2048", "🧮", "/usr/games/gnome-2048"),
	gtk("iagno", "Iagno", "Reversi, GNOME's", "⚪", "/usr/games/iagno"),
	gtk("aisleriot", "AisleRiot", "Eighty solitaire card games", "🃏", "/usr/games/sol"),
	gtk("swell-foop", "Swell Foop", "Clear the board of coloured tiles", "🟪", "/usr/games/swell-foop"),
	sdl("frozen-bubble", "Frozen Bubble", "Penguins shoot bubbles", "🐧", "/usr/games/frozen-bubble --no-fullscreen"),
	sdl("pingus", "Pingus", "Lead the penguins home, like Lemmings", "🐧", "/usr/games/pingus"),
	sdl("hex-a-hop", "Hex-a-Hop", "Jump on every green hexagon once", "⬡", "/usr/games/hex-a-hop"),
	sdl("numptyphysics", "Numpty Physics", "Draw shapes that fall and roll", "✏️", "/usr/games/numptyphysics"),
	sdl("berusky", "Berusky", "Push boxes with five bugs", "🐞", "/usr/games/berusky"),
	x11("enigma", "Enigma", "Steer a marble past traps and puzzles", "🔮", "/usr/games/enigma --window"),
	x11("xmahjongg", "XMahjongg", "Mahjongg solitaire", "🀄", "/usr/games/xmahjongg"),
	sdl("burgerspace", "BurgerSpace", "Build burgers by walking over them", "🍔", "/usr/games/burgerspace"),
	sdl("zaz", "Zaz", "Three in a row on a moving track", "🟡", "/usr/games/zaz"),
	sdl("gweled", "Gweled", "Swap jewels to line up three", "💎", "/usr/games/gweled"),
];
