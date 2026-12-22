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
];
