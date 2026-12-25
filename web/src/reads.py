#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
# reads.py IDENTITY RECORD... > reads.txt: what the built-in apps read of the
# system image as they start (ahead.ts). IDENTITY: KW.vm.distro.identity. A RECORD is JSON: per app id, the
# 256 KiB chunks HttpBase.read() was asked for from the launch until the app's
# window settled, in order, with the guest's page cache dropped before. A later
# RECORD replaces the apps of an earlier one. "boot": the start of the system;
# "apt": an installation; "x" is left out (between two apps).
import json
import sys

WINDOW, GAP, BLOCK = 256, 2, 16  # chunks sorted together; holes fetched with them; 4 MiB, the server's block
DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz"


def b36(n):
    s = ""
    while n or not s:
        n, d = divmod(n, 36)
        s = DIGITS[d] + s
    return s


def runs(order):
    out, seen = [], {0}
    for i in range(0, len(order), WINDOW):
        cur = None
        for c in sorted(set(order[i:i + WINDOW]) - seen):
            if cur and c - cur[1] <= GAP and c // BLOCK == cur[0] // BLOCK:
                cur[1] = c + 1
            else:
                cur = [c, c + 1]
                out.append(cur)
        for a, b in out:
            seen.update(range(a, b))
    return out


identity, *records = sys.argv[1:]
apps = {}
for f in records:
    apps.update(json.load(open(f)))
print(identity)
for id, order in sorted(apps.items()):
    if id == "x":
        continue
    r = runs(list(dict.fromkeys(int(str(c).rstrip("!")) for c in order)))
    if r:
        print(id, " ".join(b36(a) + ("." + b36(b - a) if b - a > 1 else "") for a, b in r))
