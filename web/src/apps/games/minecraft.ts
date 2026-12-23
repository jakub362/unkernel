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
//
// The emulated CPU, not the GPU, limits the frame rate. So 1.16.5 starts with
// the Fabric loader and five mods that only make the game faster (FAST):
// Sodium 0.2, whose chunk renderer still has an OpenGL 2 path, Lithium,
// Phosphor, FerriteCore and LazyDFU (the data fixer's code is compiled when a
// world needs it, not at every start). The page fetches them, unmodified,
// from Fabric's and Modrinth's servers, which allow it (CORS). fast.py writes
// the version (kw-fast, which inherits from 1.16.5) and, once, video settings
// for a slow CPU into options.txt and Sodium's options. A sixth mod is this
// page's own, kwfast (minecraft-mod/): at a low frame rate the game spends
// most of a frame on catching up with its clock. MC_FAST=0 starts the plain game.
import kwfast from "./minecraft-kwfast.ts";
import type { FileSpec } from "../../download.ts";
import type { TerminalApp } from "../types.ts";
import { X_KMS_PACKAGES, X_KMS_SH } from "../xkms.ts";

/** Where the page puts FAST, in the app's directory. */
const FAST_DIR = "fast";
const maven = (path: string, sha256: string, size: number) => ({ url: `https://maven.fabricmc.net/${path}`, sha256, size, cors: true });
const mod = (path: string, sha256: string, size: number) => ({ url: `https://cdn.modrinth.com/data/${path}`, sha256, size, cors: true });
/** Fabric loader 0.16.14 for 1.16.5 with its libraries, and the mods. */
const FAST: (FileSpec & { size: number })[] = [
	maven("org/ow2/asm/asm/9.8/asm-9.8.jar", "876eab6a83daecad5ca67eb9fcabb063c97b5aeb8cf1fca7a989ecde17522051", 126113),
	maven("org/ow2/asm/asm-analysis/9.8/asm-analysis-9.8.jar", "e640732fbcd3c6271925a504f125e38384688f4dfbbf92c8622dfcee0d09edb9", 35151),
	maven("org/ow2/asm/asm-commons/9.8/asm-commons-9.8.jar", "3301a1c1cb4c59fcc5292648dac1d7c5aed4c0f067dfbe88873b8cdfe77404f4", 73498),
	maven("org/ow2/asm/asm-tree/9.8/asm-tree-9.8.jar", "14b7880cb7c85eed101e2710432fc3ffb83275532a6a894dc4c4095d49ad59f1", 51934),
	maven("org/ow2/asm/asm-util/9.8/asm-util-9.8.jar", "8ba0460ecb28fd0e2980e5f3ef3433a513a457bc077f81a53bdc75b587a08d15", 94559),
	maven("net/fabricmc/sponge-mixin/0.15.5+mixin.0.8.7/sponge-mixin-0.15.5+mixin.0.8.7.jar", "01dd2b778ed5283bce6b6b07d9690d86d956b17a7103efafad47073db1599584", 1499194),
	maven("net/fabricmc/intermediary/1.16.5/intermediary-1.16.5.jar", "81ce6ae1ac18393416227a0afb805b1923b88a3aed308966ccc3f1badf61d4e2", 406376),
	maven("net/fabricmc/fabric-loader/0.16.14/fabric-loader-0.16.14.jar", "9ed7b7f4197153ad97d71b4b9cd9148989e8f0c600934b035ce45f3ef003efc0", 1416842),
	mod("AANobbMI/versions/mc1.16.5-0.2.0/sodium-fabric-mc1.16.5-0.2.0%2Bbuild.4.jar", "1e2060d4cf8e3d91db05af79b7f2939f1d5bd1b9cbacb27730aa9e23b346832d", 507710),
	mod("gvQqBUqZ/versions/mc1.16.5-0.6.6/lithium-fabric-mc1.16.5-0.6.6.jar", "9067b45509fc3023d76bff85ad030ef01d30e5a9fbfe7815ff666ad31bba4d28", 349400),
	mod("hEOCdOgW/versions/mc1.16.2-0.8.0/phosphor-fabric-mc1.16.2-0.8.0.jar", "6a985f614c303ce4d67b773844ffcca0ea54feecdb7ee3e5b44e3a09e0609936", 93350),
	mod("uXXizFIs/versions/3UkWIj4a/ferritecore-2.1.1-fabric.jar", "c45df16fe61b73c5a0e2188e5d8047620ae9a66d6972c4033e0d6f820ffbef78", 109960),
	mod("hvFnDODi/versions/0.1.2/lazydfu-0.1.2.jar", "e78eb1492e20bcd8c998d4142dd437c2517393c5d02f582204ad8a38341e75e8", 15517),
];
/** The libraries' Maven names, as the loader's version profile has them. */
const FAST_LIBS = [
	"org.ow2.asm:asm:9.8", "org.ow2.asm:asm-analysis:9.8", "org.ow2.asm:asm-commons:9.8", "org.ow2.asm:asm-tree:9.8", "org.ow2.asm:asm-util:9.8",
	"net.fabricmc:sponge-mixin:0.15.5+mixin.0.8.7", "net.fabricmc:intermediary:1.16.5", "net.fabricmc:fabric-loader:0.16.14",
];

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
  ./fps.sh                           (in another tab) the frame rate, and what is slow
  MC_FAST=0 ./x.sh ./mc.sh           without the mods that make it faster
  MC_C2=1 ./x.sh ./mc.sh             with Java's slow, optimizing compiler (long sessions)
  MC_MEM=1536M ./x.sh ./mc.sh        the Java heap (default 1G; the page has 2 GiB)

