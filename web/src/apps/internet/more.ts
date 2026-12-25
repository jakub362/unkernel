// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// The Internet folder's apps that need nothing but their package (../quick.ts).
import { gtk, qt } from "../quick.ts";

export default [
	gtk("thunderbird", "Thunderbird", "Mail, calendar and contacts", "📧", "thunderbird"),
	gtk("evolution", "Evolution", "Mail, calendar and contacts", "📬", "evolution"),
	gtk("hexchat", "HexChat", "IRC chat", "💬", "hexchat"),
	qt("neochat", "NeoChat", "Chat over Matrix", "🗨️", "neochat"),
	gtk("pidgin", "Pidgin", "Chat on many networks", "🕊️", "pidgin"),
	gtk("dino", "Dino", "Chat over XMPP", "🦕", "dino-im", "dino-im"),
	qt("mumble", "Mumble", "Voice chat for games", "🎙️", "mumble"),
	qt("qbittorrent", "qBittorrent", "Download and share torrents (Linux images, say)", "🧲", "qbittorrent"),
	gtk("transmission", "Transmission", "Download and share torrents (Linux images, say)", "🌀", "transmission-gtk", "transmission-gtk"),
	gtk("filezilla", "FileZilla", "Copy files over FTP and SFTP", "📂", "filezilla"),
	gtk("remmina", "Remmina", "Use another computer from afar", "🖥️", "remmina"),
	gtk("newsreader", "Liferea", "Read news feeds", "📰", "liferea", "liferea"),
];
