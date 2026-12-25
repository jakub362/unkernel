// SPDX-License-Identifier: MIT
// Copyright (C) 2026 Pooya Parsa <pooya@pi0.io>
// The launcher's Files & Utilities folder: file managers, calculators, small editors, terminals and what watches the system.
// One file per app in this folder (more.ts: those that need nothing but their
// package), listed below in the order it shows them.
import { defineGroup } from "../types.ts";
import thunar from "./thunar.ts";
import mc from "./mc.ts";
import l3afpad from "./l3afpad.ts";
import galculator from "./galculator.ts";
import htop from "./htop.ts";
import foot from "./foot.ts";
import hex from "./hex.ts";
import more from "./more.ts";

export default defineGroup({
	id: "utils", title: "Files & Utilities", desc: "Files, calculators, clocks, passwords and terminals",
	icon: "🧰",
	colors: ["#14b8a6", "#134e4a"],
}, [thunar, ...more, mc, l3afpad, galculator, htop, foot, hex]);
