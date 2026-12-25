// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// Android 13 (LineageOS 20, Waydroid's arm64_only images) in a container on this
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
import { wm$ } from "../../wm.ts";
import type { TerminalApp } from "../types.ts";

const README = `Android 13 (LineageOS 20, from the Waydroid project) in a window on the page.

It starts slowly: two minutes or more, the first time a little longer. What
helps: 4 CPUs or more, 3 GiB of memory (Settings, or ?cpus=4&mem=3072).

  ./run.sh                              start it
  GPU=0 ./start.sh                      draw without the graphics card
  sudo ./android-exec CMD               run a command in it, as root
  sudo ./android-install FILE...        install an app: .apk, .xapk, .apks, .apkm, or
                                        all the .apk parts of one app

Drop an .apk, .xapk, .apks or .apkm file on the page (beside Android's window), or pick
it with Send files... (Transfers, in the panel), and it is installed by itself.
Send all the parts of a split app (base.apk, split_config...) at once.
An app from your own phone: an APK exporter there saves its parts as files.

Only 64-bit ARM apps run. Google Play is not there. Two stores are installed at
the first start (swipe up on the home screen): F-Droid, free software and no
account, and Aurora Store, which has Google Play's apps. Without an account:
Android Apps, in the launcher's Android folder, finds and installs many of them.
The page's graphics card draws, with OpenGL ES 3.0. Ctrl-C stops it.
On a phone Android gets the screen as it is held at the start: turn it on its
side first for games that want that.

"Connection reset" in Aurora Store, at Anonymous: its sign-in server is behind
Cloudflare, which this page's network cannot reach, and it turns VPNs away. Use
Android Apps instead, a Google account, or an .apk, .xapk, .apks or .apkm file.
`;

/** The stores, as f-droid.org serves them: F-Droid, and Aurora Store 4.8.4. */
const FDROID = { url: "https://f-droid.org/repo/org.fdroid.fdroid_2000053.apk", sha256: "dac55a0d17b1edf7e7286b48cfbd70c7c52fbb32a00af062c68830a437c47959" };
const AURORA = { url: "https://f-droid.org/repo/com.aurora.store_76.apk", sha256: "fd9c75d90d0f4a7c132b9b4a5a2cf1992a45e03b8d8ff988b7dcfbc0db2c4d11" };

