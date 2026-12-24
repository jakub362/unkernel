// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// The Office folder's apps that need nothing but their package (../quick.ts).
import { gtk, qt } from "../quick.ts";

export default [
	{ ...qt("krita", "Krita", "Paint like an artist, with brushes and layers", "🖌️", "krita --nosplash"), slow: 2 },
	qt("kdenlive", "Kdenlive", "Cut and mix videos", "🎬", "kdenlive"),
	gtk("thunderbird", "Thunderbird", "Mail, calendar and contacts", "📧", "thunderbird"),
	gtk("xournalpp", "Xournal++", "Handwritten notes, also on PDFs", "🖊️", "xournalpp"),
	gtk("gnumeric", "Gnumeric", "A light spreadsheet", "📈", "gnumeric"),
	gtk("abiword", "AbiWord", "A light word processor", "📝", "abiword"),
	qt("okular", "Okular", "Read PDFs, e-books and comics", "📖", "okular"),
	qt("kcalc", "KCalc", "A scientific calculator", "🧮", "kcalc"),
	gtk("gnucash", "GnuCash", "Accounts and budgets", "💰", "gnucash"),
	gtk("homebank", "HomeBank", "Home budget", "🏦", "homebank"),
	gtk("zim", "Zim", "A wiki for your notes", "📓", "zim"),
	qt("calibre", "calibre", "E-book library and reader", "📚", "calibre"),
];
