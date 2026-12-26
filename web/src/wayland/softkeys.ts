// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// A phone's on-screen keyboard for the programs. wland focuses a hidden
// editable element (its sink) and lets the keyboard open only where the app
// says it has a text field (text-input): many do not (X11 programs, games,
// terminals), and typing there had no way in.
// - showKeyboard(): opens it for the focused program whatever the app says
//   (the home bar's button, the window's menu); it stays allowed until it
//   closes (App.tsx sees the page grow back: keyboardGone()).
// - Such a keyboard composes words (Gboard: every letter is a composition,
//   and Backspace edits it), which wland can only hand to a text field. In a
//   program without one the changes are typed as keys, as they are made.
// - pressSoftKey(): the extra keys' bar (Keys.tsx) while a program has the
//   keyboard; Ctrl latches for the next key, a typed letter too.
import { ui$ } from "../store.ts";
import { typed } from "./gesture.ts";
import { wm } from "../wm.ts";
import { focusWayland, getContainer, getCurrent, getHost, waylandFocused } from "./state.ts";

const CODES: Record<string, [code: string, key: string]> = {
	esc: ["Escape", "Escape"], tab: ["Tab", "Tab"], left: ["ArrowLeft", "ArrowLeft"], right: ["ArrowRight", "ArrowRight"],
	up: ["ArrowUp", "ArrowUp"], down: ["ArrowDown", "ArrowDown"], back: ["Backspace", "Backspace"], enter: ["Enter", "Enter"],
};

let sink: HTMLElement | null = null;
/** Opened for a program that has no text field; `asked`: the inputMode wland last wanted. */
let forced = false, asked = "none";
/** A word is being composed. */
let composing = false;
const sinkNow = (): HTMLElement | null => getContainer()?.querySelector<HTMLElement>("[contenteditable]") ?? null;
/** The programs' keyboard has the page's focus. */
export const sinkFocused = (): boolean => !!sink && document.activeElement === sink;
/** The focused program said it has a text field: composed text goes to it as such. */
const hasField = (): boolean => asked === "text";

const key = (code: string, k: string, ctrl = false) => {
	const e = { code, key: k, ctrlKey: ctrl, bubbles: true, cancelable: true, composed: true };
	sink?.dispatchEvent(new KeyboardEvent("keydown", e));
	sink?.dispatchEvent(new KeyboardEvent("keyup", e));
};
const text = (t: string) => { if (t) sink?.dispatchEvent(new InputEvent("beforeinput", { inputType: "insertText", data: t, bubbles: true, cancelable: true })); };
/** What the program shows of the word so far goes: the key replaces it. */
const noPreedit = () => { const h = getHost()?.byId.get(wm.focused() ?? ""); if (h && hasField()) getCurrent()?.engine.textInputPreedit(h.conn, ""); };
const holdCtrl = (f: () => void) => {
	sink?.dispatchEvent(new KeyboardEvent("keydown", { code: "ControlLeft", key: "Control", ctrlKey: true, bubbles: true, cancelable: true }));
	f();
	sink?.dispatchEvent(new KeyboardEvent("keyup", { code: "ControlLeft", key: "Control", bubbles: true, cancelable: true }));
	ui$().set({ ctrl: false });
};
/** A character with the latched Ctrl, or typed. */
const char = (c: string) => {
	if (!ui$().get().ctrl) return text(c);
	const code = /^[a-z]$/i.test(c) ? `Key${c.toUpperCase()}` : /^\d$/.test(c) ? `Digit${c}` : c === "-" ? "Minus" : c === "/" ? "Slash" : "";
	if (code) holdCtrl(() => key(code, c.toLowerCase(), true));
	else { ui$().set({ ctrl: false }); text(c); }
};

