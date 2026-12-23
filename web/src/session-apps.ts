// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// The default desktop (Settings, Desktop): the desktop session (Xfce, KDE Plasma,
// ...: apps with `session`) that apps marked `inSession` open in, instead of
// windows of their own on the page. Kept in localStorage `kw.session`,
// applied from the next launch on. launcher.ts start() asks sessionFor(),
// starts the session when it does not run, waits for its file
// (apps/session.ts) and has the app's shell read it.
import { useSyncExternalStore } from "react";
import { sessionEnv } from "./apps/session.ts";
import { isPageApp, type AppDef, type TerminalApp } from "./apps/types.ts";
import { store } from "./prefs.ts";
import { createStore } from "./store.ts";

const $ = createStore<{ id: string; auto: boolean }>({ id: store("session") ?? "", auto: store("session-auto") === "1" });

/** The chosen session's app id ("": the page). */
export const useSession = (): string => useSyncExternalStore($.subscribe, () => $.get().id);

export function setSession(id: string): void {
	$.set({ id });
	store("session", id);
}

/** Whether the chosen session starts with the system (localStorage `kw.session-auto`; launcher.ts startDesktop()). */
export const useSessionAuto = (): boolean => useSyncExternalStore($.subscribe, () => $.get().auto);

export function setSessionAuto(auto: boolean): void {
	$.set({ auto });
	store("session-auto", auto ? "1" : "0");
}

/** The session to start with the system, or "". */
export const startsWith = (): string => ($.get().auto ? $.get().id : "");

/** The apps that are sessions. */
export const sessionApps = (apps: readonly AppDef[]): TerminalApp[] => apps.filter((a): a is TerminalApp => !isPageApp(a) && !!a.session && !a.hidden);

/** The session `d` opens in, or undefined: the page. */
export function sessionFor(d: TerminalApp, apps: readonly AppDef[], id = $.get().id): TerminalApp | undefined {
	return id && d.inSession && !d.session ? sessionApps(apps).find((a) => a.id === id) : undefined;
}

/** sh -c script: waits up to $1 seconds for the session's file; status 1 when it does not come. */
export const waitSessionSh = (id: string) => `i=0
until [ -s "${sessionEnv(id)}" ]; do
	i=$((i + 1))
	[ $i -le "$1" ] || exit 1
	sleep 1
done`;
