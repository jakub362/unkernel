// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// Popular and Recent (recent.ts) as launcher groups, which every launcher (components/Launcher.tsx and the themes') lists before the
// apps' own (apps/index.ts GROUPS). They are not registered: an app's group stays its folder's, and the Dock keeps no tile for these.
import { APPS } from "./apps/index.ts";
import type { AppDef, Group } from "./apps/types.ts";
import { POPULAR, recentApps } from "./recent.ts";
import { sessionApps, setSession } from "./session-apps.ts";

const pick = (ids: readonly string[]) => ids.map((id) => APPS.find((a) => a.id === id && !a.hidden)).filter((a) => !!a);

/** The launchers' own groups that have an app, read now. */
export const ownGroups = (): Group[] => [
	{ id: "kw-popular", title: "Popular", desc: "A good place to start", icon: "⭐", colors: ["#f59e0b", "#7c2d12"] as [string, string], apps: pick(POPULAR) },
	{ id: "kw-recent", title: "Recent", desc: "The apps you ran last", icon: "🕘", colors: ["#64748b", "#0f172a"] as [string, string], apps: pick(recentApps()) },
].filter((g) => g.apps.length);

/** A desktop's menu item: make it the default desktop (session-apps.ts), or not; `session`: the default one now. Nothing for other apps. */
export function sessionItems(a: AppDef, session: string): { label: string; run: () => void }[] {
	if (!sessionApps([a]).length) return [];
	return [session === a.id ? { label: "Not the Default Desktop", run: () => setSession("") } : { label: "Make Default Desktop", run: () => setSession(a.id) }];
}

/** What a launcher adds to a slow app's description. */
export const slowNote = (a: AppDef): string => (a.slow ? `Slow to start (about ${a.slow} min). ` : "");
