// SPDX-License-Identifier: MIT
// Copyright (C) 2026 Pooya Parsa <pooya@pi0.io>
// The launcher's Internet folder: mail, chat, downloads, news and the VPN.
// One file per app in this folder (more.ts: those that need nothing but their
// package), listed below in the order it shows them.
import { defineGroup } from "../types.ts";
import vpn, { vpnAll } from "./vpn.ts";
import more from "./more.ts";

export default defineGroup({
	id: "internet", title: "Internet", desc: "Mail, chat, downloads, news and the VPN",
	icon: "💬",
	colors: ["#0ea5e9", "#0c4a6e"],
}, [vpn, vpnAll, ...more]);
