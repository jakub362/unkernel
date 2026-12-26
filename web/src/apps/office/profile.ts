// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// LibreOffice's profile as its first start leaves it (profile.txt), put in
// place where there is none yet: without it the first start makes it, 34 s
// instead of 21 to the window (2026-12-26). An older or newer LibreOffice
// brings it up to date itself.
import type { AppFiles } from "../types.ts";

const SH = `#!/bin/sh
# LibreOffice's first profile, ready made; an existing one is kept.
[ -e ~/.config/libreoffice ] && exit 0
mkdir -p ~/.config && base64 -d profile.txt | tar -xz -C ~/.config || rm -rf ~/.config/libreoffice
`;

export const profileFiles = async (): Promise<AppFiles> => ({
	"profile.txt": (await import("./profile.txt?raw")).default,
	"profile.sh": { content: SH, mode: 0o755 },
});
/** Before LibreOffice in an app's commands. */
export const PROFILE = "./profile.sh";
