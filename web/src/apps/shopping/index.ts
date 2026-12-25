// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// The launcher's Shopping & News folder: shops, offers, food, hotels and news (../websites/sites.ts).
import { defineGroup } from "../types.ts";
import { sites } from "../websites/sites.ts";

export default defineGroup({
	id: "shopping", title: "Shopping & News", desc: "Shops, offers, food and news",
	icon: "🛒", colors: ["#f97316", "#431407"],
}, sites(
	"allegro", "olx", "vinted", "amazon", "aliexpress", "x-kom", "media-expert", "pyszne", "booking", "google-news", "onet", "wp",
));
