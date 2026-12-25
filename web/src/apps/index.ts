// SPDX-License-Identifier: MIT
// Copyright (C) 2026 Pooya Parsa <pooya@pi0.io>
// The launcher's apps (components/Launcher.tsx), in groups: one folder per
// group, named after its id, with an index.ts that declares it and lists its
// apps, one file each (types.ts). The groups are listed here in the order the
// launcher shows them: the page's own apps (inline, at the top level), then
// the folders.
// A new app: a file in its group's folder, added to that folder's index.ts.
// A new group: a folder with an index.ts (defineGroup()), added below.
// The groups are registered in the page's desktop (wm.ts desktop.apps), whose
// pins (pins.ts) resolve against them; the registry holds these same objects.
import android from "./android/index.ts";
import agents from "./agents/index.ts";
import browsers from "./browsers/index.ts";
import desktop from "./desktop/index.ts";
import games from "./games/index.ts";
import gl from "./gl/index.ts";
import media from "./media/index.ts";
import office from "./office/index.ts";
import internet from "./internet/index.ts";
import maker from "./maker/index.ts";
import pictures from "./pictures/index.ts";
import systems from "./systems/index.ts";
import utils from "./utils/index.ts";
import puzzles from "./puzzles/index.ts";
import shopping from "./shopping/index.ts";
import learn from "./learn/index.ts";
import retro from "./retro/index.ts";
import terminalFun from "./terminal/index.ts";
import servers from "./servers/index.ts";
import system from "./system/index.ts";
import websites from "./websites/index.ts";
import tools from "./tools/index.ts";
import type { App, Group } from "./types.ts";
import { desktop as pageDesktop } from "../wm.ts";

export const GROUPS: Group[] = [
	system, android, browsers, websites, internet, games, puzzles, office, pictures, media, learn, shopping, utils,
	retro, terminalFun, agents, tools, maker, desktop, systems, servers, gl,
].filter((g) => g.apps.length);
/** Every app, hidden ones too, in the groups' order. */
export const APPS: App[] = GROUPS.flatMap((g) => g.apps);

// Registered once per evaluation: a hot update that runs this module again takes the old groups back first.
const unregister = pageDesktop.apps.add(GROUPS);
import.meta.hot?.dispose(unregister);
