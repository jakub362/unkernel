// SPDX-License-Identifier: MIT

// Mouse look by touch, and where the browser has no pointer lock.
//
// A game's window asks for the pointer (zwp_locked_pointer_v1) and wland
// passes that on as Element.requestPointerLock(). A phone cannot lock a
// finger, and some browsers have no pointer lock at all, so the game's view
// would stay still. This stands in for the lock then: wland sees a lock on its surface
// (document.pointerLockElement, pointerlockchange), and the touches on that
// window become a mouse's:
// - one finger moving: the mouse moves (LOOK_SPEED);
// - a tap: the left button; a second finger's tap: the right one;
// - a finger held still for HOLD_MS: the left button held until it lifts,
//   with the mouse still moving under it.
// wland asks for the lock itself only at a mouse's press (an app that takes
// touches gets them as such, and would fire with every look round), so the
// first touch on a window that wants it is passed on as a click first.
// A press outside the window, Escape or the page hidden ends it, as with a real lock;
// wland asks for it again at the next press on the window. A mouse keeps the
// browser's own lock where there is one (the last pointer used decides).

import type { Event as WlEvent } from "wland/engine";

/** Guest pixels a finger's CSS pixel moves the mouse. */
const LOOK_SPEED = 1.6;
/** How long a finger rests before it holds the left button, and how far it may stray (CSS px). */
const HOLD_MS = 350;
const STRAY = 10;

/** The WM window an element of wland's is in (wayland/host.ts: win-wl-c<conn>s<surface>), or null. */
const inWindow = (el: Element): Element | null => el.closest("[id^='win-wl-']");
const connOf = (win: Element): number => Number(/^win-wl-c(\d+)s/.exec(win.id)?.[1] ?? -1);

export interface Look {
	/** wland's events, for the apps that want the pointer. */
	event(ev: WlEvent): void;
	/** Undo it all. */
	dispose(): void;
}

