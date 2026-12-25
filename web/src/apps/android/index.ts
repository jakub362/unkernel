// SPDX-License-Identifier: MIT
// Copyright (C) 2026 Pooya Parsa <pooya@pi0.io>
// The launcher's Android folder: Android itself, and the installer of its apps.
// One file per app in this folder (more.ts: those that need nothing but their
// package), listed below in the order it shows them.
import { defineGroup } from "../types.ts";
import { ANDROID_URL } from "../../config.ts";
import android from "./android.ts";
import androidStore from "./android-store.ts";

export default defineGroup({
	id: "android", title: "Android", desc: "Android with its own screen, and its apps",
	icon: "🤖",
	colors: ["#22c55e", "#14532d"],
}, ANDROID_URL ? [android, androidStore] : []);
