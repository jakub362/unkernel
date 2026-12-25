// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// Apps for the Android app (android.ts) without a store account: a search in
// the terminal (guest/android/store.py), whose .apk lands in ~/Downloads,
// where Android's start.sh finds it.
import store from "../../../../guest/android/store.py?raw";
import type { TerminalApp } from "../types.ts";

export default {
	id: "android-store",
	title: "Android Apps",
	desc: "Find and install Android apps, no account needed",
	// A bag with a down arrow.
	icon: { svg: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l1 12H4Z"/><path d="M8.500 8V7a3.500 3.500 0 0 1 7 0v1"/><path d="M12 11v5m-2.200-2.200L12 16l2.200-2.200"/></g>' },
	colors: ["#22c55e", "#14532d"],
	needs: { net: true },
	terminal: "window",
	packages: { debian: ["python3", "curl", "ca-certificates", "procps"] },
	files: { "store.py": { content: store, mode: 0o755 } },
	commands: ["./store.py"],
} satisfies TerminalApp;
