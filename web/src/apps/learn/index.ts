// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// The launcher's School folder: programs for children and for school.
import { gtk, qt, sdl } from "../quick.ts";
import { defineGroup } from "../types.ts";
import { sites } from "../websites/sites.ts";

export default defineGroup({
	id: "learn", title: "School", desc: "School registers, languages, maths, maps and typing, for children too",
	icon: "🎓", colors: ["#facc15", "#854d0e"],
}, [
	qt("stellarium", "Stellarium", "The night sky from anywhere, any night", "🌌", "env LIBGL_ALWAYS_SOFTWARE=1 stellarium", "stellarium"),
	qt("kstars", "KStars", "Planetarium and star maps", "🔭", "kstars"),
	qt("gcompris", "GCompris", "Over a hundred activities for children from 2 to 10", "🐿️", "gcompris-qt --software-renderer", "gcompris-qt"),
	sdl("tuxpaint", "Tux Paint", "Drawing for children, with stamps and sounds", "🎨", "tuxpaint --800x600"),
	sdl("tuxmath", "Tux Math", "Do sums to save the cities", "➕", "/usr/games/tuxmath --windowed"),
	sdl("tuxtype", "Tux Typing", "Learn to type with a penguin", "⌨️", "/usr/games/tuxtype --windowed"),
	qt("ktouch", "KTouch", "A touch typing course", "🔤", "ktouch"),
	qt("kturtle", "KTurtle", "Program a turtle that draws", "🐢", "kturtle"),
	qt("kgeography", "KGeography", "Learn countries, capitals and flags", "🗺️", "kgeography"),
	qt("marble", "Marble", "A globe and atlas", "🌍", "marble-qt", "marble-qt"),
	qt("kalzium", "Kalzium", "The periodic table", "🧪", "kalzium"),
	qt("kig", "Kig", "Geometry with ruler and compass", "📐", "kig"),
	qt("khangman", "KHangMan", "Hangman", "🪢", "khangman"),
	qt("kanagram", "Kanagram", "Unscramble the word", "🔀", "kanagram"),
	qt("blinken", "Blinken", "Repeat the colours", "🚨", "blinken"),
	qt("klettres", "KLettres", "Learn the alphabet in many languages", "🔡", "klettres"),
	gtk("idle", "Python IDLE", "Write and run Python", "🐍", "idle", "idle"),
	qt("wxmaxima", "wxMaxima", "Algebra and calculus, step by step", "∫", "wxmaxima"),
	qt("octave", "GNU Octave", "Numbers and plots, like MATLAB", "📉", "octave --gui"),
	qt("labplot", "LabPlot", "Plot and analyse data", "📊", "labplot"),
	sdl("openuniverse", "OpenUniverse", "Fly through the solar system", "🪐", "openuniverse"),
	...sites("librus", "eduvulcan", "mobidziennik", "duolingo", "khan-academy", "kahoot", "quizlet", "wikipedia", "geogebra", "desmos", "wolframalpha", "scratch", "turbowarp", "penguinmod"),
]);
