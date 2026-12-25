// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// The Pictures folder's apps that need nothing but their package (../quick.ts).
import { gtk, qt, x11 } from "../quick.ts";

export default [
	{ ...qt("krita", "Krita", "Paint like an artist, with brushes and layers", "🖌️", "krita --nosplash"), slow: 2 },
	qt("kolourpaint", "KolourPaint", "KDE's Paint", "🖌️", "kolourpaint"),
	gtk("drawing", "Drawing", "Draw and crop pictures, like Paint", "🖍️", "drawing"),
	gtk("mypaint", "MyPaint", "Paint with natural brushes", "🖌️", "mypaint"),
	qt("pencil2d", "Pencil2D", "Draw 2D animations", "✏️", "pencil2d"),
	qt("gwenview", "Gwenview", "Look at pictures", "🖼️", "gwenview"),
	gtk("gthumb", "gThumb", "Look at and fix pictures", "👍", "gthumb"),
	qt("nomacs", "nomacs", "A quick picture viewer", "🖼️", "nomacs"),
	gtk("shotwell", "Shotwell", "Organise photos", "📷", "shotwell"),
	qt("digikam", "digiKam", "Manage a big photo collection", "🗂️", "digikam"),
	x11("rawtherapee", "RawTherapee", "Develop RAW photos", "📷", "env GDK_BACKEND=x11 rawtherapee", "rawtherapee"),
	{ ...gtk("darktable", "darktable", "Develop photos, like Lightroom", "📸", "darktable"), slow: 2 },
	gtk("gpick", "Gpick", "Pick and mix colours", "🎨", "gpick"),
];
