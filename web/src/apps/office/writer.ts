// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// LibreOffice Writer: LibreOffice's writer (Qt 6), as a window on the page's Wayland
// desktop (wayland.ts; Debian), drawn in software. A large install on
// Debian; the KDE image has it.
import type { TerminalApp } from "../types.ts";
import { KDE_GAME_PACKAGES } from "../kdegame.ts";
import { PROFILE, profileFiles } from "./profile.ts";

export default {
	id: "writer",
	title: "LibreOffice Writer",
	desc: "Documents and letters",
	// A page with lines.
	icon: { svg: '<path fill-rule="evenodd" d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM7 10h8v1.6H7Zm0 3.500h8V15H7Zm0 3.400h5v1.600H7Z"/>' },
	colors: ["#38bdf8", "#075985"],
	needs: { net: true, wayland: true },
	inSession: true,
	waylandIds: ["libreoffice-writer"],
	packages: { debian: ["libreoffice-writer", "libreoffice-qt6", ...KDE_GAME_PACKAGES] },
	files: profileFiles,
	commands: [PROFILE, "SAL_USE_VCLPLUGIN=qt6 dbus-run-session -- libreoffice --norestore --nologo --writer"],
} satisfies TerminalApp;
