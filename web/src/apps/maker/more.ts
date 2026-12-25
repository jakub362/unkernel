// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// The Electronics & 3D folder's apps that need nothing but their package (../quick.ts).
import { qt, x11 } from "../quick.ts";

export default [
	x11("arduino", "Arduino IDE", "Write and compile Arduino sketches (1.8; boards: the Serial ports in Settings)", "♾️", "arduino"),
	x11("fritzing", "Fritzing", "Arduino circuits on a breadboard", "🧰", "fritzing"),
	x11("kicad", "KiCad", "Circuit diagrams and circuit boards", "🔌", "kicad"),
	qt("librepcb", "LibrePCB", "Schematics and circuit boards", "🟩", "librepcb"),
	qt("qelectrotech", "QElectroTech", "Electrical diagrams", "⚡", "qelectrotech"),
	x11("freecad", "FreeCAD", "3D parts by dimensions", "📐", "freecad"),
	x11("openscad", "OpenSCAD", "3D parts from a script", "🧊", "openscad"),
	qt("librecad", "LibreCAD", "2D drawings by dimensions", "📏", "librecad"),
	x11("sweethome3d", "Sweet Home 3D", "Plan rooms and furniture", "🛋️", "sweethome3d"),
	{ ...x11("cura", "Cura", "Slice models for a 3D printer", "🧵", "cura"), slow: 2 },
	qt("cutecom", "CuteCom", "A serial terminal", "🔌", "cutecom"),
];
