// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// reopen.ts' stored list, read (apart: tests load it without the page).
const MAX = 6;

/** The kept ids that are still apps with windows here, the oldest first. */
export function openIds(text: string | null, known: (id: string) => boolean): string[] {
	let ids: unknown;
	try { ids = JSON.parse(text ?? "[]"); } catch { return []; }
	return Array.isArray(ids) ? [...new Set(ids.filter((x): x is string => typeof x === "string" && known(x)))].slice(-MAX) : [];
}
