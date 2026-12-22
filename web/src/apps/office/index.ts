// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// The launcher's Office folder: LibreOffice and the graphics editors, as
// Wayland windows on the page (wayland.ts; Debian), installed on first
// launch (the KDE image has them).
import { defineGroup } from "../types.ts";
import more from "./more.ts";
import writer from "./writer.ts";
import calc from "./calc.ts";
import impress from "./impress.ts";
import gimp from "./gimp.ts";
import inkscape from "./inkscape.ts";

export default defineGroup({
	id: "office", title: "Office", desc: "Documents, spreadsheets and pictures",
	// A page with a folded corner.
	icon: { svg: '<path fill-rule="evenodd" d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm1 8v1.600h8V10Zm0 3.500V15h8v-1.500Zm0 3.400v1.600h5v-1.600Z"/>' },
	colors: ["#6366f1", "#312e81"],
}, [writer, calc, impress, gimp, inkscape, ...more]);
