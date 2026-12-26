#!/bin/bash
# SPDX-License-Identifier: MIT
# Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
#
# arduino-ide.sh WORK-DIR OUT.tar.zst: Arduino IDE 2 for Linux on arm64, which
# Arduino does not publish. It is their own x86-64 release (JavaScript, for the
# most part) with its few native parts replaced:
# - Electron: the project's arm64 build of the same version;
# - arduino-cli, the firmware uploader, clangd and clang-format: Arduino's own
#   arm64 builds of the same versions; the language server: its newest one;
# - ripgrep: Microsoft's arm64 build; the file watcher: its npm arm64 package;
# - four Node modules (terminal, keyring, keyboard layout, drives): compiled
#   here from their npm sources, as the IDE's yarn.lock names them.
# Left out: Chromium's licence page and all locales and
# language packs but en-US and pl, the debugger plug-in. The IDE is AGPL-3.0; its
# source: https://github.com/arduino/arduino-ide/tree/$V.
# Needs: aarch64-linux-gnu-g++, node with npm, python3, unzip, zstd, and the
# headers of libX11, libxkbfile, libsecret and glib (no architecture in them).
set -euo pipefail
V=2.3.11 ELECTRON=30.1.2 CLI=1.6.0 FWU=2.4.1 LS=0.7.7 CLANG=14.0.0 RG=v13.0.0-10
HERE=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$1"
W=$(realpath "$1") OUT=$(realpath -m "$2") A=https://downloads.arduino.cc
get() { [ -s "$W/$1" ] || { curl -fsSL --retry 3 -o "$W/$1.part" "$2"; mv "$W/$1.part" "$W/$1"; }; }
get ide.zip $A/arduino-ide/arduino-ide_${V}_Linux_64bit.zip
get electron.zip https://github.com/electron/electron/releases/download/v$ELECTRON/electron-v$ELECTRON-linux-arm64.zip
get headers.tgz https://www.electronjs.org/headers/v$ELECTRON/node-v$ELECTRON-headers.tar.gz
get cli.tgz $A/arduino-cli/arduino-cli_${CLI}_Linux_ARM64.tar.gz
get fwu.tgz $A/arduino-fwuploader/arduino-fwuploader_${FWU}_Linux_ARM64.tar.gz
get ls.tgz $A/arduino-language-server/arduino-language-server_${LS}_Linux_ARM64.tar.gz
get clangd.tbz $A/tools/clangd_${CLANG}_Linux_ARM64.tar.bz2
get clang-format.tbz $A/tools/clang-format_${CLANG}_Linux_ARM64.tar.bz2
get rg.tgz https://github.com/microsoft/ripgrep-prebuilt/releases/download/$RG/ripgrep-$RG-aarch64-unknown-linux-musl.tar.gz

X=$W/x64 T=$W/arduino-ide
[ -d "$X" ] || { mkdir "$X"; unzip -q "$W/ide.zip" -d "$X"; }
[ -d "$T" ] || { mkdir "$T"; unzip -q "$W/electron.zip" -d "$T" -x 'resources/*' 'locales/*' LICENSES.chromium.html; unzip -q "$W/electron.zip" locales/en-US.pak locales/pl.pak -d "$T"; mv "$T/electron" "$T/arduino-ide"; }
mkdir -p "$T/resources"
rm -rf "$T/resources/app"
cp -r "$X"/*/resources/app "$X"/*/resources/app-update.yml "$T/resources/"
APP=$T/resources/app RES=$APP/lib/backend/resources NAT=$APP/lib/backend/native
B=$W/bin
mkdir -p "$B"
for t in cli fwu ls rg; do tar -xzf "$W/$t.tgz" -C "$B"; done
for t in clangd clang-format; do tar -xjf "$W/$t.tbz" -C "$B"; done
for t in arduino-cli arduino-fwuploader arduino-language-server clangd clang-format rg; do
	f=$(find "$B" -type f -name "$t" | head -1)
	case $t in rg) install -m 755 "$f" "$NAT/rg";; *) install -m 755 "$f" "$RES/$t";; esac
done

