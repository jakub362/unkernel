// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// Short forms for apps that need nothing but their Debian packages and a
// command, so that a folder can list many of them in one file
// (retro/index.ts, learn/index.ts, games/more.ts): a line per app instead
// of a file. An app that needs a script, a download or a note of its own
// gets a file as usual.
import { KDE_GAME_PACKAGES } from "./kdegame.ts";
import { SDL_WL, SDL_WL_PACKAGES } from "./sdlwl.ts";
import { SESSION_SH, sessionDisplay } from "./session.ts";
import type { AppFiles, TerminalApp } from "./types.ts";
import { XWL_DOWNLOAD, XWL_PACKAGES, XWL_PREP, XWL_ROOTFUL_PACKAGES, XWL_SH } from "./xwl.ts";

/** id, title, one line about it, an emoji, the command, its packages (default: the id). */
type Quick = [id: string, title: string, desc: string, icon: string, command: string, ...packages: string[]];

/** Tile gradients, taken in turn. */
const COLORS: [string, string][] = [
	["#38bdf8", "#0c4a6e"], ["#fb7185", "#4c0519"], ["#a3e635", "#365314"], ["#c084fc", "#3b0764"], ["#fbbf24", "#78350f"], ["#2dd4bf", "#134e4a"],
	["#818cf8", "#1e1b4b"], ["#f97316", "#7c2d12"], ["#94a3b8", "#1e293b"], ["#4ade80", "#14532d"],
];
export const colorOf = (id: string) => COLORS[[...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % COLORS.length]!;
const base = ([id, title, desc, icon]: Quick) => ({ id, title, desc, icon, colors: colorOf(id) });
const pkgs = ([id, , , , , ...p]: Quick) => (p.length ? p : [id]);

/** A GTK program: Wayland, in a session bus of its own. */
export const gtk = (...q: Quick): TerminalApp => ({
	...base(q), needs: { net: true, wayland: true }, inSession: true,
	packages: { debian: [...pkgs(q), "adwaita-icon-theme", "dbus-daemon", "fonts-dejavu-core"] },
	commands: [`dbus-run-session -- ${q[4]}`],
});

/** A Qt or KDE program: the same. */
export const qt = (...q: Quick): TerminalApp => ({
	...base(q), needs: { net: true, wayland: true }, inSession: true,
	packages: { debian: [...pkgs(q), ...KDE_GAME_PACKAGES] },
	commands: [`dbus-run-session -- ${q[4]}`],
});

/** An SDL program (GL or not): Wayland, on the page, which has the GPU. */
export const sdl = (...q: Quick): TerminalApp => ({
	...base(q), needs: { net: true, wayland: true },
	packages: { debian: [...pkgs(q), ...SDL_WL_PACKAGES] },
	commands: [`${SDL_WL} ${q[4]}`],
});

/** An X11 program, through xwayland-satellite (or in a desktop session's X). */
export const x11 = (...q: Quick): TerminalApp => ({
	...base(q), needs: { net: true, wayland: true }, inSession: true,
	packages: { debian: [...pkgs(q), ...XWL_PACKAGES, "fonts-dejavu-core"] },
	downloads: [XWL_DOWNLOAD],
	files: { "xwl.sh": { content: XWL_SH, mode: 0o755 } },
	commands: [XWL_PREP, `./xwl.sh ${q[4]}`],
});

/** A program that lives in the terminal, in a window of its own. */
export const term = (...q: Quick): TerminalApp => ({
	...base(q), needs: { net: true }, terminal: "window",
	packages: { debian: pkgs(q) },
	commands: [q[4]],
});

/**
 * A desktop on an X screen in a window (Xwayland rootful, xwl.ts), which
 * other apps can open in (session.ts). `ready`: the process whose start says
 * that it is up; `name`: its XDG_CURRENT_DESKTOP; `setup`: a script run
 * before it (presets, each only where there is no such setting yet); `size`:
 * its screen (default 1280x800).
 */
export function xsession(q: Quick, o: { ready: string; name: string; setup?: string; files?: AppFiles; size?: string }): TerminalApp {
	const [id, , , , command] = q;
	return {
		...base(q), needs: { net: true, wayland: true }, session: true,
		packages: { debian: [...XWL_ROOTFUL_PACKAGES, ...pkgs(q), "dbus-daemon", "procps", "fonts-dejavu-core"] },
		files: {
			"xwl.sh": { content: XWL_SH, mode: 0o755 },
			"session.sh": { content: SESSION_SH, mode: 0o755 },
			...(o.setup ? { "setup.sh": { content: `#!/bin/sh\n${o.setup}`, mode: 0o755 } } : {}),
			...o.files,
		},
		commands: [
			XWL_PREP, ...(o.setup ? ["./setup.sh"] : []),
			`XWL_ROOTFUL=1 XDG_CURRENT_DESKTOP=${o.name} KW_READY=${o.ready} LIBGL_ALWAYS_SOFTWARE=1 ${sessionDisplay(id)}./xwl.sh -g ${o.size ?? "1280x800"} dbus-run-session -- ./session.sh ${id} ${command}`,
		],
	};
}
