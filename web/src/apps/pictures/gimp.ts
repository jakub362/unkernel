// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// GIMP 3: the image editor (GTK 3), as a window on the page's Wayland
// desktop (wayland.ts; Debian), drawn in software.
import type { TerminalApp } from "../types.ts";

export default {
	id: "gimp",
	title: "GIMP",
	desc: "Draw and edit photos, in a window on the page",
	// A brush over a picture.
	icon: { svg: '<path fill-rule="evenodd" d="M3 5h12v2H5v10h12v-5h2v7H3Z"/><path d="M20.500 2.500a1.500 1.500 0 0 1 1 2.500l-7 8-2.500-2 7-8c.4-.4 1-.6 1.500-.5ZM11 12l2.500 2c0 2-1.500 3-4.500 2.500 1-1 .5-3 2-4.500Z"/>' },
	colors: ["#a8a29e", "#44403c"],
	needs: { net: true, wayland: true },
	waylandIds: ["gimp", "gimp-3.0", "org.gimp.GIMP"],
	inSession: true,
	packages: { debian: ["gimp", "adwaita-icon-theme", "dbus-daemon", "fonts-dejavu-core"] },
	commands: ["dbus-run-session -- gimp --no-splash"],
} satisfies TerminalApp;
