// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// Visual Studio Code: Microsoft's own arm64 package (proprietary build), the
// newest one, from its download address over https through Wisp (about
// 110 MB), so it is not on the image's package lists and installs in the
// terminal, once. It is an Electron program: Wayland by its own flag, and
// Mesa's EGL (which the package does not pull in) for the page's GPU. It
// parses some 30 MB of script at each start: about three minutes to a usable
// window at first, and 80 s with SETTINGS and its own code cache (one CPU,
// 2026-12-24), so the settings turn off what is not the editor.
import type { TerminalApp } from "../types.ts";

/** Written once, where there are none yet: the user's own changes stay. */
const SETTINGS = `{
	"chat.disableAIFeatures": true,
	"extensions.autoCheckUpdates": false,
	"extensions.autoUpdate": false,
	"extensions.ignoreRecommendations": true,
	"npm.fetchOnlinePackageInfo": false,
	"security.workspace.trust.enabled": false,
	"telemetry.telemetryLevel": "off",
	"update.mode": "none",
	"workbench.enableExperiments": false,
	"workbench.secondarySideBar.defaultVisibility": "hidden",
	"workbench.startupEditor": "none"
}
`;

const RUN_SH = `#!/bin/bash
# Install VS Code the first time, then open it on ~/code
set -e
if [ ! -x /usr/bin/code ]; then
	echo "Downloading VS Code"
	curl -fL --progress-bar --retry 3 -o /tmp/code.deb "https://code.visualstudio.com/sha/download?build=stable&os=linux-deb-arm64"
	echo "code code/add-microsoft-repo boolean false" | sudo debconf-set-selections
	sudo DEBIAN_FRONTEND=noninteractive apt-get install -y /tmp/code.deb
	rm -f /tmp/code.deb
fi
mkdir -p ~/code ~/.config/Code/User
[ -e ~/.config/Code/User/settings.json ] || cp settings.json ~/.config/Code/User/
echo "Starting: up to three minutes the first time, the window stays empty meanwhile"
exec dbus-run-session -- code --wait --ozone-platform=wayland --password-store=basic --disable-telemetry --disable-crash-reporter ~/code
`;

export default {
	id: "vscode",
	title: "VS Code",
	desc: "Microsoft's code editor (a large download, slow to start)",
	// Angle brackets round a slash.
	icon: { svg: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m8 7-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14"/>' },
	colors: ["#38bdf8", "#1e3a8a"],
	needs: { net: true, wayland: true },
	inSession: true,
	packages: { debian: ["curl", "ca-certificates", "dbus-daemon", "libegl1", "libegl-mesa0", "libasound2t64", "fonts-liberation"] },
	files: { "settings.json": { content: SETTINGS }, "vscode.sh": { content: RUN_SH, mode: 0o755 } },
	waylandIds: ["code", "Code"],
	commands: ["./vscode.sh"],
} satisfies TerminalApp;
