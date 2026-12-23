// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// More desktops, each on an X screen in a window (quick.ts xsession()), next
// to Xfce (xfce.ts) and KDE Plasma (kde.ts), which have presets of their own.
// All draw in software: X in a window has no GPU here. Compositing window
// managers (Cinnamon, GNOME, Budgie) are the slow ones for that reason.
import { xsession } from "../quick.ts";

/** A line of setup.sh: writes ~/PATH with these lines unless it is there. */
const preset = (path: string, ...lines: string[]) =>
	`mkdir -p "$HOME/${path.slice(0, path.lastIndexOf("/"))}"\n[ -e "$HOME/${path}" ] || printf '%s\\n' ${lines.map((l) => `'${l}'`).join(" ")} > "$HOME/${path}"\n`;

export const lxqt = xsession(["lxqt", "LXQt", "A light Qt desktop, in a window on the page", "🐦", "startlxqt",
	"lxqt-core", "lxqt-config", "openbox", "qterminal", "pcmanfm-qt", "featherpad", "lxqt-themes", "breeze-icon-theme"], {
	ready: "lxqt-panel", name: "LXQt",
	setup: preset(".config/lxqt/session.conf", "[General]", "window_manager=openbox", "leave_confirmation=false"),
});
export const mate = xsession(["mate", "MATE", "The classic GNOME 2 desktop, in a window on the page", "🧉", "mate-session",
	"mate-desktop-environment-core", "mate-terminal", "pluma", "mate-calc", "mate-themes"], { ready: "mate-panel", name: "MATE" });
/** Hidden: it had drawn nothing after four minutes (2026-12-23). */
export const cinnamon = { ...xsession(["cinnamon", "Cinnamon", "Linux Mint's desktop, in a window on the page (slow: it draws with OpenGL)", "🌿", "cinnamon-session-cinnamon2d",
	"cinnamon-core", "gnome-terminal"], { ready: "cinnamon", name: "X-Cinnamon", size: "1024x640" }), hidden: true };
/** Hidden: it had drawn nothing after four minutes (2026-12-23). */
export const budgie = { ...xsession(["budgie", "Budgie", "The Budgie desktop, in a window on the page (slow: it draws with OpenGL)", "🐤", "budgie-desktop",
	"budgie-core", "gnome-terminal"], { ready: "budgie-panel", name: "Budgie:GNOME", size: "1024x640" }), hidden: true };
export const gnome = { ...xsession(["gnome", "GNOME", "GNOME Shell, in a window on the page (very slow: it draws with OpenGL, minutes to start)", "👣", "gnome-shell --x11",
	"gnome-shell", "gnome-terminal", "nautilus", "gnome-text-editor", "gnome-calculator"], { ready: "gnome-shell", name: "GNOME", size: "1024x640" }), slow: 5 };
export const icewm = xsession(["icewm", "IceWM", "A tiny desktop that looks like Windows 95, in a window on the page", "🧊", "icewm-session",
	"icewm", "xterm"], { ready: "icewm", name: "ICEWM" });
export const wmaker = xsession(["wmaker", "Window Maker", "The NeXTSTEP look, in a window on the page", "⬛", "wmaker",
	"wmaker", "xterm"], { ready: "wmaker", name: "WindowMaker" });
export const fvwm = xsession(["fvwm", "FVWM", "The 1990s Unix workstation desktop, in a window on the page", "🖥️", "fvwm3",
	"fvwm3", "xterm"], { ready: "fvwm3", name: "FVWM" });
export const i3 = xsession(["i3", "i3", "The tiling window manager: Alt+Enter opens a terminal", "🪟", "i3",
	"i3-wm", "i3status", "suckless-tools", "xterm"], {
	ready: "i3", name: "i3",
	// Without a config of its own i3 asks before it does anything: Debian's, without that question.
	setup: `mkdir -p ~/.config/i3\n[ -e ~/.config/i3/config ] || grep -v i3-config-wizard /etc/i3/config > ~/.config/i3/config\n`,
});
