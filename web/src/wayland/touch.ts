// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// What fingers do in a program's window besides touching: most Linux programs
// know a mouse's right button and wheel, and no gesture.
// - One finger held still for HOLD_MS: the right button there.
// - Two fingers moving together: the wheel, both ways.
// - Two fingers moving apart or together: Ctrl and the wheel, which zooms in
//   nearly every program that zooms.
// The app's own touch is taken back when one of them starts (wland cancels
// it), and the fingers do nothing more until all have lifted. Not in games,
// where a held finger is a held button and two are two; and the browsers
// have their own two-finger gestures. Mouse look (look.ts) comes first: its
// listeners take the touches of a window that holds the pointer.
import { APPS, GROUPS } from "../apps/index.ts";
import { wm } from "../wm.ts";
import { pairGesture, type Pair } from "./gesture.ts";
import { getCurrent } from "./state.ts";

/** How long a finger rests for the right button, and how far it may stray (CSS px). Programs' own long presses are 500 ms and more. */
const HOLD_MS = 450, STRAY = 9;
/** Wheel units per CSS px of the fingers (120: a notch, some 60 px in most toolkits), and the px of distance for a notch of zoom. */
const WHEEL = 2, ZOOM_STEP = 36;

const GAMES = new Set(GROUPS.filter((g) => ["games", "puzzles", "retro"].includes(g.id)).flatMap((g) => g.apps.map((a) => a.id)));
const OWN_GESTURES = new Set(APPS.filter((a) => a.id === "chromium" || a.id === "firefox" || a.id === "opera").map((a) => a.id));

interface Finger { el: Element; x0: number; y0: number; x: number; y: number }

/** Listen on the page (after look.ts); returns what undoes it. */
export function attachTouch(): () => void {
	const stop = new AbortController();
	const fingers = new Map<number, Finger>();
	let timer: ReturnType<typeof setTimeout> | undefined;
	/** none: the app has the touch; wait: two fingers, not decided; done: nothing more until all have lifted. */
	let mode: "none" | "wait" | "scroll" | "zoom" | "done" = "none";
	let start: Pair | null = null;
	let last = { x: 0, y: 0, span: 0 };
	let owed = 0;
	let over: Element | null = null;

	const appOf = (el: Element): string => wm.get((el.closest("[id^='win-wl-']")?.id ?? "").slice(4))?.meta?.id ?? "";
	const mouse = (el: Element, type: string, x: number, y: number, init: PointerEventInit = {}) =>
		el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, pointerId: 1, pointerType: "mouse", isPrimary: true, clientX: x, clientY: y, button: -1, buttons: 0, ...init }));
	/** The mouse comes to a place of the window (an app that takes touches has none there). */
	const hover = (el: Element, x: number, y: number) => { mouse(el, "pointerover", x, y); mouse(el, "pointermove", x, y); };
	/** The app loses this finger: its touch is cancelled, or, where it stood for a mouse, the button let go outside the window. */
	const takeBack = (id: number, f: Finger) => {
		const wl = getCurrent(), s = wl?.view.surfaceOf(f.el);
		const as = { bubbles: true, cancelable: true, composed: true, pointerId: id, pointerType: "touch", isPrimary: true };
		if (wl && s && wl.engine.touchBound(s.conn)) f.el.dispatchEvent(new PointerEvent("pointercancel", as));
		else for (const type of ["pointermove", "pointerup"]) f.el.dispatchEvent(new PointerEvent(type, { ...as, clientX: -50, clientY: -50, button: type === "pointerup" ? 0 : -1, buttons: type === "pointerup" ? 0 : 1 }));
	};
	const pair = (): Pair => { const [a, b] = [...fingers.values()]; return [{ x: a!.x, y: a!.y }, { x: b!.x, y: b!.y }]; };
	const measure = (p: Pair) => ({ x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2, span: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) });
	const wheel = (init: WheelEventInit) => over?.dispatchEvent(new WheelEvent("wheel", { bubbles: true, cancelable: true, composed: true, clientX: last.x, clientY: last.y, ...init }));
	const ctrl = (on: boolean) => document.activeElement?.dispatchEvent(new KeyboardEvent(on ? "keydown" : "keyup", { bubbles: true, cancelable: true, composed: true, code: "ControlLeft", key: "Control", ctrlKey: on }));

	const held = (id: number, f: Finger) => {
		mode = "done";
		takeBack(id, f);
		navigator.vibrate?.(12);
		hover(f.el, f.x, f.y);
		mouse(f.el, "pointerdown", f.x, f.y, { button: 2, buttons: 2 });
		mouse(f.el, "pointerup", f.x, f.y, { button: 2 });
	};
	const take = (e: Event) => { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); };
	const opts = { capture: true, passive: false, signal: stop.signal } as const;

	window.addEventListener("pointerdown", (e) => {
		if (!e.isTrusted || e.pointerType !== "touch" || !(e.target instanceof Element)) return;
		const el = e.target, ours = !!getCurrent()?.view.surfaceOf(el);
		if (mode !== "none") { if (ours) { take(e); fingers.set(e.pointerId, { el, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY }); } return; }
		if (!ours) return;
		const app = appOf(el);
		if (GAMES.has(app)) return;
		clearTimeout(timer);
		const f: Finger = { el, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY };
		fingers.set(e.pointerId, f);
		if (fingers.size === 1) { const id = e.pointerId; timer = setTimeout(() => held(id, f), HOLD_MS); return; }
		if (fingers.size > 2 || OWN_GESTURES.has(app)) return;
		take(e);
		const [id, first] = [...fingers][0]!;
		takeBack(id, first);
		mode = "wait";
		start = pair();
		last = measure(start);
		owed = 0;
		over = first.el;
		hover(over, last.x, last.y);
	}, opts);
	window.addEventListener("pointermove", (e) => {
		const f = e.isTrusted ? fingers.get(e.pointerId) : undefined;
		if (!f) return;
		f.x = e.clientX;
		f.y = e.clientY;
		if (mode === "none") { if (Math.hypot(f.x - f.x0, f.y - f.y0) > STRAY) clearTimeout(timer); return; }
		take(e);
		if (mode === "done" || fingers.size !== 2) return;
		const now = pair();
		if (mode === "wait") {
			const g = pairGesture(start!, now);
			if (!g) return;
			mode = g;
			last = measure(now);
			return;
		}
		const m = measure(now);
		if (mode === "scroll") wheel({ deltaX: (last.x - m.x) * WHEEL, deltaY: (last.y - m.y) * WHEEL });
		else {
			owed += m.span - last.span;
			const notches = Math.trunc(owed / ZOOM_STEP);
			if (notches) {
				owed -= notches * ZOOM_STEP;
				ctrl(true);
				for (let i = 0; i < Math.abs(notches); i++) wheel({ deltaY: notches > 0 ? -120 : 120, ctrlKey: true });
				ctrl(false);
			}
		}
		last = mode === "scroll" ? m : { ...last, span: m.span };
	}, opts);
	const up = (e: PointerEvent) => {
		if (!e.isTrusted || !fingers.delete(e.pointerId)) return;
		clearTimeout(timer);
		if (mode === "none") return;
		take(e);
		if (mode !== "done" && over) mouse(over, "pointerout", last.x, last.y);
		mode = fingers.size ? "done" : "none";
		over = null;
	};
	window.addEventListener("pointerup", up, opts);
	window.addEventListener("pointercancel", up, opts);
	return () => { clearTimeout(timer); stop.abort(); };
}
