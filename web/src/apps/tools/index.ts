// SPDX-License-Identifier: MIT
// Copyright (C) 2026 Pooya Parsa <pooya@pi0.io>
// The launcher's Programming folder: editors, Git, tmux, compilers and language runtimes.
// One file per app in this folder (more.ts: those that need nothing but their
// package), listed below in the order it shows them.
import { defineGroup } from "../types.ts";
import vscode from "./vscode.ts";
import git from "./git.ts";
import nvim from "./nvim.ts";
import zed from "./zed.ts";
import tmux from "./tmux.ts";
import python from "./python.ts";
import node from "./node.ts";
import bun from "./bun.ts";
import go from "./go.ts";
import rust from "./rust.ts";
import more from "./more.ts";

export default defineGroup({
	id: "tools", title: "Programming", desc: "Editors, Git, compilers and languages",
	icon: { svg: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 4.5l-3 15"/></g>' },
	colors: ["#6366f1", "#1e1b4b"],
}, [vscode, git, nvim, zed, tmux, python, node, bun, go, rust, ...more]);
