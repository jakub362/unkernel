// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// The Browsers folder's apps that need nothing but their package (../quick.ts).
import { gtk, qt, x11 } from "../quick.ts";

export default [
	gtk("netsurf", "NetSurf", "Small and quick, for simple pages", "🏄", "netsurf-gtk", "netsurf-gtk"),
	x11("dillo", "Dillo", "The lightest: starts at once, no scripts", "🥒", "dillo"),
	qt("falkon", "Falkon", "KDE's browser", "🦅", "falkon"),
	qt("qutebrowser", "qutebrowser", "A browser for the keyboard", "⌨️", "qutebrowser"),
	gtk("epiphany", "GNOME Web", "GNOME's browser", "🌐", "epiphany-browser", "epiphany-browser"),
];
