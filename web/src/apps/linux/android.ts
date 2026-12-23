// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// Android 13 (LineageOS 20, Waydroid's arm64 images) in a container on this
// Linux: the image is a disk of its own (config.ts ANDROID_URL), which
// Android's files are read from as it uses them, and its screen is a
// window on the page through Waydroid's Wayland display driver. The scripts are
// guest/android's; its /data stays on the data disk (/data/android).
import androidSh from "../../../../guest/android/android.sh?raw";
import install from "../../../../guest/android/android-install?raw";
import binderAdd from "../../../../guest/android/binder-add?raw";
import dhcp from "../../../../guest/android/dhcp.py?raw";
import exec from "../../../../guest/android/android-exec?raw";
import pivot from "../../../../guest/android/pivot?raw";
import type { TerminalApp } from "../types.ts";

const README = `Android 13 (LineageOS 20, from the Waydroid project) in a window on the page.

It starts slowly: the first time takes several minutes. What
helps: 4 CPUs or more, 3 GiB of memory (Settings, or ?cpus=4&mem=3072).

  ./run.sh                              start it
  GPU=0 ./start.sh                      draw without the graphics card
  sudo ./android-exec CMD               run a command in it, as root
  sudo ./android-install FILE...        install an app: .apk, .xapk or .apks, or
                                        all the .apk parts of one app

Drop an .apk, .xapk or .apks file on the page (beside Android's window) and it is
installed by itself. A split app's separate .apk parts need android-install.

Only 64-bit ARM apps run. There is no Google Play. The page's graphics card draws,
with OpenGL ES 3.0. Ctrl-C stops it.
`;

const START_SH = `#!/bin/bash
# The page's Wayland socket and a size for the screen, then Android, as root.
set -e
[ -n "$WAYLAND_DISPLAY" ] || { echo "no Wayland session: Android shows in a window of the unkernel page"; exit 1; }
mem=$(awk '/^MemTotal/ { print int($2 / 1024) }' /proc/meminfo)
[ "$mem" -ge 1700 ] || { echo "Android needs 2 GiB of memory or more, this machine has $mem MiB (Settings, Memory)"; exit 1; }
case $WAYLAND_DISPLAY in /*) wl=$WAYLAND_DISPLAY ;; *) wl=$XDG_RUNTIME_DIR/$WAYLAND_DISPLAY ;; esac
echo "Starting Android: a few minutes, longer the first time"
( until sudo ./android-exec "getprop sys.boot_completed" 2>/dev/null | grep -q 1; do sleep 5; done
  sudo ./android-exec "setprop waydroid.active_apps Waydroid; settings put global package_verifier_enable 0; wm dismiss-keyguard; settings put system screen_off_timeout 2147483647; svc power stayon true" >/dev/null 2>&1
  echo "Android is ready. Drop an .apk, .xapk or .apks on the page to install it"
  # Files dropped on the page land in ~/Downloads: install each once, when its size has settled.
  shopt -s nullglob nocaseglob
  declare -A size
  touch .installed
  while sleep 3; do
	for f in ~/Downloads/*.apk ~/Downloads/*.xapk ~/Downloads/*.apks; do
		k="$f $(stat -c '%s %Y' "$f")"
		grep -qxF -- "$k" .installed && continue
		[ "\${size[$f]:-}" = "$k" ] || { size[$f]=$k; continue; }
		echo "$k" >> .installed
		sudo ./android-install "$f" || echo "$f could not be installed"
	done
  done ) &
watch=$!
trap 'kill $watch 2>/dev/null' EXIT
sudo GPU="\${GPU:-1}" WL="$wl" W="\${W:-1024}" H="\${H:-600}" ./android.sh
`;

export default {
	id: "android",
	title: "Android",
	desc: "Android 13 in a window: LineageOS, from the Waydroid project, on this Linux",
	// A robot's head (crafted).
	icon: { svg: '<path d="M4 16a8 8 0 0 1 16 0Z"/><path fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round" d="m7 8-2-3M17 8l2-3"/><circle cx="9" cy="12.500" r="1" fill="#14532d"/><circle cx="15" cy="12.500" r="1" fill="#14532d"/>' },
	colors: ["#4ade80", "#14532d"],
	slow: 6,
	needs: { wayland: true, net: true, cpus: 2 },
	packages: { debian: ["nftables", "iproute2", "procps", "python3-minimal"] },
	files: {
		README,
		"start.sh": { content: START_SH, mode: 0o755 },
		"android.sh": { content: androidSh, mode: 0o755 },
		"android-exec": { content: exec, mode: 0o755 },
		"android-install": { content: install, mode: 0o755 },
		"binder-add": { content: binderAdd, mode: 0o755 },
		"dhcp.py": { content: dhcp, mode: 0o755 },
		pivot: { content: pivot, mode: 0o755 },
	},
	commands: ["cat README", "./start.sh"],
} satisfies TerminalApp;
