// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// The Media folder's apps that need nothing but their package (../quick.ts).
import { gtk, qt, x11 } from "../quick.ts";

export default [
	gtk("audacity", "Audacity", "Record and edit sound", "🎧", "audacity"),
	qt("strawberry", "Strawberry", "A music player and library", "🍓", "strawberry"),
	qt("audacious", "Audacious", "A light music player that takes Winamp skins", "🎵", "audacious"),
	qt("elisa", "Elisa", "KDE's music player", "🎶", "elisa"),
	qt("haruna", "Haruna", "A video player on mpv", "🎞️", "haruna"),
	gtk("cheese", "Cheese", "Photos and videos with the camera", "📷", "cheese"),
	x11("lmms", "LMMS", "Make music: beats, synths, songs", "🎹", "lmms"),
	x11("hydrogen", "Hydrogen", "Drum machine", "🥁", "hydrogen"),
	x11("musescore", "MuseScore", "Write and play sheet music", "🎼", "mscore3", "musescore3"),
	qt("kdenlive", "Kdenlive", "Cut and mix videos", "🎬", "kdenlive"),
	qt("shotcut", "Shotcut", "Edit videos", "🎞️", "shotcut"),
	qt("openshot", "OpenShot", "Edit videos, simply", "🎬", "openshot-qt", "openshot-qt"),
	gtk("handbrake", "HandBrake", "Convert videos", "🍍", "ghb", "handbrake"),
	gtk("rhythmbox", "Rhythmbox", "Music library and radio", "🎶", "rhythmbox"),
	qt("clementine", "Clementine", "Music player and library", "🍊", "clementine"),
	qt("picard", "MusicBrainz Picard", "Name and tag music files", "🏷️", "picard"),
	gtk("easytag", "EasyTAG", "Edit the tags of music files", "🔖", "easytag"),
	x11("mixxx", "Mixxx", "DJ with two decks", "🎛️", "mixxx"),
	x11("tuxguitar", "TuxGuitar", "Guitar tabs: write, open and play", "🎸", "tuxguitar"),
	gtk("flowblade", "Flowblade", "A video editor", "🎬", "flowblade"),
	gtk("pitivi", "Pitivi", "A simple video editor", "✂️", "pitivi"),
	qt("smplayer", "SMPlayer", "A video player that remembers", "▶️", "smplayer"),
	gtk("celluloid", "Celluloid", "A small video player", "🎞️", "celluloid"),
	gtk("amberol", "Amberol", "Just plays music", "🟠", "amberol"),
	gtk("lollypop", "Lollypop", "A music library", "🍭", "lollypop"),
	gtk("gpodder", "gPodder", "Podcasts", "🎙️", "gpodder"),
	qt("kid3", "Kid3", "Edit the tags of music files", "🏷️", "kid3-qt", "kid3-qt"),
	gtk("soundconverter", "SoundConverter", "Convert music files", "🔄", "soundconverter"),
];
