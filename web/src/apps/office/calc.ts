// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// LibreOffice Calc: LibreOffice's calc (Qt 6), as a window on the page's Wayland
// desktop (wayland.ts; Debian), drawn in software. A large install on
// Debian; the KDE image has it.
import type { TerminalApp } from "../types.ts";
import { KDE_GAME_PACKAGES } from "../kdegame.ts";
import { PROFILE, profileFiles } from "./profile.ts";

export default {
	id: "calc",
	title: "LibreOffice Calc",
	desc: "Spreadsheets",
	// A page with cells.
	icon: { svg: '<path fill-rule="evenodd" d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM7 10h3.200v3H7Zm4.800 0H15v3h-3.200ZM7 14.600h3.200v3H7Zm4.800 0H15v3h-3.200Z"/>' },
	colors: ["#4ade80", "#166534"],
	needs: { net: true, wayland: true },
	inSession: true,
	waylandIds: ["libreoffice-calc"],
	packages: { debian: ["libreoffice-calc", "libreoffice-qt6", ...KDE_GAME_PACKAGES] },
	files: profileFiles,
	commands: [PROFILE, "SAL_USE_VCLPLUGIN=qt6 dbus-run-session -- libreoffice --norestore --nologo --calc"],
} satisfies TerminalApp;
