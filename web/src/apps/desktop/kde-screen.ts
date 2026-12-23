// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// KDE Plasma as kde.ts has it, but on the guest's own screen (X.Org on the
// framebuffer, xkms.ts), which the page shows in the Display window. An X
// screen in a window of the page's Wayland desktop goes with its connection
// to the page when the machine is suspended; this one is the guest's, so
// Plasma and the programs in it are there again after Resume, in seconds.
// Not on the DRM device (KW_X_SOFT): a machine that uses the page's GPU is
// not suspended.
import { SESSION_SH } from "../session.ts";
import type { TerminalApp } from "../types.ts";
import { X_KMS_PACKAGES, X_KMS_SH } from "../xkms.ts";
import kde, { KDE_SH, PANEL_SH, SETUP_SH } from "./kde.ts";

export default {
	id: "kde-screen",
	title: "KDE (keeps running)",
	desc: "KDE Plasma on the system's own screen: Suspend saves it with every open program, and the next visit goes on from there in seconds",
	icon: kde.icon,
	colors: ["#34d399", "#064e3b"],
	needs: { net: true, display: true },
	session: true,
	packages: { debian: [...X_KMS_PACKAGES, "xserver-xorg-video-fbdev", "plasma-desktop", "plasma-workspace", "kwin-x11", "systemsettings", "konsole", "dolphin", "breeze", "breeze-icon-theme", "dbus-x11", "procps", "fonts-dejavu-core"] },
	files: {
		"x.sh": { content: X_KMS_SH, mode: 0o755 },
		"session.sh": { content: SESSION_SH, mode: 0o755 },
		"setup.sh": { content: SETUP_SH, mode: 0o755 },
		"panel.sh": { content: PANEL_SH, mode: 0o755 },
		"kde.sh": { content: KDE_SH, mode: 0o755 },
	},
	commands: ["./setup.sh", "KW_X_SOFT=1 LIBGL_ALWAYS_SOFTWARE=1 XDG_CURRENT_DESKTOP=KDE KW_READY=plasmashell ./x.sh dbus-run-session -- ./session.sh kde-screen ./kde.sh"],
} satisfies TerminalApp;
