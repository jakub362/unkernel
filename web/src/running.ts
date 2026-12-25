// SPDX-License-Identifier: MIT
// Waiting for a held machine. A phone hides the page behind its file picker,
// its share sheet or another app, which suspends the machine at once
// (autosuspend.ts); what the user picked or tapped comes back before it goes
// on, so it waits here instead of being refused.
import { KW } from "./kw.ts";
import { isHeld, isRunning, ui$ } from "./store.ts";

/** How long an action waits for a held machine to go on. */
const WAIT_MS = 3 * 60_000;

/** The guest answers now (a held machine runs nothing). */
export const ready = (): boolean => { const s = ui$().get(); return !!KW.vm && isRunning(s) && !isHeld(s); };

/** Resolves true once the guest answers; false at once unless it is only held, after WAIT_MS, or when it stopped. `what` is the toast meanwhile. */
export function whenReady(what: string): Promise<boolean> {
	if (ready()) return Promise.resolve(true);
	const $ = ui$();
	if (!KW.vm || !isRunning($.get()) || !isHeld($.get())) return Promise.resolve(false);
	const toast = KW.ui!.toast(what, { ms: WAIT_MS });
	return new Promise((resolve) => {
		const end = (ok: boolean) => { off(); clearTimeout(timer); KW.ui!.toastHide(toast); resolve(ok); };
		const off = $.subscribe(() => { if (ready()) end(true); else if (!isRunning($.get())) end(false); });
		const timer = setTimeout(() => end(false), WAIT_MS);
	});
}
