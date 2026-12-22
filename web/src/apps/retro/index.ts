// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// The launcher's Retro folder: emulators (bring your own games: put the
// files into the guest with the Files window or drop them on a terminal),
// old adventures their makers gave away, and arcade games in the old style.
import { qt, sdl, x11 } from "../quick.ts";
import { defineGroup } from "../types.ts";

export default defineGroup({
	id: "retro", title: "Retro", desc: "Emulators, old adventures and arcade games",
	icon: "🕹️", colors: ["#d946ef", "#4a044e"],
}, [
	sdl("dosboxx", "DOSBox", "A DOS PC: run old programs and games", "💾", "/usr/bin/dosbox", "dosbox"),
	sdl("retroarch", "RetroArch", "One front end for many consoles", "👾", "retroarch", "retroarch"),
	qt("mgba", "mGBA", "Game Boy, Game Boy Color and Advance", "🎮", "mgba-qt", "mgba-qt"),
	x11("nestopia", "Nestopia", "The NES", "🟥", "/usr/games/nestopia"),
	sdl("stella", "Stella", "The Atari 2600", "📺", "stella"),
	sdl("hatari", "Hatari", "The Atari ST, with a free system (EmuTOS)", "🖲️", "hatari"),
	sdl("desmume", "DeSmuME", "The Nintendo DS", "📱", "/usr/games/desmume-cli"),
	x11("fs-uae", "FS-UAE", "The Commodore Amiga", "🔴", "fs-uae"),
	sdl("scummvm", "ScummVM", "Old point-and-click adventures", "🗝️", "/usr/games/scummvm"),
	sdl("sky", "Beneath a Steel Sky", "The 1994 cyberpunk adventure, free", "🌃", "/usr/games/sky", "beneath-a-steel-sky", "scummvm"),
	sdl("queen", "Flight of the Amazon Queen", "The 1995 jungle adventure, free", "✈️", "/usr/games/flight-of-the-amazon-queen", "flight-of-the-amazon-queen", "scummvm"),
	sdl("drascula", "Drascula", "The 1996 vampire comedy adventure, free", "🧛", "/usr/games/drascula", "drascula", "scummvm"),
	sdl("lure", "Lure of the Temptress", "The 1992 medieval adventure, free", "🏰", "/usr/games/lure", "lure-of-the-temptress", "scummvm"),
	x11("xgalaga", "XGalaga", "The space shooter of the 1990s Unix desktop", "🚀", "/usr/games/xgalaga"),
	x11("xbill", "XBill", "Stop Bill from installing his system on every computer", "🧑‍💼", "/usr/games/xbill"),
	x11("xdemineur", "XDemineur", "Minesweeper from 1993", "💥", "/usr/games/xdemineur"),
	sdl("lbreakout2", "LBreakout2", "Break the bricks, with bonuses", "🧱", "/usr/games/lbreakout2"),
	sdl("ltris", "LTris", "Falling blocks, alone or against others", "🟩", "/usr/games/ltris2"),
	sdl("kobodeluxe", "Kobo Deluxe", "Shoot the bases in space", "🛸", "/usr/games/kobodl"),
	sdl("powermanga", "Powermanga", "A side-scrolling shooter with 41 levels", "🛩️", "/usr/games/powermanga --window"),
	sdl("solarwolf", "SolarWolf", "Collect the boxes, dodge the shots", "🟧", "/usr/games/solarwolf"),
	sdl("toppler", "Tower Toppler", "Climb the turning tower", "🗼", "/usr/games/toppler"),
	sdl("tecnoballz", "TecnoballZ", "Break the bricks, Amiga style", "⚙️", "/usr/games/tecnoballz --window"),
	sdl("open-invaders", "Open Invaders", "Space Invaders, free", "👽", "/usr/games/open-invaders"),
	sdl("abe", "Abe's Amazing Adventure", "Jump and collect keys in a pyramid", "🔑", "/usr/games/abe"),
	sdl("airstrike", "Airstrike", "Biplanes for two", "🛫", "/usr/games/airstrike"),
	sdl("viruskiller", "Virus Killer", "Shoot the viruses in your files", "🦠", "/usr/games/viruskiller -noaudio"),
	sdl("jumpnbump", "Jump 'n Bump", "Bunnies jump on each other", "🐰", "/usr/games/jumpnbump"),
	sdl("triplane", "Triplane Classic", "Side-view dogfights", "🪂", "/usr/games/triplane"),
	sdl("supertransball2", "Super Transball 2", "Carry the ball out with a rocket", "🧲", "/usr/games/supertransball2"),
]);
