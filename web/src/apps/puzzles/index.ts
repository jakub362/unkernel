// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// The launcher's Puzzles & Board Games folder: chess, cards, mahjongg, falling
// blocks, logic: what is played by thinking (the rest: ../games).
// One file per app in this folder (more.ts: those that need nothing but their
// package), listed below in the order it shows them.
import { defineGroup } from "../types.ts";
import { sites } from "../websites/sites.ts";
import kpat from "./kpat.ts";
import kmines from "./kmines.ts";
import ksudoku from "./ksudoku.ts";
import kblocks from "./kblocks.ts";
import puzzles from "./puzzles.ts";
import fourInARow from "./four-in-a-row.ts";
import tali from "./tali.ts";
import more from "./more.ts";

export default defineGroup({
	id: "puzzles", title: "Puzzles & Board Games", desc: "Chess, cards, mahjongg, falling blocks and logic",
	icon: "🧩", colors: ["#d946ef", "#4a044e"],
}, [kpat, kmines, ksudoku, kblocks, fourInARow, tali, puzzles, ...more, ...sites("chess-com", "lichess")]);