const START_SH = `#!/bin/bash
# The page's Wayland socket and a size for the screen, then Android, as root.
set -e
[ -n "$WAYLAND_DISPLAY" ] || { echo "no Wayland session: Android shows in a window of the unkernel page"; exit 1; }
mem=$(awk '/^MemTotal/ { print int($2 / 1024) }' /proc/meminfo)
[ "$mem" -ge 1700 ] || { echo "Android needs 2 GiB of memory or more, this machine has $mem MiB (Settings, Memory)"; exit 1; }
case $WAYLAND_DISPLAY in /*) wl=$WAYLAND_DISPLAY ;; *) wl=$XDG_RUNTIME_DIR/$WAYLAND_DISPLAY ;; esac
echo "Starting Android: two minutes or more"
# nft, for Android's network: its three packages unpacked here, not installed.
# apt would read all of Debian's package lists first, a minute or more.
nft=$PWD/nft/usr/sbin/nft; nftlib=$PWD/nft/usr/lib/aarch64-linux-gnu
if ! command -v nft >/dev/null && [ ! -x /usr/sbin/nft ] && ! LD_LIBRARY_PATH=$nftlib "$nft" --version >/dev/null 2>&1; then
	rm -rf nft; mkdir nft
	while read -r sum f; do
		curl -fsSL --retry 5 --retry-all-errors -o nft/p.deb "http://deb.debian.org/debian/pool/main/$f" &&
			echo "$sum  nft/p.deb" | sha256sum -c --quiet && dpkg-deb -x nft/p.deb nft || break
	done <<'P'
6cced5fccfbd80a25dfbd4bd17cc16372d08cb76c9d1159532ba0f668aa77c37 n/nftables/nftables_1.1.3-1_arm64.deb
260b0790a8f567ef27d293e15c722d867de113d579c330be17d13354cd61c356 n/nftables/libnftables1_1.1.3-1_arm64.deb
070278465783af9f3c38a9465d3dec8ad51468a87b8c3a52f6451d4e95e08875 libn/libnftnl/libnftnl11_1.2.9-1_arm64.deb
P
	rm -f nft/p.deb
	LD_LIBRARY_PATH=$nftlib "$nft" --version >/dev/null 2>&1 ||
		{ rm -rf nft; sudo apt-get install -y -q nftables </dev/null || { sudo apt-get update -q </dev/null && sudo apt-get install -y -q nftables </dev/null; }; }
fi
[ ! -x "$nft" ] || export NFT="$nft" NFTLIB="$nftlib"
# Low and wide, a phone on its side: apps that want to stand would lie in it
turn=default; [ "\${W:-1024}" -le "\${H:-600}" ] || [ "\${H:-600}" -ge 600 ] || turn=enabled
( until sudo ./android-exec "getprop sys.boot_completed" 2>/dev/null | grep -q 1; do sleep 5; done
  sudo ./android-exec "setprop waydroid.active_apps Waydroid; settings put global package_verifier_enable 0; wm fixed-to-user-rotation $turn; wm dismiss-keyguard; settings put system screen_off_timeout 2147483647; svc power stayon true" >/dev/null 2>&1
  echo "Android is ready. To install an app, drop its .apk or .xapk on the page (on a phone: the arrow at the top right, Send files)"
  # Once each: F-Droid, and Aurora Store, a free client of Google Play's catalogue.
  store() { # store MARK NAME URL SHA256 PACKAGE
	[ ! -e "$1" ] || return 0
	echo "Installing $2"
	curl -fsSL --retry 3 -o "$1.apk" "$3" && echo "$4  $1.apk" | sha256sum -c --quiet &&
		sudo ./android-install "$1.apk" && sudo ./android-exec "appops set $5 REQUEST_INSTALL_PACKAGES allow" && touch "$1" || echo "$2 could not be installed; the next start tries again"
	rm -f "$1.apk"
  }
  store .fdroid "F-Droid (free software, no account needed)" "\${FDROID_URL:-${FDROID.url}}" "${FDROID.sha256}" org.fdroid.fdroid
  store .aurora "Aurora Store (apps from Google Play; README says how to sign in)" "\${AURORA_URL:-${AURORA.url}}" "${AURORA.sha256}" com.aurora.store
  # Files dropped on the page land in ~/Downloads: install each once, when its
  # size has settled. Parts of a split app that came together are one app.
  shopt -s nullglob nocaseglob
  declare -A size
  touch .installed
  while sleep 3; do
	new=() keys=() parts= busy=
	[ -z "$(find ~/Downloads -maxdepth 1 -name '.upload.*' -mmin -1 2>/dev/null)" ] || busy=1 # more is coming
	for f in ~/Downloads/*.apk ~/Downloads/*.xapk ~/Downloads/*.apks ~/Downloads/*.apkm; do
		k="$f $(stat -c '%s %Y' "$f")"
		grep -qxF -- "$k" .installed && continue
		[ "\${size[$f]:-}" = "$k" ] || { size[$f]=$k; busy=1; continue; }
		new+=("$f") keys+=("$k")
		case \${f##*/} in *split*.apk|*config.*.apk) parts=1 ;; esac
	done
	[ -z "$busy" ] && [ \${#new[@]} -gt 0 ] || continue
	printf '%s\\n' "\${keys[@]}" >> .installed
	if [ -n "$parts" ]; then
		sudo ./android-install "\${new[@]}" || echo "These parts could not be installed: send all of one app's, and nothing else, at once"
	else
		for f in "\${new[@]}"; do sudo ./android-install "$f" || echo "$f could not be installed"; done
	fi
  done
  ) 2>&1 | sed -u 's/$/\\r/' & # sudo has the terminal in raw mode
watch=$!
trap 'pkill -P $$ 2>/dev/null; kill $watch 2>/dev/null' EXIT
sudo NFT="\${NFT:-}" NFTLIB="\${NFTLIB:-}" GPU="\${GPU:-1}" WL="$wl" W="\${W:-1024}" H="\${H:-600}" ./android.sh
`;

/**
 * "W=... H=... " for a workspace narrower or lower than start.sh's 1024x600
 * (a phone, as it is held when Android starts: its screen keeps the size), or
 * "". A keyboard on the phone's screen makes the workspace low for a while.
 */
function size(): string {
	const { w, h } = wm$.get().area;
	if (!w || !h || (w >= 1024 && h >= 600)) return "";
	const tall = typeof screen !== "undefined" && screen.height > screen.width;
	const even = (n: number) => Math.floor(n / 2) * 2;
	return `W=${even(Math.min(w, 1024))} H=${even(Math.max(tall ? w * 1.5 : 280, Math.min(h, tall ? 1200 : 600)))} `;
}

export default {
	id: "android",
	title: "Android",
	desc: "Android 13, with its own apps",
	// A robot's head (crafted).
	icon: { svg: '<path d="M4 16a8 8 0 0 1 16 0Z"/><path fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round" d="m7 8-2-3M17 8l2-3"/><circle cx="9" cy="12.500" r="1" fill="#14532d"/><circle cx="15" cy="12.500" r="1" fill="#14532d"/>' },
	colors: ["#4ade80", "#14532d"],
	slow: 6,
	needs: { wayland: true, net: true, cpus: 2 },
	packages: { debian: ["curl", "iproute2", "procps", "python3-minimal"] },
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
	get commands() {
		return ["cat README", `${size()}./start.sh`];
	},
} satisfies TerminalApp;
