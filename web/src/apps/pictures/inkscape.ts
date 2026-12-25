// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// Inkscape: the vector drawing program (GTK 3), as a window on the page's
// Wayland desktop (wayland.ts; Debian), drawn in software.
import type { TerminalApp } from "../types.ts";

export default {
	id: "inkscape",
	title: "Inkscape",
	desc: "Draw vector graphics (SVG), in a window on the page",
	// A mountain peak on its point.
	icon: { svg: '<path d="M12 2.500 21.500 12c1 1-.5 2.500-3 2.500h-13c-2.500 0-4-1.500-3-2.500Zm0 3L8.500 9l2 1.500L12 9l1.500 1.500 2-1.500Z" fill-rule="evenodd"/><path d="M8 16h8l-4 5.500Z"/>' },
	colors: ["#e2e8f0", "#334155"],
	needs: { net: true, wayland: true },
	inSession: true,
	waylandIds: ["org.inkscape.Inkscape"],
	packages: { debian: ["inkscape", "adwaita-icon-theme", "dbus-daemon", "fonts-dejavu-core"] },
	commands: ["dbus-run-session -- inkscape"],
} satisfies TerminalApp;