/** Once wland runs (wayland.ts); returns what undoes it. */
export function attachSoftKeys(): () => void {
	const el = sink = sinkNow();
	if (!el) return () => {};
	const stop = new AbortController(), opts = { capture: true, signal: stop.signal };
	// wland sets inputMode "none" at each focus of an app without a field: kept in mind, applied once the keyboard is gone.
	const native = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "inputMode")!;
	asked = native.get!.call(el) as string;
	Object.defineProperty(el, "inputMode", { configurable: true, get: () => asked, set: (v: string) => { asked = v; native.set!.call(el, forced ? "text" : v); } });
	el.setAttribute("autocapitalize", "off");
	el.setAttribute("autocorrect", "off");
	el.spellcheck = false;

	let was = "", dropped = false;
	const on = <K extends keyof HTMLElementEventMap>(type: K, f: (e: HTMLElementEventMap[K]) => void) =>
		window.addEventListener(type, (e) => { if (e.target === el && e.isTrusted) f(e as HTMLElementEventMap[K]); }, opts);
	const take = (e: Event) => { e.stopImmediatePropagation(); };
	/** The keyboard starts a new word: what it holds is not ours any more. */
	const restart = () => { dropped = true; el.blur(); el.textContent = ""; el.focus({ preventScroll: true }); };
	on("compositionstart", () => { was = ""; composing = true; dropped = false; });
	on("compositionupdate", (e) => {
		const now = e.data ?? "";
		if (dropped) return take(e);
		if (ui$().get().ctrl && now) { take(e); was = ""; noPreedit(); char([...now].at(-1)!); restart(); return; }
		if (hasField()) return;
		take(e);
		const d = typed(was, now);
		for (let i = 0; i < d.back; i++) key(...CODES.back!);
		text(d.text);
		was = now;
	});
	on("compositionend", (e) => {
		composing = false;
		if (!dropped && hasField()) return;
		take(e);
		if (!dropped) {
			const d = typed(was, e.data ?? "");
			for (let i = 0; i < d.back; i++) key(...CODES.back!);
			text(d.text);
		}
		dropped = false;
		was = "";
		el.textContent = "";
	});
	on("beforeinput", (e) => {
		const type = e.inputType;
		if (type === "insertText" && e.data && ui$().get().ctrl) { take(e); e.preventDefault(); char(e.data); }
		else if (type === "insertParagraph" || type === "insertLineBreak") { take(e); e.preventDefault(); key(...CODES.enter!); }
		else if (type === "deleteContentBackward" && !composing) { take(e); e.preventDefault(); key(...CODES.back!); }
	});
	// Backspace in the empty sink edits nothing, so no input event says it: some keyboards send only a key, without a code.
	on("keydown", (e) => {
		if (e.isComposing || e.code) return;
		const k = Object.values(CODES).find(([, name]) => name === e.key);
		if (k) { take(e); e.preventDefault(); key(...k); }
	});
	return () => {
		stop.abort();
		delete (el as { inputMode?: string }).inputMode;
		if (sink === el) { sink = null; forced = false; asked = "none"; }
	};
}

/** Open the on-screen keyboard for the focused (or top) program; in a tap, as browsers want it. */
export function showKeyboard(): void {
	if (!waylandFocused() && !focusWayland()) return;
	const h = getHost()?.byId.get(wm.focused() ?? "");
	if (!sink || !h) return;
	forced = true;
	sink.setAttribute("inputmode", "text");
	sink.blur();
	sink.focus({ preventScroll: true });
	// The tap on the button or the menu may have taken the keyboard from the program.
	getCurrent()?.input.focus(h.conn, h.surface);
}

/** It closed: the next tap in a program without a text field does not open it again. */
export function keyboardGone(): void {
	if (!forced) return;
	forced = false;
	sink?.setAttribute("inputmode", asked);
}

/** A key of the extra keys' bar for the focused program. */
export function pressSoftKey(k: string): void {
	// The word so far goes to the program first, and the key after it.
	if (composing && sink) { sink.blur(); sink.focus({ preventScroll: true }); }
	const { ctrl } = ui$().get();
	if (k === "ctrl") { ui$().set({ ctrl: !ctrl }); return; }
	if (k === "^c") { holdCtrl(() => key("KeyC", "c", true)); return; }
	const c = CODES[k];
	if (!c) char(k);
	else if (ctrl) holdCtrl(() => key(c[0], c[1], true));
	else key(...c);
}
