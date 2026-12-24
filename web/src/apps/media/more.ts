// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// The Media folder's apps that need nothing but their package (../quick.ts).
import { gtk, qt, x11 } from "../quick.ts";

export default [
	gtk("audacity", "Audacity", "Record and edit sound", "🎧", "audacity"),
	qt("strawberry", "Strawberry", "A music player and library", "🍓", "strawberry"),
	qt("audacious", "Audacious", "A light music player that takes Winamp skins", "🎵", "audacious"),
	qt("elisa", "Elisa", "KDE's music player", "🎶", "elisa"),
	qt("haruna", "Haruna", "A video player on mpv", "🎞️", "haruna"),
	qt("gwenview", "Gwenview", "Look at pictures", "🖼️", "gwenview"),
	gtk("cheese", "Cheese", "Photos and videos with the camera", "📷", "cheese"),
	x11("lmms", "LMMS", "Make music: beats, synths, songs", "🎹", "lmms"),
	x11("hydrogen", "Hydrogen", "Drum machine", "🥁", "hydrogen"),
	x11("musescore", "MuseScore", "Write and play sheet music", "🎼", "mscore3", "musescore3"),
	gtk("mypaint", "MyPaint", "Paint with natural brushes", "🖌️", "mypaint"),
	qt("pencil2d", "Pencil2D", "Draw 2D animations", "✏️", "pencil2d"),
	x11("rawtherapee", "RawTherapee", "Develop RAW photos", "📷", "env GDK_BACKEND=x11 rawtherapee", "rawtherapee"),
];