The CPU is emulated, so the game is slow. What helps: 4 or more CPUs (Options), a
Superflat world, Peaceful, a small render distance. Version 1.16.5 comes with
Fabric, Sodium, Lithium, Phosphor, FerriteCore, LazyDFU and this page's own kwfast
for that; your own
Fabric mods for 1.16.5 go into ~/.minecraft/kw-mods.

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
# With the mods, unless another version, or the plain game, was asked for.
game=\${MC_VERSION:-1.16.5} opts=
if [ "$game" = 1.16.5 ] && [ "\${MC_FAST:-1}" != 0 ]; then
	rm -f "$HOME/.minecraft/kwfast.log"
	./fast.py && game=kw-fast opts="-Dfabric.addMods=$HOME/.minecraft/kw-mods -Dkwfast.log=$HOME/.minecraft/kwfast.log" || echo "Starting without the faster renderer"
fi
# Fewer threads of the JVM's own compete with the game: a simple collector
# (G1's concurrent threads and barriers cost more here), no bytecode
# verification of files whose checksums were checked, and only the quick
# compiler: C2 took more CPU time than the game itself until a world was
# loaded, and each method it replaces is compiled once more by kwemu.
# MC_C2=1 has it back.
jit=-XX:TieredStopAtLevel=1
[ "\${MC_C2:-0}" = 0 ] || jit=
gc=-XX:+UseSerialGC
set -- --jvm "$JAVA" --jvm-args="-Xmx\${MC_MEM:-1G} -Xms512M -Xmn384M $gc $jit -XX:-UsePerfData -XX:+UnlockDiagnosticVMOptions -XX:-BytecodeVerificationRemote $opts \${MC_JVM:-}" --lwjgl 3.3.1 \\
	\${KW_X_SIZE:+--resolution "$KW_X_SIZE"} "$@"
case " $* " in *" -l "*|*" --login "*) ;; *) set -- "$@" -u "\${MC_USER:-Player}" ;; esac
# Everything it still needs first (--dry), again when a download failed: what is there is kept.
for i in 1 2 3 4 5 6; do
	"$PMC" start --dry "$@" "$game" && break
	[ $i -lt 6 ] || { echo "Minecraft could not be downloaded: check the internet, then ./run.sh goes on from here"; exit 1; }
	echo "Some downloads failed: trying those again ($i of 5)"
	sleep 2
done
# The game asks X something in each frame and waits: X first, whatever else
# runs. The world's own thread (the server in the game), its helpers and the
# compiler after the thread that draws.
sudo -n renice -n -15 -p $(pidof Xorg) >/dev/null 2>&1 || true
( while sleep 5; do
	for t in /proc/$(pidof -s java)/task/*; do
		case $(cat "$t/comm" 2>/dev/null) in "Server thread"|Worker-Main*|"Chunk Render"*|C[12]*|"Sound engine") renice -n 5 -p "\${t##*/}" >/dev/null 2>&1 ;; esac
	done
