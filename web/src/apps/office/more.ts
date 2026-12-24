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
	gtk("evolution", "Evolution", "Mail, calendar and contacts", "📬", "evolution"),
	gtk("gnome-calendar", "GNOME Calendar", "A simple calendar", "🗓️", "gnome-calendar"),
	qt("scribus", "Scribus", "Lay out posters, leaflets and magazines", "🗞️", "scribus"),
	qt("focuswriter", "FocusWriter", "Write with nothing else on the screen", "🖋️", "focuswriter"),
	qt("ghostwriter", "ghostwriter", "Write in Markdown", "👻", "ghostwriter"),
	gtk("cherrytree", "CherryTree", "Notes in a tree", "🍒", "cherrytree"),
	gtk("foliate", "Foliate", "Read e-books", "📗", "foliate"),
	gtk("evince", "Evince", "Read PDF files", "📕", "evince"),
	gtk("pdfarranger", "PDF Arranger", "Merge, split and turn PDF pages", "📑", "pdfarranger"),
	gtk("dia", "Dia", "Draw diagrams", "🔷", "dia"),
	gtk("planner", "Planner", "Plan a project's tasks", "📆", "planner"),
	gtk("rednotebook", "RedNotebook", "A diary", "📔", "rednotebook"),
	gtk("minder", "Minder", "Mind maps", "🧠", "com.github.phase1geo.minder"),
	gtk("endeavour", "Endeavour", "To-do lists", "✅", "endeavour"),
	gtk("gtg", "Getting Things GNOME", "Tasks with subtasks and tags", "📋", "gtg"),
	qt("kmymoney", "KMyMoney", "Your money, account by account", "💶", "kmymoney"),
	qt("korganizer", "KOrganizer", "KDE's calendar", "📅", "korganizer"),
	gtk("gedit", "gedit", "A simple text editor", "📄", "gedit"),
];
