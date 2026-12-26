// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// Fingers and the on-screen keyboard in programs, without a DOM: which
// gesture two fingers make (src/wayland/gesture.ts) and what a composition's
// change types.
//
//   node --test web/test/touch.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { pairGesture, typed } from "../src/wayland/gesture.ts";

const p = (a: number, b: number, c: number, d: number) => [{ x: a, y: b }, { x: c, y: d }] as const;

test("pairGesture: nothing at first, together scrolls, apart zooms", () => {
	const from = p(100, 300, 160, 300);
	assert.equal(pairGesture(from, p(102, 303, 161, 303)), null);
	assert.equal(pairGesture(from, p(100, 280, 160, 282)), "scroll");
	assert.equal(pairGesture(from, p(120, 300, 180, 300)), "scroll");
	assert.equal(pairGesture(from, p(80, 300, 182, 300)), "zoom");
	assert.equal(pairGesture(p(50, 300, 200, 300), p(90, 300, 160, 300)), "zoom");
	assert.equal(pairGesture(from, p(100, 250, 160, 270)), "scroll", "fingers seldom move alike");
});

test("typed: letters added, a word corrected, Backspace, whole emoji", () => {
	assert.deepEqual(typed("", "k"), { back: 0, text: "k" });
	assert.deepEqual(typed("ko", "kot"), { back: 0, text: "t" });
	assert.deepEqual(typed("kto", "kot"), { back: 2, text: "ot" });
	assert.deepEqual(typed("kot", "ko"), { back: 1, text: "" });
	assert.deepEqual(typed("a😀", "a"), { back: 1, text: "" });
	assert.deepEqual(typed("kot", "kot"), { back: 0, text: "" });
});
