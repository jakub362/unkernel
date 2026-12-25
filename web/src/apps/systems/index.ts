// SPDX-License-Identifier: MIT
// Copyright (C) 2026 Pooya Parsa <pooya@pi0.io>
// The launcher's Other Systems folder: Wine, an Ubuntu chroot and FreeDOS (Android has a folder of its own).
// One file per app in this folder (more.ts: those that need nothing but their
// package), listed below in the order it shows them.
import { defineGroup } from "../types.ts";
import wine from "./wine.ts";
import ubuntu from "./ubuntu.ts";
import dos from "./dos.ts";

export default defineGroup({
	id: "systems", title: "Other Systems", desc: "Windows programs, Ubuntu and DOS",
	icon: { svg: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/></g>' },
	colors: ["#f59e0b", "#78350f"],
}, [wine, ubuntu, dos]);
