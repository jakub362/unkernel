// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// The launcher's Websites folder: popular sites as apps, each in a window of
// its own without tabs or an address bar, in the guest's Chromium
// (browsers/chromium.ts; its first launch installs it). They share one
// profile, so a sign-in holds for all. Sites behind Cloudflare, which a page
// whose Wisp server is a Worker cannot reach, open through the VPN (vpn.ts)
// or a way out through the user's home (net.ts HOME, public/home.mjs).
// Not here: those that need Widevine (Netflix, Spotify), which Debian's
// Chromium does not have.
import chromium from "../browsers/chromium.ts";
import { colorOf } from "../quick.ts";
import { defineGroup, type TerminalApp } from "../types.ts";
import vpn, { vpnAll } from "./vpn.ts";

const site = (id: string, title: string, desc: string, icon: string, url: string): TerminalApp => ({
	id, title, desc, icon, colors: colorOf(id),
	needs: chromium.needs, inSession: true, packages: chromium.packages,
	// Chromium names an --app window after its address: chrome-HOST__PATH-Default.
	waylandIds: [`chrome-${new URL(url).host}_${new URL(url).pathname.replaceAll("/", "_")}-Default`],
	get commands() {
		return [`${chromium.commands[0]} --app=${url}`];
	},
});

// Waits until the site answers, and says what to do meanwhile.
const REACH_SH = `#!/bin/sh
ok() { curl -skI -m 10 -o /dev/null "$1"; }
ok "$1" && exit 0
echo
echo "$1 is behind Cloudflare, which this page cannot reach by itself."
echo "Open the VPN app (Websites, VPN): this window goes on once it is connected."
until ok "$1"; do sleep 3; done
`;

/** Behind Cloudflare. */
const behind = [
	site("discord", "Discord", "Voice, chats and servers", "🎮", "https://discord.com/app"),
	site("chatgpt", "ChatGPT", "OpenAI's assistant", "🤖", "https://chatgpt.com/"),
	site("claude-web", "Claude", "Anthropic's assistant", "🟠", "https://claude.ai/"),
	site("perplexity", "Perplexity", "Answers with sources", "🔍", "https://www.perplexity.ai/"),
	site("canva", "Canva", "Posters, slides and pictures, simply", "🎨", "https://www.canva.com/"),
	site("photopea", "Photopea", "A photo editor like Photoshop", "🖌️", "https://www.photopea.com/"),
	site("x", "X", "Short posts", "✖️", "https://x.com/"),
	site("linkedin", "LinkedIn", "Work and contacts", "💼", "https://www.linkedin.com/"),
	site("notion", "Notion", "Notes and databases", "🗃️", "https://www.notion.so/"),
	site("zoom", "Zoom", "Video calls", "📹", "https://app.zoom.us/wc/home"),
	site("deepl", "DeepL", "Translate well", "🈯", "https://www.deepl.com/translator"),
	site("quizlet", "Quizlet", "Flashcards", "🗂️", "https://quizlet.com/"),
	site("chess-com", "Chess.com", "Chess with everyone", "♟️", "https://www.chess.com/"),
	site("lichess", "Lichess", "Free chess", "♞", "https://lichess.org/"),
	site("geoguessr", "GeoGuessr", "Where in the world is this?", "🌐", "https://www.geoguessr.com/"),
	site("poki", "Poki", "Games in the browser", "🕹️", "https://poki.com/"),
	site("crazygames", "CrazyGames", "Games in the browser", "🎯", "https://www.crazygames.com/"),
	site("turbowarp", "TurboWarp", "Scratch, but fast", "🐈", "https://turbowarp.org/editor"),
	site("penguinmod", "PenguinMod", "Scratch with much more", "🐧", "https://studio.penguinmod.com/editor.html"),
	site("stack-overflow", "Stack Overflow", "Programmers' questions", "📚", "https://stackoverflow.com/"),
	site("vinted", "Vinted", "Second-hand clothes", "👕", "https://www.vinted.pl/"),
	site("x-kom", "x-kom", "Computers and electronics", "🖥️", "https://www.x-kom.pl/"),
	site("media-expert", "Media Expert", "Electronics", "📺", "https://www.mediaexpert.pl/"),
	site("pyszne", "Pyszne.pl", "Order food", "🍕", "https://www.pyszne.pl/"),
	site("mobidziennik", "mobiDziennik", "The school register", "🎒", "https://mobidziennik.pl/"),
].map((a): TerminalApp => ({
	...a, packages: { ...a.packages, debian: [...a.packages!.debian!, "curl"] },
	files: { "reach.sh": { content: REACH_SH, mode: 0o755 } },
	get commands() {
		return [`./reach.sh ${a.commands[0]!.split("--app=")[1]}`, ...a.commands];
	},
}));

