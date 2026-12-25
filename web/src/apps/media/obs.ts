// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// OBS Studio. It wants desktop OpenGL 3.3, which the page's WebGL does not
// give the guest, so Mesa draws in software (llvmpipe), and its first
// settings are small to suit: 640x360 at 10 frames a second, x264's
// ultrafast. Sources: the camera (V4L2), pictures, videos, text; not
// the page's whole screen (no PipeWire screen cast here). It can stay behind
// after its window has closed, and would then ask at the next start.
import type { TerminalApp } from "../types.ts";

const OBS_SH = `#!/bin/bash
c=~/.config/obs-studio
if [ ! -e $c/global.ini ]; then
	mkdir -p $c/basic/profiles/Untitled ~/Videos
	cat > $c/global.ini <<-I
		[General]
		FirstRun=true
		EnableAutoUpdates=false

		[Basic]
		Profile=Untitled
		ProfileDir=Untitled
		SceneCollection=Untitled
		SceneCollectionFile=Untitled
	I
	cat > $c/basic/profiles/Untitled/basic.ini <<-I
		[General]
		Name=Untitled

		[Video]
		BaseCX=640
		BaseCY=360
		OutputCX=640
		OutputCY=360
		FPSType=1
		FPSInt=10

		[Output]
		Mode=Simple

		[SimpleOutput]
		FilePath=$HOME/Videos
		RecFormat2=mkv
		RecQuality=Small
		RecEncoder=x264_lowcpu
		Preset=ultrafast
		VBitrate=1000
	I
fi
pkill -9 -x obs && sleep 1
exec env LIBGL_ALWAYS_SOFTWARE=1 dbus-run-session -- obs
`;

export default {
	id: "obs",
	title: "OBS Studio",
	desc: "Record the screen and stream; recordings go to Videos",
	// A lens with three blades.
	icon: { svg: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="12" height="12" rx="2"/><path d="m15 10.500 6-3.500v10l-6-3.500"/><circle cx="9" cy="12" r="2"/></g>' },
	colors: ["#94a3b8", "#1e293b"],
	needs: { net: true, wayland: true },
	inSession: true,
	packages: { debian: ["obs-studio", "qt6-wayland", "libgl1-mesa-dri", "dbus-daemon", "procps"] },
	files: { "obs.sh": { content: OBS_SH, mode: 0o755 } },
	waylandIds: ["com.obsproject.Studio"],
	commands: ["./obs.sh"],
} satisfies TerminalApp;
