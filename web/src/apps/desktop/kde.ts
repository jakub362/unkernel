// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// KDE Plasma: the Plasma 6.3 desktop (KWin, the panel, Dolphin, Konsole, System
// Settings) on an X screen in a window on the page's Wayland desktop
// (Xwayland rootful, xwl.ts; Debian), in a session bus of its own, like
// xfce.ts. Big: some 770 packages, 361 MB to download and 1.4 GB installed
// (2026-12-22). Then it is light: 320
// MiB of memory with the desktop up, about a minute to start on two CPUs
// (Node, Xvfb for the screen, the same day). The first start gets presets where there are no
// settings yet (setup.sh): KWin's compositor off and Qt Quick in software (X
// has no GPU GL here), no splash screen, file indexing or screen lock.
// panel.sh then changes the default panel once: it does not float (that
// leaves a black strip without a compositor) and starts only what is
// installed. There is no systemd, so plasma_session starts the parts itself.
import { SESSION_SH, sessionDisplay } from "../session.ts";
import type { TerminalApp } from "../types.ts";
import { XWL_PREP, XWL_ROOTFUL_PACKAGES, XWL_SH } from "../xwl.ts";

export const SETUP_SH = `#!/bin/sh
# Presets for Plasma's first start, each only where there is no such
# setting yet (Plasma keeps what you change there).
d=$HOME/.config
mkdir -p "$d"
preset() { [ -f "$d/$1" ] || printf "$2" > "$d/$1"; }
preset startkderc '[General]\\nsystemdBoot=false\\n'
preset ksplashrc '[KSplash]\\nEngine=none\\nTheme=None\\n'
preset kwinrc '[Compositing]\\nEnabled=false\\n'
preset baloofilerc '[Basic Settings]\\nIndexing-Enabled=false\\n'
mkdir -p "$d/autostart"
# Discover's update check at every start (PackageKit reads all package lists).
preset autostart/org.kde.discover.notifier.desktop '[Desktop Entry]\\nType=Application\\nName=Discover\\nHidden=true\\n'
# GNOME's file index, where its applications brought it.
preset autostart/localsearch-3.desktop '[Desktop Entry]\\nType=Application\\nName=LocalSearch\\nHidden=true\\n'
# The browser's machine saves the power: no dimmed or dark screen, no sleep.
for p in AC Battery LowBattery; do
	printf '[%s][Display]\\nDimDisplayWhenIdle=false\\nTurnOffDisplayWhenIdle=false\\n\\n[%s][SuspendAndShutdown]\\nAutoSuspendAction=0\\n\\n' $p $p
done > "$d/kw-power"
[ -f "$d/powerdevilrc" ] && rm "$d/kw-power" || mv "$d/kw-power" "$d/powerdevilrc"
preset kscreenlockerrc '[Daemon]\\nAutolock=false\\nLockOnResume=false\\n'
`;

export const PANEL_SH = `#!/bin/sh
# Once, when Plasma's shell is up: the panel does not float and its task
# manager starts with System Settings, Dolphin and Konsole.
done=$HOME/.config/kw-plasma-panel
[ -e "$done" ] && exit
launchers=
for a in systemsettings org.kde.discover org.kde.dolphin org.kde.konsole firefox-esr; do
	[ ! -e /usr/share/applications/$a.desktop ] || launchers="$launchers\${launchers:+, }\\"applications:$a.desktop\\""
done
js='panels().forEach(function (p) {
	p.floating = false;
	p.widgets("org.kde.plasma.icontasks").forEach(function (w) {
		w.currentConfigGroup = ["General"];
		w.writeConfig("launchers", [LAUNCHERS]);
		w.reloadConfig();
	});
});
if (!panels().length) throw "no panel yet";'
js=$(printf '%s' "$js" | sed "s|LAUNCHERS|$launchers|")
for i in $(seq 60); do
	sleep 5
	dbus-send --session --print-reply --dest=org.kde.plasmashell /PlasmaShell \\
		org.kde.PlasmaShell.evaluateScript "string:$js" >/dev/null 2>&1 && { : > "$done"; exit; }
done
`;

export const KDE_SH = `#!/bin/sh
# The session, inside dbus-run-session (Xwayland is up).
export XDG_CURRENT_DESKTOP=KDE XDG_SESSION_TYPE=x11 SHELL=\${SHELL:-/bin/bash}
export QT_QUICK_BACKEND=software LIBGL_ALWAYS_SOFTWARE=1 KWIN_COMPOSE=N
# Breeze, not Debian's own look: desktop-base (GNOME needs it) adds its
# directory of defaults where this is not set.
export XDG_CONFIG_DIRS=\${XDG_CONFIG_DIRS:-/etc/xdg}
cd "$(dirname "$0")"
./panel.sh &
cd
exec startplasma-x11
`;

export default {
	id: "kde",
	title: "KDE Plasma",
	desc: "The KDE Plasma 6 desktop in a window on the page, through Xwayland (361 MB to download, 1.4 GB on the disk)",
	// A screen with a floating panel (crafted).
	icon: { svg: '<path fill-rule="evenodd" d="M3 3h18a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm1 2v11h16V5Z"/><rect x="6" y="12.5" width="12" height="2" rx="1"/><circle cx="12" cy="8.5" r="2"/><path d="M9 19.5h6V21H9Z"/>' },
	colors: ["#38bdf8", "#4c1d95"],
	needs: { net: true, wayland: true },
	session: true,
	packages: {
		debian: [...XWL_ROOTFUL_PACKAGES, "plasma-desktop", "plasma-workspace", "kwin-x11", "systemsettings", "konsole", "dolphin",
			"breeze", "breeze-icon-theme", "dbus-x11", "fonts-dejavu-core"],
	},
	files: {
		"xwl.sh": { content: XWL_SH, mode: 0o755 },
		"session.sh": { content: SESSION_SH, mode: 0o755 },
		"setup.sh": { content: SETUP_SH, mode: 0o755 },
		"panel.sh": { content: PANEL_SH, mode: 0o755 },
		"kde.sh": { content: KDE_SH, mode: 0o755 },
	},
	commands: [XWL_PREP, "./setup.sh", `XWL_ROOTFUL=1 XDG_CURRENT_DESKTOP=KDE KW_READY=plasmashell ${sessionDisplay("kde")}./xwl.sh -g 1280x800 dbus-run-session -- ./session.sh kde ./kde.sh`],
} satisfies TerminalApp;
