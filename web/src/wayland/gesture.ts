// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// What touch.ts and softkeys.ts decide, without a DOM (web/test/touch.test.ts).

/** How far two fingers move before it is a scroll, and how much their distance changes before it is a zoom (CSS px). */
const SCROLL_START = 8, ZOOM_START = 26;

/** What two fingers do, from where they were to where they are; null: nothing yet. */
export type Pair = readonly [{ x: number; y: number }, { x: number; y: number }];
export function pairGesture(from: Pair, to: Pair): "scroll" | "zoom" | null {
	const span = (p: Pair) => Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
	const moved = Math.hypot(to[0].x + to[1].x - from[0].x - from[1].x, to[0].y + to[1].y - from[0].y - from[1].y) / 2;
	const spread = Math.abs(span(to) - span(from));
	if (spread > ZOOM_START && spread > moved) return "zoom";
	return moved > SCROLL_START && moved > spread / 2 ? "scroll" : null;
}

/** What to type for a composition that went from `was` to `now`: so many Backspaces, then the text. */
export function typed(was: string, now: string): { back: number; text: string } {
	const a = [...was], b = [...now];
	let same = 0;
	while (same < a.length && same < b.length && a[same] === b[same]) same++;
	return { back: a.length - same, text: b.slice(same).join("") };
}
