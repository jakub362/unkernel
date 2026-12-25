// SPDX-License-Identifier: MIT
// Copyright (C) 2026 Pooya Parsa <pooya@pi0.io>
// The launcher's Desktops folder: whole desktops (KDE, GNOME, Xfce and more), each in one window (../session.ts, ../xwl.ts).
// One file per app in this folder (more.ts: those that need nothing but their
// package), listed below in the order it shows them.
import { defineGroup } from "../types.ts";
import kde from "./kde.ts";
import kdeScreen from "./kde-screen.ts";
import plasmaMobile from "./plasma-mobile.ts";
import xfce from "./xfce.ts";
import { budgie, cinnamon, fvwm, gnome, i3, icewm, lxqt, mate, wmaker } from "./sessions.ts";

export default defineGroup({
	id: "desktop", title: "Desktops", desc: "Whole desktops, each in a window",
	icon: { svg: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2"/><rect x="3" y="9" width="14" height="12" rx="2"/><path d="M3 13h14"/></g>' },
	colors: ["#14b8a6", "#134e4a"],
}, [kde, kdeScreen, plasmaMobile, gnome, xfce, cinnamon, mate, lxqt, budgie, icewm, wmaker, fvwm, i3]);
