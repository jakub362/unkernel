// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// Private mode (../../private.ts): the page in a new tab, keeping nothing.
import { KW } from "../../kw.ts";
import { PRIVATE, openPrivate } from "../../private.ts";
import type { PageApp } from "../types.ts";

// A mask.
const icon = { svg: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M3 7c3 1.500 6 1.500 9 0 3 1.500 6 1.500 9 0 .600 6-1.400 10-4.500 10-2 0-3-2-4.500-2s-2.500 2-4.500 2C4.400 17 2.400 13 3 7Z"/><circle cx="8" cy="11" r="1.300"/><circle cx="16" cy="11" r="1.300"/>' };

export default {
	kind: "page",
	id: "private",
	title: "Private mode",
	glyph: "🕶",
	desc: "A fresh system in a new tab that saves nothing: files, programs, sign-ins and settings are gone when the tab closes",
	icon,
	colors: ["#7c3aed", "#1e1b4b"],
	open() {
		if (PRIVATE) KW.ui?.toast("This tab is private already: nothing in it is saved");
		else openPrivate();
	},
} satisfies PageApp;
