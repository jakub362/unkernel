// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// The Tools folder's apps that need nothing but their package (../quick.ts).
import { gtk, qt, sdl, x11 } from "../quick.ts";

export default [
	x11("arduino", "Arduino IDE", "Write and compile Arduino sketches (1.8; boards: the Serial ports in Settings)", "♾️", "arduino"),
	qt("kate", "Kate", "A code editor with plugins", "🗒️", "kate"),
	gtk("geany", "Geany", "A small, quick code editor", "🫖", "geany"),
	sdl("godot3", "Godot 3", "Make 2D and 3D games", "🤖", "godot3 --video-driver GLES2"),
	gtk("filezilla", "FileZilla", "Copy files over FTP and SFTP", "📂", "filezilla"),
	gtk("transmission", "Transmission", "Download and share torrents (Linux images, say)", "🌀", "transmission-gtk", "transmission-gtk"),
	qt("dolphin", "Dolphin", "KDE's file manager", "🐬", "dolphin"),
	qt("ark", "Ark", "Open and make zip, tar and 7z archives", "🗜️", "ark"),
	qt("kdiff3", "KDiff3", "Compare and merge files", "🔀", "kdiff3"),
	qt("sysmon", "System Monitor", "Processes and graphs, KDE's", "📊", "plasma-systemmonitor", "plasma-systemmonitor"),
	x11("kicad", "KiCad", "Circuit diagrams and circuit boards", "🔌", "kicad"),
	x11("fritzing", "Fritzing", "Arduino circuits on a breadboard", "🧰", "fritzing"),
	x11("freecad", "FreeCAD", "3D parts by dimensions", "📐", "freecad"),
	x11("openscad", "OpenSCAD", "3D parts from a script", "🧊", "openscad"),
	qt("librecad", "LibreCAD", "2D drawings by dimensions", "📏", "librecad"),
	qt("qtcreator", "Qt Creator", "C++ and Qt development", "🟩", "qtcreator"),
	gtk("codeblocks", "Code::Blocks", "A small C and C++ IDE", "🧱", "codeblocks"),
	qt("keepassxc", "KeePassXC", "Passwords in an encrypted file", "🔑", "keepassxc"),
	qt("wireshark", "Wireshark", "Look into network traffic", "🦈", "wireshark"),
	gtk("gpick", "Gpick", "Pick and mix colours", "🎨", "gpick"),
	gtk("gnome-weather", "GNOME Weather", "The forecast for your places", "⛅", "gnome-weather"),
	gtk("gnome-clocks", "GNOME Clocks", "World clocks, timer and stopwatch", "⏰", "gnome-clocks"),
	gtk("qalculate", "Qalculate!", "A calculator for everything, units too", "🧮", "qalculate-gtk", "qalculate-gtk"),
	x11("sweethome3d", "Sweet Home 3D", "Plan rooms and furniture", "🛋️", "sweethome3d"),
	gtk("pidgin", "Pidgin", "Chat on many networks", "🕊️", "pidgin"),
	gtk("dino", "Dino", "Chat over XMPP", "🦕", "dino-im", "dino-im"),
	qt("mumble", "Mumble", "Voice chat for games", "🎙️", "mumble"),
	gtk("remmina", "Remmina", "Use another computer from afar", "🖥️", "remmina"),
	gtk("gucharmap", "Character Map", "Every letter and sign there is", "🔣", "gucharmap"),
	gtk("bleachbit", "BleachBit", "Clean up the disk", "🧹", "bleachbit"),
	gtk("baobab", "Disk Usage Analyzer", "See what fills the disk", "🥧", "baobab"),
];
