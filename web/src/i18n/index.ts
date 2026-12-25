// SPDX-License-Identifier: MIT
// The page in the user's language. The page's own texts are English, written
// where they are used; in Polish (pl.ts, loaded only then) they are replaced
// as they are shown: the apps' and folders' texts once, before the first
// render, so that the launchers' searches find them (searchWords() keeps the
// English ones too), and the rest in the document, by a MutationObserver:
// whole texts by the dictionary, texts with numbers or names by its patterns.
// A text it does not know stays English. Never touched: terminals, the
// kernel log, programs' windows (canvases), what the user types and
// [data-notranslate]. The guest is not translated.
// The option (Settings, Look and desktop): "auto" (the browser's language),
// "en" or "pl", saved as kw.lang; a change reloads the texts with the page.
import { APPS, GROUPS } from "../apps/index.ts";
import { lang } from "./lang.ts";

const english = new Map<string, string>();
/** An app's or a folder's English texts by its id, for a search in another language ("" in English). */
export const searchWords = (id: string): string => english.get(id) ?? "";

export interface Dictionary {
	/** Whole texts, blanks collapsed. */
	texts: Record<string, string>;
	/** Texts with numbers or names in them. */
	patterns: readonly (readonly [RegExp, string | ((...m: string[]) => string)])[];
	/** The apps' descriptions and the folders' titles and descriptions, by id. */
	apps: Record<string, string>;
	groups: Record<string, readonly [string, string]>;
}

const SKIP = ".wterm, script, style, textarea, pre, code, kbd, svg, iframe, [contenteditable], [data-log], [data-notranslate]";
const ATTRS = ["title", "aria-label", "placeholder"] as const;

export function translator(d: Dictionary): (s: string) => string {
	const cache = new Map<string, string>();
	const one = (t: string): string => {
		const hit = d.texts[t];
		if (hit !== undefined) return hit;
		for (const [re, to] of d.patterns) if (re.test(t)) return typeof to === "string" ? t.replace(re, to) : t.replace(re, (...m) => to(...(m.filter((x) => typeof x === "string") as string[])));
		return t;
	};
	return (s) => {
		const known = cache.get(s);
		if (known !== undefined) return known;
		const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s)!;
		const t = m[2]!.replace(/\s+/g, " ");
		const out = t.length < 2 ? s : ((r) => (r === t ? s : m[1] + r + m[3]))(one(t));
		if (cache.size > 5000) cache.clear();
		cache.set(s, out);
		cache.set(out, out);
		return out;
	};
}

function watch(tr: (s: string) => string): void {
	const text = (n: Text) => {
		if (!n.nodeValue || n.parentElement?.closest(SKIP)) return;
		const t = tr(n.nodeValue);
		if (t !== n.nodeValue) n.nodeValue = t;
	};
	const attrs = (e: Element) => {
		for (const a of ATTRS) {
			const v = e.getAttribute(a);
			if (!v) continue;
			const t = tr(v);
			if (t !== v) e.setAttribute(a, t);
		}
	};
	const tree = (root: Node) => {
		if (root instanceof Text) return text(root);
		if (!(root instanceof Element) || root.closest(SKIP)) return;
		attrs(root);
		const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, (n) =>
			n instanceof Element && n.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT);
		for (let n = w.nextNode(); n; n = w.nextNode()) n instanceof Text ? text(n) : attrs(n as Element);
	};
	tree(document.body);
	new MutationObserver((list) => {
		for (const m of list) {
			if (m.type === "characterData") text(m.target as Text);
			else if (m.type === "attributes") { if (!(m.target as Element).closest(SKIP)) attrs(m.target as Element); } else m.addedNodes.forEach(tree);
		}
	}).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS] });
}

/** Before the first render (main.tsx). */
export async function initLang(): Promise<void> {
	if (lang() !== "pl") return;
	const d = (await import("./pl.ts")).default;
	document.documentElement.lang = "pl";
	const set = (o: object, k: string, value: string) => { try { Object.defineProperty(o, k, { value, configurable: true, enumerable: true, writable: true }); } catch { /* it stays English */ } };
	for (const g of GROUPS) {
		const t = d.groups[g.id];
		if (!t) continue;
		english.set(g.id, `${g.title} ${g.desc ?? ""}`);
		set(g, "title", t[0]);
		set(g, "desc", t[1]);
	}
	for (const a of APPS) {
		english.set(a.id, `${a.title} ${a.desc}`);
		const desc = d.apps[a.id];
		if (desc) set(a, "desc", desc);
		const title = d.texts[a.title];
		if (title && (GROUPS[0]!.apps.includes(a) || a.id === "android-store" || a.id === "vpn-all")) set(a, "title", title);
	}
	watch(translator(d));
}
