// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// The list of apps to open again (src/open-ids.ts) as localStorage gives it.
//
//   node --test web/test/reopen.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { openIds } from "../src/open-ids.ts";

test("openIds: known apps once each, the last six, nothing from a broken or missing value", () => {
	const known = (id: string) => id !== "gone";
	assert.deepEqual(openIds('["kcalc","gone","gimp","kcalc",3]', known), ["kcalc", "gimp"]);
	assert.deepEqual(openIds('["a","b","c","d","e","f","g"]', known), ["b", "c", "d", "e", "f", "g"]);
	for (const v of [null, "", "{", "{}", "null", "7"]) assert.deepEqual(openIds(v, known), [], String(v));
});
