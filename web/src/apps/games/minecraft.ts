// SPDX-License-Identifier: MIT
// Copyright (C) 2026 Pooya Parsa <pooya@pi0.io>
// Minecraft: Mojang's Minecraft: Java Edition through portablemc (a
// command-line launcher, 4.x from PyPI with pipx), on X in the Display window
// (xkms.ts; Debian). Not a Wayland window: the GLFW that LWJGL bundles is
// X11 only, and the page's Xwayland (xwl.ts) has no GPU GL. Version 1.16.5 by default: the
// last that runs on OpenGL 2 (1.17 and later ask for a 3.2 core profile,
// and guest GL offers 2.1, .agents/gl.md). Mojang ships no aarch64
// natives for it, so portablemc swaps in LWJGL 3.3.1 (--lwjgl), which has
// them; Debian's OpenJDK 21 runs it (Mojang's Java runtimes are x86 only).
// The game, its libraries and assets come from Mojang's servers on the
// first start (a few hundred MiB, into ~/.minecraft); OpenJDK and X are
// the packages. Offline by default (a local player name, single player);
// `-l EMAIL` signs in with a Microsoft account that owns the game.
import type { TerminalApp } from "../types.ts";
import { X_KMS_PACKAGES, X_KMS_SH } from "../xkms.ts";

const README = `Minecraft: Java Edition through portablemc, on X in the Display window.
It runs Minecraft 1.16.5: guest GL is OpenGL 2.1 and 1.17 and later need 3.2.
Turn guest GL on first (Options); without it X has no DRM device to start on.

The first start downloads the game from Mojang (a few hundred MiB, ~/.minecraft;
./run.sh goes on where it stopped) and is slow: a JVM on an emulated CPU. Single player works offline; servers need
a signed-in account:

  ./x.sh ./mc.sh                     offline, player name "Player"
  MC_USER=Steve ./x.sh ./mc.sh       another name
  ./x.sh ./mc.sh -l you@example.com  sign in with your Microsoft account
  MC_VERSION=1.14.4 ./x.sh ./mc.sh   another version (1.13 to 1.16.5)
  MC_MEM=1536M ./x.sh ./mc.sh        the Java heap (default 1G; the page has 2 GiB)

Arguments to mc.sh go to "portablemc start". F11 toggles full screen, Esc is
the menu; Ctrl-C in this terminal stops the game and X.
`;

