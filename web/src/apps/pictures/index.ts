// SPDX-License-Identifier: MIT
// Copyright (C) 2026 Pooya Parsa <pooya@pi0.io>
// The launcher's Pictures folder: drawing, photo editors and picture viewers.
// One file per app in this folder (more.ts: those that need nothing but their
// package), listed below in the order it shows them.
import { defineGroup } from "../types.ts";
import gimp from "./gimp.ts";
import inkscape from "./inkscape.ts";
import more from "./more.ts";
import xpaint from "./xpaint.ts";

export default defineGroup({
	id: "pictures", title: "Pictures", desc: "Draw, edit and look at pictures and photos",
	icon: "🖼️",
	colors: ["#a855f7", "#3b0764"],
}, [gimp, inkscape, ...more, xpaint]);
