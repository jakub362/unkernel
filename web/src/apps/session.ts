// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// Desktop sessions (Xfce, KDE Plasma, Plasma Mobile) that other apps can open
// in: what a session writes about itself in the guest, and what an app's
// shell reads (../session-apps.ts picks the session, launcher.ts start()
// passes the file on). The file is SESSION_ENV(id), a shell script that sets
// the variables a program needs to show its windows there; it is there while
// the session runs.

/**
 * The X display each X session starts on (xwl.ts XWL_DISPLAY): Xwayland's
 * windows all have one app id, and only their title ("Xwayland on :22")
 * tells which session's one is (appwindows.ts waylandApp()). Taken, it is the
 * number plus DISPLAY_STEP, and so on.
 */
const DISPLAYS = ["xfce", "kde", "lxqt", "mate", "cinnamon", "gnome", "budgie", "icewm", "wmaker", "fvwm", "i3"];
const DISPLAY_FIRST = 21, DISPLAY_STEP = 40;

/** The variables for `./xwl.sh`, before it in a session's command. */
export const sessionDisplay = (id: string): string => {
	const i = DISPLAYS.indexOf(id);
	return i < 0 ? "" : `XWL_DISPLAY=${DISPLAY_FIRST + i} XWL_DISPLAY_STEP=${DISPLAY_STEP} `;
};

/** The session an Xwayland window's title names, or undefined. */
export function sessionOfTitle(title: string): string | undefined {
	const n = Number(/ on :(\d+)/.exec(title)?.[1] ?? -1) % DISPLAY_STEP;
	return DISPLAYS[n - DISPLAY_FIRST];
}

/** The file of the session `id`, for a shell (the user's runtime directory is /run/user/UID). */
export const sessionEnv = (id: string) => `/run/user/$(id -u)/kw-session-${id}`;

/**
 * `./session.sh ID CMD [ARGS...]` (an app file, mode 0o755), started inside
 * the session's bus and with its display set: writes the file, runs CMD (the
 * session) and removes the file at its end. KW_READY=NAME: the file comes
 * once a process of that name runs.
 */
export const SESSION_SH = `#!/bin/sh
# Say how to open windows in this session (the page's Settings, Desktop:
# Open apps in), then run it.
f=/run/user/$(id -u)/kw-session-$1
export KW_SESSION=$1
shift
{
	echo "export KW_SESSION='$KW_SESSION' XDG_RUNTIME_DIR='$XDG_RUNTIME_DIR' DBUS_SESSION_BUS_ADDRESS='$DBUS_SESSION_BUS_ADDRESS' XDG_CURRENT_DESKTOP='$XDG_CURRENT_DESKTOP'"
	[ -z "\${LIBGL_ALWAYS_SOFTWARE:-}" ] || echo "export LIBGL_ALWAYS_SOFTWARE=1"
	if [ -n "\${WAYLAND_DISPLAY:-}" ]; then
		echo "export WAYLAND_DISPLAY='$WAYLAND_DISPLAY' KW_SESSION_TYPE=wayland; unset DISPLAY"
	else
		echo "unset WAYLAND_DISPLAY MOZ_ENABLE_WAYLAND"
		echo "export DISPLAY='$DISPLAY' KW_SESSION_TYPE=x11 XDG_SESSION_TYPE=x11 GDK_BACKEND=x11 QT_QPA_PLATFORM=xcb SDL_VIDEODRIVER=x11 ELECTRON_OZONE_PLATFORM_HINT=x11"
	fi
} > "$f.new"
# Only once the desktop is up (its process KW_READY): windows need its window manager.
{
	i=0
	while [ -n "\${KW_READY:-}" ] && [ $i -lt 300 ] && ! pgrep -x "$KW_READY" >/dev/null; do i=$((i + 1)); sleep 1; done
	mv "$f.new" "$f"
} &
trap 'rm -f "$f" "$f.new"' EXIT
trap 'exit 130' INT TERM HUP
"$@"
`;