const MC_SH = `#!/bin/sh
# Start Minecraft with portablemc: aarch64 LWJGL natives (--lwjgl), the
# system's Java, X's screen size (KW_X_SIZE, from x.sh).
set -e
# The Java heap alone is 1 GiB: with less memory than that (phones get 512 MiB
# by default) the guest runs out of it while the game loads.
mem=$(awk '/^MemTotal/ { print int($2 / 1024) }' /proc/meminfo)
if [ -z "\${MC_MEM:-}" ] && [ "$mem" -lt 1400 ]; then
	echo "Minecraft needs about 1.5 GiB of memory, this machine has $mem MiB."
	echo "Set the memory to 2048 MiB in Settings (or open the page with ?mem=2048),"
	echo "or try anyway with a smaller Java heap: MC_MEM=512M ./x.sh ./mc.sh"
	exit 1
fi
# The venv's own entry point, not pipx's link in ~/.local/bin: an install cut
# short leaves the venv without either, which a plain pipx install then
# refuses to touch ("already seems to be installed"), hence --force.
PMC="\${PIPX_HOME:-$HOME/.local/share/pipx}/venvs/portablemc/bin/portablemc"
[ -x "$PMC" ] || pipx install --force "portablemc<5"   # 4.x: the CLI this script speaks
# LWJGL first, from its own server: portablemc then has it. It would fetch it
# from Maven Central, which is behind Cloudflare: a Wisp server on a Worker
# (web/cloudflare) cannot connect there. What fails here is left to portablemc.
for m in lwjgl lwjgl-jemalloc lwjgl-openal lwjgl-opengl lwjgl-glfw lwjgl-stb lwjgl-tinyfd; do
	for s in "" -natives-linux-arm64; do
		f=$HOME/.minecraft/libraries/org/lwjgl/$m/3.3.1/$m-3.3.1$s.jar
		[ -s "$f" ] && continue
		mkdir -p "\${f%/*}"
		curl -fsS -m 120 -o "$f.part" "https://build.lwjgl.org/release/3.3.1/bin/$m/$m$s.jar" && mv "$f.part" "$f" || break 2
	done
done
# The assets (some 2600 files, most of the download) over one HTTP/2
# connection: portablemc opens one for each few files, and TLS is slow on an
# emulated CPU. What is missing or cut short after this portablemc fetches.
./assets.py "\${MC_VERSION:-1.16.5}" > assets.txt 2>/dev/null || : > assets.txt
n=$(grep -c ^url assets.txt || true)
if [ "$n" -gt 20 ]; then
	echo "Downloading $n files of the game (a few minutes the first time)"
	curl -Z --parallel-max 48 --http2 -sS --fail --retry 4 --retry-all-errors --create-dirs -K assets.txt || true
fi
JAVA=$(readlink -f "$(command -v java)")
set -- --jvm "$JAVA" --jvm-args="-Xmx\${MC_MEM:-1G} -Xms512M" --lwjgl 3.3.1 \\
	\${KW_X_SIZE:+--resolution "$KW_X_SIZE"} "$@"
case " $* " in *" -l "*|*" --login "*) ;; *) set -- "$@" -u "\${MC_USER:-Player}" ;; esac
# Everything it still needs first (--dry), again when a download failed: what is there is kept.
for i in 1 2 3 4 5 6; do
	"$PMC" start --dry "$@" "\${MC_VERSION:-1.16.5}" && break
	[ $i -lt 6 ] || { echo "Minecraft could not be downloaded: check the internet, then ./run.sh goes on from here"; exit 1; }
	echo "Some downloads failed: trying those again ($i of 5)"
	sleep 2
done
exec "$PMC" start "$@" "\${MC_VERSION:-1.16.5}"
`;

const ASSETS_PY = `#!/usr/bin/python3
# assets.py VERSION: a curl config of the version's asset files that are not here yet, as Mojang's index names them.
import json, os, sys, urllib.request
get = lambda u: json.load(urllib.request.urlopen(u, timeout=60))
top = os.path.expanduser("~/.minecraft/assets/objects")
v = next(x for x in get("https://piston-meta.mojang.com/mc/game/version_manifest_v2.json")["versions"] if x["id"] == sys.argv[1])
seen = set()
for o in get(get(v["url"])["assetIndex"]["url"])["objects"].values():
    h = o["hash"]
    f = f"{top}/{h[:2]}/{h}"
    if h in seen or (os.path.exists(f) and os.path.getsize(f) == o["size"]):
        continue
    seen.add(h)
    print(f'url = "https://resources.download.minecraft.net/{h[:2]}/{h}"\\noutput = "{f}"')
`;

export default {
	id: "minecraft",
	title: "Minecraft",
	desc: "Minecraft: Java Edition 1.16.5 through the portablemc launcher (OpenGL, OpenJDK), on X in the Display window",
	// A block, three faces shaded (crafted).
	icon: { svg: '<path d="M12 2 21 7l-9 5-9-5Z"/><path opacity=".75" d="M3 7l9 5v10l-9-5Z"/><path opacity=".5" d="M21 7v10l-9 5V12Z"/>' },
	colors: ["#65a30d", "#422006"],
	slow: 10,
	needs: { display: true, net: true },
	packages: { debian: ["openjdk-21-jre", "pipx", "curl", ...X_KMS_PACKAGES] },
	files: {
		README,
		"x.sh": { content: X_KMS_SH, mode: 0o755 },
		"assets.py": { content: ASSETS_PY, mode: 0o755 },
		"mc.sh": { content: MC_SH, mode: 0o755 },
	},
	commands: [
		"cat README",
		"./x.sh ./mc.sh",
	],
} satisfies TerminalApp;
