// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// Plasma Mobile: KDE's phone shell (Plasma 6.3) in a phone-sized window on
// the page. Unlike kde.ts it is a Wayland session: KWin runs nested, its
// one output a window of the page's Wayland desktop, drawn in software
// (KWIN_COMPOSE=Q, Qt Quick's software backend): KWin's GL output needs a
// GBM device it may allocate on. The same presets as the desktop's
// (setup.sh), and no systemd either.
import { SESSION_SH } from "../session.ts";
import type { TerminalApp } from "../types.ts";
import { wm$ } from "../../wm.ts";
import { SETUP_SH } from "./kde.ts";

const MOBILE_SH = `#!/bin/bash
# ./mobile.sh WIDTH HEIGHT: the session, inside dbus-run-session.
export XDG_SESSION_TYPE=wayland QT_QPA_PLATFORM=wayland SHELL=\${SHELL:-/bin/bash}
export KWIN_COMPOSE=Q QT_QUICK_BACKEND=software LIBGL_ALWAYS_SOFTWARE=1
# From /usr/bin/startplasmamobile.
export QT_QPA_PLATFORMTHEME=KDE QT_QUICK_CONTROLS_STYLE=org.kde.breeze QT_QUICK_CONTROLS_MOBILE=true
export QT_ENABLE_GLYPH_CACHE_WORKAROUND=1 PLASMA_PLATFORM=phone:handset PLASMA_DEFAULT_SHELL=org.kde.plasma.mobileshell
export XDG_CONFIG_DIRS="$HOME/.config/plasma-mobile:/etc/xdg\${XDG_CONFIG_DIRS:+:$XDG_CONFIG_DIRS}"
cd "$(dirname "$0")"
# No welcome wizard: its questions are the phone's (Wi-Fi, mobile data).
grep -qs wizardRun "$HOME/.config/plasmamobilerc" || printf '[InitialStart]\\nwizardRun=true\\n' >> "$HOME/.config/plasmamobilerc"
# KWin's fade to black around a change of the screen's settings can stay
# black here.
kwriteconfig6 --file kwinrc --group Plugins --key kscreenEnabled false
QT_QPA_PLATFORM=offscreen plasma-mobile-envmanager --apply-settings
# Once the shell is up, the session's file for other apps (session.sh), with
# the inner display from the shell's environment.
(
	for i in $(seq 100); do
		sleep 3
		p=$(pgrep -n -x plasmashell) || continue
		d=$(tr '\\0' '\\n' < /proc/$p/environ | sed -n 's/^WAYLAND_DISPLAY=//p')
		WAYLAND_DISPLAY=$d exec ./session.sh plasma-mobile tail --pid=$p -f /dev/null
	done
) &
# plasma_session starts KWin by name, without a size: bin/ comes first.
export KW_WIDTH=$1 KW_HEIGHT=$2 PATH="$PWD/bin:$PATH"
startplasma-wayland
`;

const KWIN_SH = `#!/bin/sh
exec /usr/bin/kwin_wayland_wrapper --width "$KW_WIDTH" --height "$KW_HEIGHT" --inputmethod maliit-keyboard "$@"
`;

/** A phone's size, no larger than the workspace (less a title bar). */
function size(): string {
	const a = wm$.get().area;
	return `${Math.min(412, a.w || 412)} ${Math.min(820, Math.max(480, (a.h || 860) - 40))}`;
}

export default {
	id: "plasma-mobile",
	title: "Plasma Mobile",
	desc: "KDE's phone interface in a window on the page",
	// A phone with a navigation bar (crafted).
	icon: { svg: '<path fill-rule="evenodd" d="M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm0 2.5v13h8v-13Z"/><rect x="10" y="19" width="4" height="1.4" rx=".7" fill="#1e293b"/><circle cx="12" cy="10" r="2"/>' },
	colors: ["#22d3ee", "#1d4ed8"],
	needs: { net: true, wayland: true },
	session: true,
	waylandIds: ["org.kde.kwin_wayland"],
	packages: { debian: ["plasma-mobile", "kwin-wayland", "xwayland", "breeze", "breeze-icon-theme", "dbus-daemon", "procps", "fonts-dejavu-core"] },
	files: {
		"session.sh": { content: SESSION_SH, mode: 0o755 },
		"setup.sh": { content: SETUP_SH, mode: 0o755 },
		"bin/kwin_wayland_wrapper": { content: KWIN_SH, mode: 0o755 },
		"mobile.sh": { content: MOBILE_SH, mode: 0o755 },
	},
	// Read when it launches (run.sh): the size for the workspace then.
	get commands() {
		return ["./setup.sh", `XDG_CURRENT_DESKTOP=KDE dbus-run-session -- ./mobile.sh ${size()}`];
	},
} satisfies TerminalApp;
