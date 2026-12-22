// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// Wine for Windows programs: Hangover (https://github.com/AndreRH/hangover),
// Wine for arm64 with x86 emulators as DLLs (FEX for 64-bit programs, Box64
// for 32-bit ones), so that only the program is emulated and not Wine.
// Its Debian packages come from the project's GitHub release on the first
// start; Debian's own wine package for arm64 runs arm64 programs only.
// Untested on the page (2026-12-22): Wine under it is an emulator in an
// emulator, so expect old and small programs to work, if any.
import type { TerminalApp } from "../types.ts";
import { XWL_DOWNLOAD, XWL_PACKAGES, XWL_PREP, XWL_SH } from "../xwl.ts";

const VERSION = "11.16";

const WINE_SH = `#!/bin/sh
# ./wine.sh [PROGRAM.exe]: Wine's file manager, or that program. The first
# start downloads Hangover (280 MB) and installs it.
set -e
if ! command -v wine >/dev/null; then
	n=hangover_${VERSION}_debian13_trixie_arm64.tar
	echo "Downloading $n (280 MB)"
	mkdir -p debs
	curl -fL --retry 3 -o debs/h.tar "https://github.com/AndreRH/hangover/releases/download/hangover-${VERSION}/$n"
	tar -xf debs/h.tar -C debs --no-same-owner
	sudo apt-get update -q
	sudo apt-get install -y -q --no-install-recommends ./debs/hangover*.deb
	rm -f debs/h.tar debs/hangover*.deb
fi
export WINEDLLOVERRIDES="mscoree=;mshtml=" WINEDEBUG=\${WINEDEBUG:--all}
[ -d "$HOME/.wine" ] || { echo "Making Wine's C: drive (a few minutes)"; wineboot -i; }
[ $# -gt 0 ] && exec wine "$@"
echo "Windows programs: ./xwl.sh ./wine.sh PROGRAM.exe, or open one in this file manager"
exec wine winefile
`;

export default {
	id: "wine",
	title: "Wine (Windows programs)",
	desc: "Run Windows programs with Hangover: Wine for arm64 with x86 emulation (experimental, slow)",
	icon: "🍷",
	colors: ["#be123c", "#4c0519"],
	needs: { net: true, wayland: true },
	packages: { debian: [...XWL_PACKAGES, "curl", "fonts-dejavu-core"] },
	downloads: [XWL_DOWNLOAD],
	files: { "xwl.sh": { content: XWL_SH, mode: 0o755 }, "wine.sh": { content: WINE_SH, mode: 0o755 } },
	commands: [XWL_PREP, "./xwl.sh ./wine.sh"],
} satisfies TerminalApp;
