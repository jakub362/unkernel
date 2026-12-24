#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
# reads.py IMAGE-NAME FIRST SECOND > reads.txt: the parts of the Android image a
# start reads, for the page to fetch ahead (web/src/boot.ts; js/core/block.ts
# `warm`). FIRST and SECOND: the 256 KiB chunks the first and a later start read,
# in order, as numbers between blanks. The output: the image's name, then a
# line per set of runs "from-to" (chunks, to exclusive): what every start
# reads, and what only the first one does.
import sys

WINDOW, GAP, BLOCK = 96, 2, 16  # chunks sorted together; holes fetched with them; 4 MiB, the server's block


def runs(order, seen):
    out = []
    for i in range(0, len(order), WINDOW):
        cur = None
        for c in sorted(set(order[i:i + WINDOW])):
            if c in seen:
                continue
            if cur and c - cur[1] <= GAP and c // BLOCK == cur[0] // BLOCK:
                cur[1] = c + 1
            else:
                cur = [c, c + 1]
                out.append(cur)
            seen.update(range(cur[0], cur[1]))
    return out


name, first, second = sys.argv[1:]
first, second = ([int(x) for x in open(f).read().split()] for f in (first, second))
seen = {0}
print(name)
for order in (second, first):
    print(" ".join(f"{a}-{b}" for a, b in runs(order, seen)))
