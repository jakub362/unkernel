// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// GIMP 3: the image editor (GTK 3), as a window on the page's Wayland
// desktop (wayland.ts; Debian), drawn in software.
import type { TerminalApp } from "../types.ts";

// GIMP's first start asks each of its 125 plug-ins what it offers, a process
// each, and keeps the answers in pluginrc: 123 s to the window instead of 67
// (2026-12-25). So it gets the KDE image's list ready made; a plug-in with
// another date than in the list is asked again, and all are after a change of
// language, which gimprc remembers (the launcher's LANG is C.UTF-8). BABL_PATH_LENGTH: babl looks
// for the fastest conversion between two pixel formats through up to this many
// steps at every start; with the default, 4, that took 10-17 s of it, and the
// picture work timed next to it was no faster.
const PLUGINS_SH = `#!/bin/sh
# GIMP's list of its plug-ins, ready made; an existing one is kept.
d=~/.config/GIMP/3.0
[ -e "$d/pluginrc" ] && exit 0
mkdir -p "$d" && cd "$d" && mkdir -p brushes curves dynamics environ filters fonts fractalexplorer gfig gflare gimpressionist gradients icons interpreters levels modules palettes patterns plug-ins scripts templates themes tmp tool-options tool-presets
base64 -d "$OLDPWD/pluginrc.txt" | gzip -d > pluginrc || rm -f pluginrc
[ -e gimprc ] || echo '(prev-language "C.UTF-8") (config-version "3.0.4")' > gimprc
`;

export default {
	id: "gimp",
	title: "GIMP",
	desc: "Draw and edit photos",
	// A brush over a picture.
	icon: { svg: '<path fill-rule="evenodd" d="M3 5h12v2H5v10h12v-5h2v7H3Z"/><path d="M20.500 2.500a1.500 1.500 0 0 1 1 2.500l-7 8-2.500-2 7-8c.4-.4 1-.6 1.500-.5ZM11 12l2.500 2c0 2-1.500 3-4.500 2.500 1-1 .5-3 2-4.500Z"/>' },
	colors: ["#a8a29e", "#44403c"],
	needs: { net: true, wayland: true },
	waylandIds: ["gimp", "gimp-3.0", "org.gimp.GIMP"],
	inSession: true,
	packages: { debian: ["gimp", "adwaita-icon-theme", "dbus-daemon", "fonts-dejavu-core"] },
	files: async () => ({
		"pluginrc.txt": (await import("./gimp-pluginrc.txt?raw")).default,
		"plugins.sh": { content: PLUGINS_SH, mode: 0o755 },
	}),
	commands: ["./plugins.sh", "BABL_PATH_LENGTH=3 dbus-run-session -- gimp --no-splash"],
} satisfies TerminalApp;
