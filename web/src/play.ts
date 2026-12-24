// SPDX-License-Identifier: MIT

// What games want of the page (initPlay(), once, from main.tsx):
// - A gamepad (Gamepad API, the standard mapping) plays the focused program
//   as a keyboard and mouse, which every game takes; the guest has no
//   joystick device. PAD_KEYS says which button is which key; the left
//   stick is WASD, the right one the mouse. Read once per frame while one
//   is connected and a program's window has the focus: no pad, no loop.
//   The keys are KeyboardEvents to the focused element, as typed ones; the
//   mouse goes to the locked window, else to a pointer of the pad's own (a
//   dot), or to the Display window's mouse.
// - Full screen locks the keyboard where the browser can (Chromium): Esc,
//   Alt+Tab and the like reach the program; Esc held leaves full screen.
// - The screen stays on while a program's window is open and the page shows.
import { DISPLAY_WIN, evdev } from "./display.ts";
import { KW } from "./kw.ts";
import { waylandFocused } from "./wayland/state.ts";
import { ui$ } from "./store.ts";
import { wm, wm$ } from "./wm.ts";

const key = (code: string, k = code): KeyboardEventInit => ({ code, key: k });
const letter = (c: string) => key(`Key${c.toUpperCase()}`, c);
/** The standard mapping's buttons, by index: a key, or a mouse button (BTN_LEFT 0x110, BTN_RIGHT 0x111). */
const PAD_KEYS: readonly (KeyboardEventInit | 0x110 | 0x111 | null)[] = [
	key("Space", " "), key("ShiftLeft", "Shift"), letter("e"), letter("f"), // A B X Y
	letter("q"), letter("r"), 0x111, 0x110, // LB RB LT RT
	key("Tab"), key("Escape"), key("ControlLeft", "Control"), key("Enter"), // Back Start, the sticks pressed
	key("ArrowUp"), key("ArrowDown"), key("ArrowLeft"), key("ArrowRight"), null,
];
const STICK = [letter("a"), letter("d"), letter("w"), letter("s")];
/** How far a stick rests off its centre, where it counts as a key, and the mouse's speed at the rim (px per second). */
const DEAD = 0.18, PRESS = 0.45, SPEED = 900;

const canPlay = (): boolean => waylandFocused() || (wm.focused() === DISPLAY_WIN && ui$().get().display.attached);

function initGamepad(): void {
	let running = 0, last = 0, told = false;
	const down = new Map<string, KeyboardEventInit | number>();
	/** The pad's own pointer, over a window that has not locked the mouse. */
	let x = 0, y = 0, dot: HTMLElement | null = null;
	const inDisplay = () => wm.focused() === DISPLAY_WIN;
	const mouse = (type: string, init: PointerEventInit) => {
		const el = document.pointerLockElement ?? document.elementFromPoint(x, y);
		el?.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, pointerId: 1, pointerType: "mouse", isPrimary: true, clientX: x, clientY: y, ...init }));
	};
	const send = (what: KeyboardEventInit | number, on: boolean) => {
		if (typeof what === "number") {
			if (inDisplay()) evdev()?.button(what, on);
			else mouse(on ? "pointerdown" : "pointerup", { button: what === 0x110 ? 0 : 2, buttons: on ? (what === 0x110 ? 1 : 2) : 0 });
		} else document.activeElement?.dispatchEvent(new KeyboardEvent(on ? "keydown" : "keyup", { bubbles: true, cancelable: true, composed: true, ...what }));
	};
	const hold = (id: string, what: KeyboardEventInit | number | null | undefined, on: boolean) => {
		if (!what || on === down.has(id)) return;
		if (on) down.set(id, what);
		else down.delete(id);
		send(what, on);
	};
	const letGo = () => {
		for (const what of down.values()) send(what, false);
		down.clear();
		dot?.remove();
		dot = null;
	};
	const move = (dx: number, dy: number) => {
		if (inDisplay()) { evdev()?.move(Math.round(dx), Math.round(dy)); return; }
		const locked = !!document.pointerLockElement;
		if (!locked) {
			if (!dot) {
				dot = document.createElement("div");
				dot.style.cssText = "position:fixed;z-index:9999;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:#fff;box-shadow:0 0 0 2px #000a;pointer-events:none";
				document.body.append(dot);
				x = innerWidth / 2;
				y = innerHeight / 2;
				mouse("pointerover", {});
			}
			x = Math.max(0, Math.min(innerWidth - 1, x + dx));
			y = Math.max(0, Math.min(innerHeight - 1, y + dy));
			dot.style.left = `${x}px`;
			dot.style.top = `${y}px`;
		} else {
			dot?.remove();
			dot = null;
		}
		mouse("pointermove", { movementX: dx, movementY: dy, button: -1, buttons: (down.has("b7") ? 1 : 0) | (down.has("b6") ? 2 : 0) });
	};
	const frame = (now: number) => {
		const pads = navigator.getGamepads().filter((p) => p?.connected);
		if (!pads.length) { letGo(); running = 0; return; }
		running = requestAnimationFrame(frame);
		const dt = Math.min(0.05, (now - last) / 1000);
		last = now;
		if (!canPlay()) { if (down.size || dot) letGo(); return; }
		const pressed = (i: number) => pads.some((p) => p!.buttons[i]?.pressed);
		const axis = (i: number) => pads.reduce((m, p) => (Math.abs(p!.axes[i] ?? 0) > Math.abs(m) ? p!.axes[i]! : m), 0);
		PAD_KEYS.forEach((what, i) => hold(`b${i}`, what, pressed(i)));
		[-axis(0), axis(0), -axis(1), axis(1)].forEach((v, i) => hold(`s${i}`, STICK[i], v > PRESS));
		const rx = axis(2), ry = axis(3), r = Math.hypot(rx, ry);
		if (r > DEAD) {
			const k = (SPEED * dt * Math.min(1, r) * (Math.min(1, r) - DEAD)) / (1 - DEAD) / r;
			move(rx * k, ry * k);
		}
	};
	addEventListener("gamepadconnected", () => {
		if (!told) KW.ui?.toast("Gamepad: left stick WASD, right stick mouse, triggers click, A Space, Start Esc");
		told = true;
		if (!running) { last = performance.now(); running = requestAnimationFrame(frame); }
	});
}

function initKeyboardLock(): void {
	const kb = (navigator as Navigator & { keyboard?: { lock?(): Promise<void>; unlock?(): void } }).keyboard;
	if (!kb?.lock) return;
	document.addEventListener("fullscreenchange", () => {
		if (document.fullscreenElement) kb.lock!().catch(() => {});
		else kb.unlock?.();
	});
}

function initAwake(): void {
	const { wakeLock } = navigator;
	if (!wakeLock) return;
	let lock: WakeLockSentinel | null = null, asking = false;
	const update = async () => {
		const s = ui$().get();
		const want = !document.hidden && (s.wayland.windows.length > 0 || s.display.attached);
		if (!want) { void lock?.release().catch(() => {}); lock = null; return; }
		if (lock && !lock.released || asking) return;
		asking = true;
		lock = await wakeLock.request("screen").catch(() => null);
		asking = false;
	};
	document.addEventListener("visibilitychange", () => void update());
	wm$.subscribe(() => void update());
}

export function initPlay(): void {
	if ("getGamepads" in navigator) initGamepad();
	initKeyboardLock();
	initAwake();
}
