// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// The launcher's Websites folder: social, video, mail and office sites
// (sites.ts). Those for school, shopping, games and AI are in their folders.
import { defineGroup } from "../types.ts";
import { sites } from "./sites.ts";

export default defineGroup({
	id: "websites", title: "Websites", desc: "Popular sites as apps, each in its own window",
	// A globe.
	icon: { svg: '<g fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 2.500 4 5.500 4 9s-1 6.500-4 9c-3-2.500-4-5.500-4-9s1-6.500 4-9Z"/></g>' },
	colors: ["#0ea5e9", "#0c4a6e"],
}, sites(
	"youtube", "discord", "whatsapp", "messenger", "instagram", "tiktok", "facebook", "snapchat", "telegram-web", "google", "gmail", "canva",
	"photopea", "x", "linkedin", "notion", "zoom", "deepl", "stack-overflow", "youtube-music", "google-docs", "google-sheets", "google-slides",
	"google-drive", "google-photos", "google-maps", "google-translate", "google-calendar", "google-keep", "google-meet", "reddit", "bluesky",
	"pinterest", "twitch", "soundcloud", "outlook", "teams", "microsoft365", "onedrive", "dropbox", "trello", "tinkercad", "excalidraw",
	"figma", "squoosh", "github", "windy", "openstreetmap", "archive-org", "filmweb", "tvp-vod",
));
