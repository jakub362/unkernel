// SPDX-License-Identifier: MIT
// Copyright (C) 2026 Pooya Parsa <pooya@pi0.io>
// The launcher's Electronics & 3D folder: microcontroller boards on the serial ports, circuits, CAD and 3D printing.
// One file per app in this folder (more.ts: those that need nothing but their
// package), listed below in the order it shows them.
import { defineGroup } from "../types.ts";
import thonny from "./thonny.ts";
import gtkterm from "./gtkterm.ts";
import serialmon from "./serialmon.ts";
import bluetooth from "./bluetooth.ts";
import arduino2 from "./arduino2.ts";
import more from "./more.ts";

export default defineGroup({
	id: "maker", title: "Electronics & 3D", desc: "Arduino and other boards, circuits, 3D parts and printing",
	icon: "🔧",
	colors: ["#f97316", "#431407"],
}, [arduino2, ...more, thonny, serialmon, gtkterm, bluetooth]);
