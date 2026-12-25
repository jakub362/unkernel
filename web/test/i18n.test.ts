// SPDX-License-Identifier: MIT
// The Polish texts (src/i18n/pl.ts): every pattern and the translator's rules.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("pl-apps.txt: one description per id, none empty", () => {
	const lines = readFileSync(new URL("../src/i18n/pl-apps.txt", import.meta.url), "utf8").trim().split("\n");
	const ids = lines.map((l) => l.split("|")[0]);
	assert.equal(new Set(ids).size, ids.length);
	for (const l of lines) assert.match(l, /^[a-z0-9.+-]+\|\S.*\S$/);
});