done ) &
nicer=$!
trap 'kill $nicer 2>/dev/null' EXIT
"$PMC" start "$@" "$game"
`;

const FPS_SH = `#!/bin/sh
# What the running game does: its frame rate of the last minutes, and who uses the CPU.
echo "CPUs: $(nproc), memory: $(awk '/^MemTotal/ { print int($2 / 1024) }' /proc/meminfo) MiB"
DISPLAY=:0 glxinfo -B 2>/dev/null | grep "OpenGL renderer"
tail -n 12 "$HOME/.minecraft/kwfast.log" 2>/dev/null || echo "no frame rates yet"
top -H -b -n 2 -d 5 -p "$(pidof -s java),$(pidof -s Xorg)" | awk '/^top/ { n++ } n == 2' | sed -n '/PID/,$p' | head -n 12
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

const FAST_PY = `#!/usr/bin/python3
# fast.py: the version kw-fast (1.16.5 with Fabric), its libraries and mods from fast/, and video settings for a slow CPU.
import base64, json, os, shutil, sys
top = os.path.expanduser("~/.minecraft")
libs = ${JSON.stringify(FAST_LIBS)}
def path(name):
    group, art, ver = name.split(":")
    return f"{group.replace('.', '/')}/{art}/{ver}/{art}-{ver}.jar"
def put(src, dst):
    if os.path.exists(dst) and os.path.getsize(dst) == os.path.getsize(src):
        return
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copyfile(src, dst)
try:
    files = {f.replace("%2B", "+"): f"${FAST_DIR}/{f}" for f in os.listdir("${FAST_DIR}")}
    names = [os.path.basename(path(l)) for l in libs]
    for l, n in zip(libs, names):
        put(files[n], f"{top}/libraries/{path(l)}")
    mods = [f for f in files if f not in names]
    if len(mods) < 5:
        raise KeyError("a mod")
    for f in mods:
        put(files[f], f"{top}/kw-mods/{f}")
    with open(f"{top}/kw-mods/kwfast.jar", "wb") as f:
        f.write(base64.b64decode(open("kwfast.b64").read()))
except (KeyError, OSError) as e:
    sys.exit(f"The faster renderer is not here: {e}")
os.makedirs(f"{top}/versions/kw-fast", exist_ok=True)
json.dump({
    "id": "kw-fast", "inheritsFrom": "1.16.5", "type": "release",
    "mainClass": "net.fabricmc.loader.impl.launch.knot.KnotClient",
    "arguments": {"game": [], "jvm": ["-DFabricMcEmu= net.minecraft.client.main.Main "]},
    "libraries": [{"name": l, "url": "https://maven.fabricmc.net/"} for l in libs],
}, open(f"{top}/versions/kw-fast/kw-fast.json", "w"))
# Once: later changes in the game's own settings stay. 2586 is 1.16.5's data version.
mark = f"{top}/kw-video-1"
if not os.path.exists(mark):
    want = dict(version="2586", renderDistance="3", graphicsMode="0", ao="0", renderClouds="false", particles="2",
                entityShadows="false", mipmapLevels="0", biomeBlendRadius="0", entityDistanceScaling="0.5", enableVsync="false", maxFps="60")
    try:
        have = dict(l.split(":", 1) for l in open(f"{top}/options.txt").read().splitlines() if ":" in l)
    except OSError:
        have = {}
    if have:
        del want["version"]
    have.update(want)
    open(f"{top}/options.txt", "w").write("".join(f"{k}:{v}\\n" for k, v in have.items()))
    open(mark, "w").close()
mark = f"{top}/kw-video-2"
if not os.path.exists(mark):
    os.makedirs(f"{top}/config", exist_ok=True)
    json.dump({"quality": {"cloud_quality": "FAST", "weather_quality": "FAST", "enable_vignette": False, "enable_clouds": False, "smooth_lighting": "OFF"}},
              open(f"{top}/config/sodium-options.json", "w"))
    open(mark, "w").close()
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
	bundle: { path: FAST_DIR, files: async () => FAST, unless: `test -e ${FAST_DIR}/lazydfu-0.1.2.jar -a -e ${FAST_DIR}/${FAST_LIBS.at(-1)!.split(":")[1]}-0.16.14.jar` },
	files: {
		README,
		"kwfast.b64": kwfast,
		"fps.sh": { content: FPS_SH, mode: 0o755 },
		"fast.py": { content: FAST_PY, mode: 0o755 },
		"x.sh": { content: X_KMS_SH, mode: 0o755 },
		"assets.py": { content: ASSETS_PY, mode: 0o755 },
		"mc.sh": { content: MC_SH, mode: 0o755 },
	},
	commands: [
		"cat README",
		"./x.sh ./mc.sh",
	],
} satisfies TerminalApp;
