#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-2.0-or-later
# Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
# store.py: Android apps without an account. Searches Aptoide's catalogue and
# lists only files that it marks TRUSTED (their signature is the developer's
# own), for 64-bit ARM. The chosen .apk goes to ~/Downloads, from where the
# Android app installs it, now or at its next start. The page's mirror answers
# the plain-HTTP address (config.ts DEFAULT_ROUTES); elsewhere https does.
import hashlib
import json
import os
import subprocess
import sys
import urllib.parse
import urllib.request

HOST = "ws75.aptoide.com/api/7/"
FILES = "https://pool.apk.aptoide.com/"
BOLD, DIM, OFF = "\033[1m", "\033[2m", "\033[0m"


def api(path, **query):
    last = None
    for scheme in ("http", "https"):
        try:
            ask = urllib.request.Request(f"{scheme}://{HOST}{path}?{urllib.parse.urlencode(query)}", headers={"User-Agent": "unkernel-android-store/1.0"})
            with urllib.request.urlopen(ask, timeout=25) as r:
                return json.load(r)
        except (OSError, ValueError) as e:
            last = e
    raise SystemExit(f"The catalogue does not answer: {last}")


def fits(f):
    cpus = f.get("hardware", {}).get("cpus") or []
    return (f.get("malware") or {}).get("rank") == "TRUSTED" and (not cpus or "arm64-v8a" in cpus)


def count(n):
    for size, unit in ((10**9, "B"), (10**6, "M"), (10**3, "k")):
        if n >= size: return f"{n // size}{unit}+"
    return str(n)


def search(words):
    found = api("apps/search", query=words, limit=15, trusted="true").get("datalist", {}).get("list", [])
    found = [a for a in found if (a["file"].get("malware") or {}).get("rank") == "TRUSTED"]
    return sorted(found, key=lambda a: a["name"].lower() != words.lower())[:10]


def get(app):
    d = api("app/getMeta", package_name=app["package"]).get("data") or {}
    f = d.get("file") or {}
    if not fits(f): return print("Its newest file is not verified, or not for 64-bit ARM: not taken")
    if (d.get("aab") or {}).get("splits") or d.get("obb"): return print("It comes in parts, which this cannot put together")
    if not f["path"].startswith(FILES): return print("Its file is somewhere unexpected: not taken")
    signer = dict(p.strip().split("=", 1) for p in f.get("signature", {}).get("owner", "").split(",") if "=" in p)
    print(f"\n{BOLD}{d['name']}{OFF} {f['vername']}, {f['filesize'] / 1e6:.0f} MB, signed by {BOLD}{signer.get('O') or signer.get('CN') or 'unknown'}{OFF}")
    if input("Install it? [Y/n] ").strip().lower() not in ("", "y", "yes", "t", "tak"): return
    down = os.path.expanduser("~/Downloads"); os.makedirs(down, exist_ok=True)
    part, to = f"{down}/.store.part", f"{down}/{app['package']}-{f['vercode']}.apk"
    if subprocess.run(["curl", "-fL", "--progress-bar", "--retry", "20", "--retry-all-errors", "--retry-delay", "2", "-C", "-", "-o", part, f["path"]]).returncode:
        return print("The download broke off. Choose it again to go on from there")
    with open(part, "rb") as b: same = hashlib.file_digest(b, "md5").hexdigest() == f["md5sum"]
    if not same:
        os.remove(part); return print("The file is damaged. Try again")
    os.replace(part, to)
    runs = subprocess.run(["pgrep", "-f", "android.sh"], capture_output=True).returncode == 0
    print("Android is installing it: a minute or so, then swipe up on its home screen" if runs else "Now open Android: it installs the app once it has started")


print(f"{BOLD}Android apps, no account needed{OFF}\n{DIM}From Aptoide's catalogue, only files with a verified signature. Not every app is there.{OFF}")
words = " ".join(sys.argv[1:])
try:
    while True:
        words = words or input("\nSearch (Enter to leave): ").strip()
        if not words: break
        apps = search(words); words = ""
        if not apps: print("Nothing found"); continue
        for i, a in enumerate(apps, 1):
            print(f"{i:3}  {BOLD}{a['name']}{OFF}  {a['size'] / 1e6:.0f} MB  {count(a['stats']['pdownloads'])}  {DIM}{a['package']}{OFF}")
        n = input("Number, or another search: ").strip()
        if n.isdigit() and 1 <= int(n) <= len(apps): get(apps[int(n) - 1])
        else: words = n
except (KeyboardInterrupt, EOFError):
    print()
