// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// How large programs draw themselves (Settings, Look and desktop; kept as
// kw.app-scale): the toolkits' own factors in run.sh's environment, so text
// stays sharp and the change comes with a program's next start. Qt and
// LibreOffice's Qt take all of it, GTK its text (GDK_SCALE knows whole
// numbers only), Chromium its device scale factor (apps/browsers/chromium.ts).
import { store } from "./prefs.ts";

export const APP_SCALES = [1, 1.25, 1.5, 2] as const;
export const appScale = (): number => { const v = Number(store("app-scale")); return (APP_SCALES as readonly number[]).includes(v) ? v : 1; };
export const setAppScale = (v: number): void => { store("app-scale", String(v)); };
/** The line of run.sh, or "" at the programs' own size; a variable the user set stays. */
export const appScaleSh = (v = appScale()): string => (v === 1 ? ""
	: `export QT_SCALE_FACTOR="\${QT_SCALE_FACTOR-${v}}" GDK_DPI_SCALE="\${GDK_DPI_SCALE-${v}}"\n`);