/** Stand in for pointer lock in `document` (see the top). */
export function attachLook(): Look {
	const proto = Element.prototype;
	const native = proto.requestPointerLock as Element["requestPointerLock"] | undefined;
	const nativeExit = document.exitPointerLock as Document["exitPointerLock"] | undefined;
	const nativeGet = Object.getOwnPropertyDescriptor(Document.prototype, "pointerLockElement")?.get;
	const stop = new AbortController();
	const { signal } = stop;
	let finger = !matchMedia("(pointer: fine)").matches;
	/** The element the stand-in holds, and its window. */
	let held: { el: Element; win: Element } | null = null;
	/** The connections whose app wants the pointer locked (wland says so once a pointer is in the window). */
	const wanted = new Set<number>();
	/** Some app has asked for a lock: the first touch on a window then brings a pointer into it, so that wland can say so. */
	let asked = false;
	const fingers = new Map<number, { x: number; y: number; x0: number; y0: number; moved: boolean }>();
	/** The finger that moves the mouse, and whether it holds the left button. */
	let main = -1;
	let pressed = false;
	let timer: ReturnType<typeof setTimeout> | undefined;

	const changed = () => document.dispatchEvent(new Event("pointerlockchange"));
	const send = (type: string, init: PointerEventInit) => held?.el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, pointerId: 1, pointerType: "mouse", isPrimary: true, ...init }));
	const button = (b: 0 | 2, down: boolean) => send(down ? "pointerdown" : "pointerup", { button: b, buttons: down ? (b ? 2 : 1) : 0 });
	const click = (b: 0 | 2) => { button(b, true); setTimeout(() => button(b, false), 40); };
	const letGo = () => {
		clearTimeout(timer);
		if (pressed) button(0, false);
		pressed = false;
		main = -1;
		fingers.clear();
	};
	const unlock = () => {
		if (!held) return;
		letGo();
		held = null;
		changed();
	};
	const lock = (el: Element, win: Element) => {
		held = { el, win };
		changed();
	};

	proto.requestPointerLock = function (this: Element, ...args: Parameters<Element["requestPointerLock"]>) {
		const win = inWindow(this);
		if (win && (finger || !native)) {
			if (held?.el !== this) lock(this, win);
			return Promise.resolve();
		}
		return native ? native.apply(this, args) : Promise.reject(new DOMException("no pointer lock", "NotSupportedError"));
	} as Element["requestPointerLock"];
	document.exitPointerLock = () => { if (held) unlock(); else nativeExit?.call(document); };
	Object.defineProperty(document, "pointerLockElement", { configurable: true, get: () => held?.el ?? nativeGet?.call(document) ?? null });

	const take = (e: Event) => { e.preventDefault(); e.stopImmediatePropagation(); };
	const opts = { capture: true, passive: false, signal } as const;
	window.addEventListener("pointerdown", (e) => {
		if (!e.isTrusted) return;
		finger = e.pointerType === "touch";
		if (!held && finger && asked && e.target instanceof Element) {
			const el = e.target, win = inWindow(el);
			if (win) {
				const at = { bubbles: true, cancelable: true, composed: true, pointerId: 1, pointerType: "mouse", isPrimary: true, clientX: e.clientX, clientY: e.clientY };
				const mouse = (types: readonly string[]) => { for (const type of types) el.dispatchEvent(new PointerEvent(type, { ...at, button: type === "pointerover" || type === "pointermove" ? -1 : 0, buttons: type === "pointerdown" ? 1 : 0 })); };
				mouse(["pointerover", "pointermove"]);
				if (wanted.has(connOf(win))) mouse(["pointerdown", "pointerup"]);
				else mouse(["pointerout"]);
			}
		}
		if (!held) return;
		if (!held.el.isConnected || !(e.target instanceof Element) || !held.win.contains(e.target) || inWindow(e.target) !== held.win) return unlock();
		if (!finger) {
			if (native) unlock(); // a mouse has the browser's own lock: wland asks again at this press
			return;
		}
		take(e);
		fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, moved: false });
		if (main >= 0) return;
		main = e.pointerId;
		timer = setTimeout(() => { if (main >= 0 && !fingers.get(main)?.moved) button(0, pressed = true); }, HOLD_MS);
	}, opts);
	window.addEventListener("pointermove", (e) => {
		if (!e.isTrusted || !held) return;
		const f = fingers.get(e.pointerId);
		if (!f) return;
		take(e);
		const dx = e.clientX - f.x, dy = e.clientY - f.y;
		f.x = e.clientX;
		f.y = e.clientY;
		if (Math.hypot(f.x - f.x0, f.y - f.y0) > STRAY) f.moved = true;
		if (e.pointerId === main && (dx || dy)) send("pointermove", { movementX: dx * LOOK_SPEED, movementY: dy * LOOK_SPEED, buttons: pressed ? 1 : 0 });
	}, opts);
	const up = (e: PointerEvent) => {
		const f = e.isTrusted ? fingers.get(e.pointerId) : undefined;
		if (!f) return;
		take(e);
		fingers.delete(e.pointerId);
		const tap = !f.moved && e.type === "pointerup";
		if (e.pointerId !== main) { if (tap) click(2); return; }
		clearTimeout(timer);
		main = -1;
		if (pressed) button(0, pressed = false);
		else if (tap) click(0);
	};
	window.addEventListener("pointerup", up, opts);
	window.addEventListener("pointercancel", up, opts);
	// No scroll, no synthetic mouse events and no long-press menu from these touches.
	for (const type of ["touchstart", "touchmove", "touchend"] as const) window.addEventListener(type, (e) => { if (fingers.size && e.cancelable) e.preventDefault(); }, opts);
	window.addEventListener("contextmenu", (e) => { if (held && fingers.size) take(e); }, opts);
	window.addEventListener("keydown", (e) => { if (e.isTrusted && e.key === "Escape" && !native) unlock(); }, { capture: true, signal });
	document.addEventListener("visibilitychange", () => { if (document.hidden) unlock(); }, { signal });

	const event = (ev: WlEvent) => {
		if (ev.type === "log") asked ||= ev.line.includes("lock_pointer");
		else if (ev.type === "pointer-lock") ev.surface ? wanted.add(ev.conn) : wanted.delete(ev.conn);
		else if (ev.type === "disconnect") wanted.delete(ev.conn);
	};
	const dispose = () => {
		unlock();
		stop.abort();
		if (native) proto.requestPointerLock = native;
		else delete (proto as { requestPointerLock?: unknown }).requestPointerLock;
		delete (document as { exitPointerLock?: unknown }).exitPointerLock;
		delete (document as { pointerLockElement?: unknown }).pointerLockElement;
	};
	return { event, dispose };
}