# The Node modules. Their libraries are only named for the linker (the guest has them): empty ones do.
H=$W/headers L=$W/stubs
mkdir -p "$H" "$L" "$W/npm"
tar -xzf "$W/headers.tgz" -C "$H" --strip-components=1
stub() { aarch64-linux-gnu-gcc -shared -nostdlib -Wl,-soname,"$2" -o "$L/$1" -x c /dev/null; }
stub libsecret-1.so libsecret-1.so.0; stub libglib-2.0.so libglib-2.0.so.0; stub libgobject-2.0.so libgobject-2.0.so.0; stub libgio-2.0.so libgio-2.0.so.0
stub libX11.so libX11.so.6; stub libxkbfile.so libxkbfile.so.1
cd "$W/npm"
[ -d node_modules/node-pty ] || npm install --ignore-scripts --no-audit --no-fund --force node-pty@0.11.0-beta24 keytar@7.2.0 native-keymap@2.5.0 drivelist@9.2.4 @parcel/watcher-linux-arm64-glibc@2.5.1 node-gyp@10
export CC=aarch64-linux-gnu-gcc CXX=aarch64-linux-gnu-g++ AR=aarch64-linux-gnu-ar LINK=aarch64-linux-gnu-g++ LDFLAGS="-L$L -Wl,--no-as-needed"
build() { # package, module file, C++ standard (V8's headers need 17, the old node-addon-api breaks at 20)
	(cd "node_modules/$1" && CXXFLAGS="-w -std=c++$3" node ../node-gyp/bin/node-gyp.js rebuild --target=$ELECTRON --arch=arm64 --nodedir="$H" >"$W/$1.log" 2>&1) || { tail -30 "$W/$1.log"; exit 1; }
	install -m 755 "node_modules/$1/build/Release/$2" "$NAT/$2"
	aarch64-linux-gnu-strip "$NAT/$2"
}
build node-pty pty.node 17
build keytar keytar.node 17
build native-keymap keymapping.node 17
build drivelist drivelist.node 17
install -m 755 node_modules/@parcel/watcher-linux-arm64-glibc/watcher.node "$NAT/watcher.node"
[ ! -f node_modules/node-pty/build/Release/spawn-helper ] || install -m 755 node_modules/node-pty/build/Release/spawn-helper "$APP/lib/build/Release/spawn-helper"
# The scripts: started side by side, kept compiled, no splash (arduino-ide/patch.mjs).
node "$HERE/arduino-ide/patch.mjs" "$APP"
find "$APP" -name '*.map' -delete
# Their compiled form (cache.js), which only this build of V8 can make: install the IDE from an
# archive without it, start it in the guest with KW_SAVE_CACHE=1 KW_SAVE_AFTER=330, and after nine
# minutes put resources/app/lib/backend/*.jsc and ~/.config/arduino-ide/"Code Cache"/js (as
# page-cache) in WORK-DIR/compiled. A changed script is compiled anew, so only slower, until then.
if [ -d "$W/compiled" ]; then
	cp "$W"/compiled/*.jsc "$APP/lib/backend/"
	rm -rf "$T/page-cache"
	cp -r "$W/compiled/page-cache" "$T/"
	chmod -R u+rwX,go+rX "$T/page-cache"
fi

# Nothing of the other machine may be left.
python3 -I - "$T" <<'P'
import os, sys
bad = []
for d, _, fs in os.walk(sys.argv[1]):
    for f in fs:
        p = os.path.join(d, f)
        if not os.path.islink(p):
            with open(p, "rb") as h:
                b = h.read(20)
            if b[:4] == b"\x7fELF" and b[18] != 183:
                bad.append(p)
print("not arm64:", *bad or ["none"], sep="\n  ")
sys.exit(1 if [p for p in bad if "/plugins/" not in p] else 0)
P
tar -C "$W" --owner=0 --group=0 -cf - arduino-ide | zstd -q -f --long=27 -19 -T0 -o "$OUT"
ls -l "$OUT"; du -sh "$T"

# Pieces a Cloudflare asset may be (25 MiB), for web/cloudflare/pack.mjs (KW_FILES), and their
# list for the page (web/src/apps/maker/arduino2-files.ts).
P=$(dirname "$OUT")/files/arduino-ide-$V
rm -rf "$P"
mkdir -p "$P"
split -b 20971520 -d -a 2 "$OUT" "$P/part."
{
	echo "// SPDX-License-Identifier: MIT"
	echo "// Made by guest/tools/arduino-ide.sh: the pieces of Arduino IDE $V for arm64, with their SHA-256."
	echo "export const DIR = \"arduino-ide-$V\";"
	echo "export const PARTS: readonly string[] = ["
	(cd "$P" && sha256sum part.* | awk '{ print "\t\"" $1 "\"," }')
	echo "];"
} > "$(dirname "$OUT")/arduino2-files.ts"
