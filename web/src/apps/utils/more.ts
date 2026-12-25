// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// The Files & Utilities folder's apps that need nothing but their package (../quick.ts).
import { gtk, qt } from "../quick.ts";

export default [
	qt("dolphin", "Dolphin", "KDE's file manager", "🐬", "dolphin"),
	gtk("nautilus", "GNOME Files", "GNOME's file manager", "📁", "nautilus"),
	qt("krusader", "Krusader", "A two-pane file manager", "🗂️", "krusader"),
	qt("ark", "Ark", "Open and make zip, tar and 7z archives", "🗜️", "ark"),
	gtk("gedit", "gedit", "A simple text editor", "📄", "gedit"),
	qt("kcalc", "KCalc", "A scientific calculator", "🧮", "kcalc"),
	gtk("qalculate", "Qalculate!", "A calculator for everything, units too", "🧮", "qalculate-gtk", "qalculate-gtk"),
	gtk("gnome-clocks", "GNOME Clocks", "World clocks, timer and stopwatch", "⏰", "gnome-clocks"),
	gtk("gnome-weather", "GNOME Weather", "The forecast for your places", "⛅", "gnome-weather"),
	gtk("gucharmap", "Character Map", "Every letter and sign there is", "🔣", "gucharmap"),
	qt("keepassxc", "KeePassXC", "Passwords in an encrypted file", "🔑", "keepassxc"),
	qt("sysmon", "System Monitor", "Processes and graphs, KDE's", "📊", "plasma-systemmonitor", "plasma-systemmonitor"),
	gtk("baobab", "Disk Usage Analyzer", "See what fills the disk", "🥧", "baobab"),
	gtk("bleachbit", "BleachBit", "Clean up the disk", "🧹", "bleachbit"),
	qt("cool-retro-term", "Cool Retro Term", "A terminal with an old tube screen", "📺", "cool-retro-term"),
];