export default defineGroup({
	id: "websites", title: "Websites", desc: "Popular sites as apps, each in its own window",
	// A globe.
	icon: { svg: '<g fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 2.500 4 5.500 4 9s-1 6.500-4 9c-3-2.500-4-5.500-4-9s1-6.500 4-9Z"/></g>' },
	colors: ["#0ea5e9", "#0c4a6e"],
}, [
	vpn, vpnAll,
	...behind,
	site("youtube", "YouTube", "Videos", "▶️", "https://www.youtube.com/"),
	site("youtube-music", "YouTube Music", "Music and playlists", "🎵", "https://music.youtube.com/"),
	site("google", "Google", "Search the web", "🔎", "https://www.google.com/"),
	site("gmail", "Gmail", "Your Google mail", "✉️", "https://mail.google.com/"),
	site("google-docs", "Google Docs", "Write documents together", "📄", "https://docs.google.com/document/"),
	site("google-sheets", "Google Sheets", "Spreadsheets together", "📊", "https://docs.google.com/spreadsheets/"),
	site("google-slides", "Google Slides", "Presentations together", "📽️", "https://docs.google.com/presentation/"),
	site("google-drive", "Google Drive", "Your files at Google", "📁", "https://drive.google.com/"),
	site("google-photos", "Google Photos", "Your photos at Google", "🖼️", "https://photos.google.com/"),
	site("google-maps", "Google Maps", "Maps, routes and places", "🗺️", "https://www.google.com/maps"),
	site("google-translate", "Google Translate", "Translate text and pages", "🌍", "https://translate.google.com/"),
	site("google-calendar", "Google Calendar", "Your calendar", "📅", "https://calendar.google.com/"),
	site("google-keep", "Google Keep", "Notes and lists", "📝", "https://keep.google.com/"),
	site("google-news", "Google News", "The news", "🗞️", "https://news.google.com/"),
	site("google-meet", "Google Meet", "Video calls", "🎥", "https://meet.google.com/"),
	site("gemini", "Gemini", "Google's AI assistant", "✨", "https://gemini.google.com/"),
	site("whatsapp", "WhatsApp", "Messages, linked to your phone", "💬", "https://web.whatsapp.com/"),
	site("messenger", "Messenger", "Facebook's messages", "🗨️", "https://www.messenger.com/"),
	site("telegram-web", "Telegram", "Messages", "📨", "https://web.telegram.org/"),
	site("instagram", "Instagram", "Photos and reels", "📸", "https://www.instagram.com/"),
	site("facebook", "Facebook", "Friends and groups", "👥", "https://www.facebook.com/"),
	site("tiktok", "TikTok", "Short videos", "🎶", "https://www.tiktok.com/"),
	site("snapchat", "Snapchat", "Chats and snaps", "👻", "https://web.snapchat.com/"),
	site("reddit", "Reddit", "Communities about everything", "👽", "https://www.reddit.com/"),
	site("bluesky", "Bluesky", "Short posts", "🦋", "https://bsky.app/"),
	site("pinterest", "Pinterest", "Ideas in pictures", "📌", "https://www.pinterest.com/"),
	site("twitch", "Twitch", "Live streams", "🟣", "https://www.twitch.tv/"),
	site("soundcloud", "SoundCloud", "Music and podcasts", "🎧", "https://soundcloud.com/"),
	site("outlook", "Outlook", "Microsoft's mail", "📧", "https://outlook.live.com/"),
	site("teams", "Microsoft Teams", "School and work: chats, classes, calls", "🏫", "https://teams.microsoft.com/"),
	site("microsoft365", "Microsoft 365", "Word, Excel and PowerPoint online", "🧾", "https://www.office.com/"),
	site("onedrive", "OneDrive", "Your files at Microsoft", "☁️", "https://onedrive.live.com/"),
	site("dropbox", "Dropbox", "Your files at Dropbox", "📦", "https://www.dropbox.com/"),
	site("trello", "Trello", "Boards of cards for plans", "📋", "https://trello.com/"),
	site("wikipedia", "Wikipedia", "The free encyclopedia", "📖", "https://www.wikipedia.org/"),
	site("duolingo", "Duolingo", "Learn a language", "🦉", "https://www.duolingo.com/"),
	site("khan-academy", "Khan Academy", "Lessons and exercises", "🎓", "https://www.khanacademy.org/"),
	site("kahoot", "Kahoot!", "Join a quiz", "❓", "https://kahoot.it/"),
	site("scratch", "Scratch", "Make games from blocks", "🐱", "https://scratch.mit.edu/"),
	site("geogebra", "GeoGebra", "Graphs and geometry", "📐", "https://www.geogebra.org/calculator"),
	site("desmos", "Desmos", "A graphing calculator", "📈", "https://www.desmos.com/calculator"),
	site("wolframalpha", "WolframAlpha", "Computes answers", "🧮", "https://www.wolframalpha.com/"),
	site("tinkercad", "Tinkercad", "3D design and circuits, simply", "🧊", "https://www.tinkercad.com/"),
	site("excalidraw", "Excalidraw", "A whiteboard for sketches", "✏️", "https://excalidraw.com/"),
	site("figma", "Figma", "Design interfaces", "🎨", "https://www.figma.com/"),
	site("squoosh", "Squoosh", "Make images smaller", "🗜️", "https://squoosh.app/"),
	site("github", "GitHub", "Code and projects", "🐙", "https://github.com/"),
	site("windy", "Windy", "Wind, rain and weather maps", "🌬️", "https://www.windy.com/"),
	site("openstreetmap", "OpenStreetMap", "The free map", "🧭", "https://www.openstreetmap.org/"),
	site("archive-org", "Internet Archive", "Old pages, books, films and programs", "🏛️", "https://archive.org/"),
	site("allegro", "Allegro", "Shopping", "🛒", "https://allegro.pl/"),
	site("olx", "OLX", "Local offers", "🏷️", "https://www.olx.pl/"),
	site("amazon", "Amazon.pl", "Shopping", "📮", "https://www.amazon.pl/"),
	site("aliexpress", "AliExpress", "Shopping", "🧧", "https://pl.aliexpress.com/"),
	site("booking", "Booking.com", "Hotels", "🛏️", "https://www.booking.com/"),
	site("filmweb", "Filmweb", "Films and series, rated", "🎬", "https://www.filmweb.pl/"),
	site("tvp-vod", "TVP VOD", "Polish television", "📺", "https://vod.tvp.pl/"),
	site("onet", "Onet", "News", "📰", "https://www.onet.pl/"),
	site("wp", "Wirtualna Polska", "News", "🗒️", "https://www.wp.pl/"),
	site("librus", "Librus", "The school register", "🎒", "https://www.librus.pl/"),
	site("eduvulcan", "eduVULCAN", "The school register", "🏅", "https://eduvulcan.pl/"),
	site("agar", "Agar.io", "Eat and grow, against everyone", "🦠", "https://agar.io/"),
]);
