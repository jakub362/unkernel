// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// The Programming folder's apps that need nothing but their package (../quick.ts).
import { gtk, qt, sdl } from "../quick.ts";

export default [
	qt("kate", "Kate", "A code editor with plugins", "🗒️", "kate"),
	gtk("geany", "Geany", "A small, quick code editor", "🫖", "geany"),
	sdl("godot3", "Godot 3", "Make 2D and 3D games", "🤖", "godot3 --video-driver GLES2"),
	qt("kdiff3", "KDiff3", "Compare and merge files", "🔀", "kdiff3"),
	qt("qtcreator", "Qt Creator", "C++ and Qt development", "🟩", "qtcreator"),
	gtk("codeblocks", "Code::Blocks", "A small C and C++ IDE", "🧱", "codeblocks"),
	qt("wireshark", "Wireshark", "Look into network traffic", "🦈", "wireshark"),
	gtk("meld", "Meld", "Compare files and folders", "🔀", "meld"),
	qt("sqlitebrowser", "DB Browser for SQLite", "Open and edit SQLite databases", "🗄️", "sqlitebrowser"),
];
