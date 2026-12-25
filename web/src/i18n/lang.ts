// SPDX-License-Identifier: MIT
// The page's language (index.ts). On its own: index.ts imports the apps, whose modules may ask for it.
import { store } from "../prefs.ts";

export type LangPref = "auto" | "en" | "pl";
export const langPref = (): LangPref => { const v = store("lang"); return v === "en" || v === "pl" ? v : "auto"; };
/** The language shown. */
export const lang = (): "en" | "pl" => {
	const p = langPref();
	return p !== "auto" ? p : /^pl\b/i.test(navigator.languages?.[0] ?? navigator.language ?? "") ? "pl" : "en";
};
