// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// LibreOffice Impress: LibreOffice's impress (Qt 6), as a window on the page's Wayland
// desktop (wayland.ts; Debian), drawn in software. A large install on
// Debian; the KDE image has it.
import type { TerminalApp } from "../types.ts";
import { KDE_GAME_PACKAGES } from "../kdegame.ts";
import { PROFILE, profileFiles } from "./profile.ts";

export default {
	id: "impress",
	title: "LibreOffice Impress",
	desc: "Presentations",
	// A page with a chart.
	icon: { svg: '<path fill-rule="evenodd" d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM7 14h2v4H7Zm3-3h2v7h-2Zm3 1.500h2V18h-2Z"/>' },
	colors: ["#fb923c", "#9a3412"],
	needs: { net: true, wayland: true },
	inSession: true,
	waylandIds: ["libreoffice-impress"],
	packages: { debian: ["libreoffice-impress", "libreoffice-qt6", ...KDE_GAME_PACKAGES] },
	files: profileFiles,
	commands: [PROFILE, "SAL_USE_VCLPLUGIN=qt6 dbus-run-session -- libreoffice --norestore --nologo --impress"],
} satisfies TerminalApp;
