// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// Private mode (?private=1): the page keeps nothing. index.html's first
// script, ahead of everything that reads storage, puts a stand-in for
// localStorage in its place (in sessionStorage, which goes with the tab, so
// that settings survive Reboot) and takes IndexedDB, the Cache API and the
// origin's private file system away; config.ts turns the data disk and the
// background suspend off, so the guest's changes are in memory; boot.ts
// offers no Suspend. The browser's own HTTP cache may still hold the page's
// files and pieces of the system image, which are the same for everyone.

/** This load is private (index.html's script has set it). */
export const PRIVATE = !!(globalThis as { KW_PRIVATE?: boolean }).KW_PRIVATE;

/** Open the page in private mode, in a new tab: the running system here goes on. */
export function openPrivate(): void {
	const u = new URL(location.href);
	u.search = "";
	u.hash = "";
	u.searchParams.set("private", "1");
	window.open(u, "_blank", "noopener");
}
