#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
# offline.py IMAGE.erofs APPS.json EROFS-BIN-DIR > offline.txt: the 256 KiB
# chunks of the system image that each app needs to run without a network
# (offline.ts): the files of its Debian packages and of all they depend on
# or that their libraries recommend (libheif loads all of its plug-ins)
# (not documentation, translations or headers), and what its start was seen
# to read (reads.txt). First line: the image's identity, from reads.txt; then
# "base", the start of the system, the essential packages and generated files, which each app's
# line leaves out. APPS.json: {id: {"p": [packages], "web": a website}}, from apps/index.ts.
# EROFS-BIN-DIR: dump.erofs and fsck.erofs 1.9 (guest/tools/erofs-utils.sh).
#
# Where a file lies: directories, inodes and the head of a file's compressed
# map are read here (the on-disk format of Linux' fs/erofs/erofs_fs.h), the
# extents by dump.erofs. Files' tails and small files are in the image's
# packed inode, at the offset their map's head gives.
import bisect
import glob
import json
import os
import re
import struct
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

CHUNK, GAP = 262144, 1
IMAGE, APPS, BIN = sys.argv[1:4]
HERE = os.path.dirname(os.path.abspath(__file__))
SKIP = re.compile(r"^/usr/share/(doc|man|locale|info|lintian|bug|help|gtk-doc|doc-base)/|/translations/|\.(a|h|hpp)$|^/usr/include/")
# Fonts that a toolkit picks by itself, so in no app's dependencies.
FONTS = ["fonts-cantarell", "fonts-dejavu-core", "fonts-liberation", "fonts-noto-color-emoji", "fonts-urw-base35"]
DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz"
f = open(IMAGE, "rb")


def rd(at, n):
    f.seek(at)
    return f.read(n)


def inode(nid):
    at = nid * 32
    b = rd(at, 64)
    fmt, xc = struct.unpack_from("<HH", b)
    big = fmt & 1
    size = struct.unpack_from("<Q" if big else "<I", b, 8)[0]
    end = at + (64 if big else 32) + (12 + 4 * (xc - 1) if xc else 0)
    return {"layout": fmt >> 1 & 7, "size": size, "block": struct.unpack_from("<I", b, 16)[0], "end": end}


def data(nid):
    i = inode(nid)
    at, n = i["block"] * 4096, i["size"]
    if i["layout"] == 0:
        return rd(at, n)
    if i["layout"] == 2:
        k = n // 4096 * 4096
        return rd(at, k) + rd(i["end"], n - k)
    raise ValueError(f"nid {nid}: layout {i['layout']}")


def tree(root):
    files, links, dirs, stack = {}, {}, {}, [(root, "")]
    while stack:
        nid, path = stack.pop()
        dirs[path] = nid
        d = data(nid)
        for b in range(0, len(d), 4096):
            k = d[b:b + 4096]
            n = struct.unpack_from("<H", k, 8)[0] // 12
            ents = [struct.unpack_from("<QHBB", k, 12 * i) for i in range(n)]
            for i, (sub, off, kind, _) in enumerate(ents):
                name = k[off:ents[i + 1][1] if i + 1 < n else len(k)].split(b"\0")[0].decode("utf8", "replace")
                q = f"{path}/{name}"
                if name in (".", ".."):
                    continue
                if kind == 2:
                    stack.append((sub, q))
                elif kind == 1:
                    files[q] = sub
                elif kind == 7:
                    try:
                        links[q] = data(sub).decode("utf8", "replace")
                    except ValueError:
                        pass
    return files, links, dirs


EXTENT = re.compile(r"^\s*\d+:\s*(\d+)\.\.\s*(\d+) \|\s*\d+ :\s*(\d+)\.\.\s*(\d+) \|", re.M)


def extents(nid):
    out = subprocess.run([f"{BIN}/dump.erofs", f"--nid={nid}", "-e", IMAGE], capture_output=True, text=True, check=True).stdout
    return [tuple(map(int, m)) for m in EXTENT.findall(out)]


def span(a, b):
    return range(a // CHUNK, (b - 1) // CHUNK + 1) if b > a else ()


root = struct.unpack("<H", rd(1024 + 14, 2))[0]
packed_nid = struct.unpack("<Q", rd(1024 + 96, 8))[0]
files, links, dirs = tree(root)
packed = extents(packed_nid)
starts = [e[0] for e in packed]


def in_packed(at, n):
    # With the extent on either side: the kernel fills whole pages, and those
    # at an extent's ends hold a bit of the next one.
    first, last = bisect.bisect_right(starts, at) - 1, bisect.bisect_left(starts, at + n)
    return set().union(*(span(*e[2:]) for e in packed[max(0, first - 1):last + 1]))


def chunks(nid):
    i = inode(nid)
    out = {nid * 32 // CHUNK}
    if not i["size"]:
        return out
    if i["layout"] in (0, 2):
        if i["block"] != 0xffffffff:
            out.update(span(i["block"] * 4096, i["block"] * 4096 + (i["size"] if i["layout"] == 0 else i["size"] // 4096 * 4096)))
        return out
    head = struct.unpack("<Q", rd((i["end"] + 7) & ~7, 8))[0]
    if head >> 63:
        return out | in_packed(head & (1 << 63) - 1, i["size"])
    own = 0
    for _, b, p, q in extents(nid):
        if q > p:
            out.update(span(p, q))
            own = max(own, b)
    return out | (in_packed(head & 0xffffffff, i["size"] - own) if own < i["size"] else set())


def resolve(p):
    for _ in range(12):
        parts = p.split("/")
        for i in range(2, len(parts) + 1):
            q = "/".join(parts[:i])
            if q in links:
                t = links[q]
                p = os.path.normpath(t if t.startswith("/") else f"{os.path.dirname(q)}/{t}") + "".join("/" + x for x in parts[i:])
                break
        else:
            return p
    return p


tmp = tempfile.TemporaryDirectory()
info = f"{tmp.name}/dpkg"
subprocess.run([f"{BIN}/fsck.erofs", f"--extract={info}", "--path=/var/lib/dpkg", IMAGE], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
depends, provides, essential = {}, {}, []
for b in open(f"{info}/status", errors="replace").read().split("\n\n"):
    d = dict(re.findall(r"^([\w-]+): (.*)$", b, re.M))
    if "ok installed" not in d.get("Status", ""):
        continue
    name = d["Package"]
    bare = lambda s: re.sub(r"[\s(:].*", "", s.strip())
    depends[name] = [[bare(x) for x in g.split("|")] for k in ("Depends", "Pre-Depends") + ("Recommends",) * name.startswith("lib") for g in d.get(k, "").split(",") if g.strip()]
    for v in d.get("Provides", "").split(","):
        provides.setdefault(bare(v), name)
    if d.get("Essential") == "yes" or d.get("Priority") == "required":
        essential.append(name)


def closure(names):
    seen, todo = set(), list(names)
    while todo:
        p = todo.pop()
        p = p if p in depends else provides.get(p)
        if not p or p in seen:
            continue
        seen.add(p)
        for alt in depends[p]:
            todo += [a for a in alt if a in depends or a in provides][:1]
    return seen


of_package = {}
for p in depends:
    paths = {x for l in glob.glob(f"{info}/info/{p}.list") + glob.glob(f"{info}/info/{p}:*.list") for x in open(l, errors="replace").read().split("\n") if x and not SKIP.search(x)}
    of_package[p] = {q for q in map(resolve, paths) if q in files}
# What no package lists was made when the image was built: the loader's, fonts',
# icons', MIME and locale databases. All of it but the package managers'.
made = set(files) - set().union(*of_package.values())
made = {q for q in made if not SKIP.search(q) and not re.match(r"/var/(lib/(dpkg|swcatalog|apt|man-db|systemd|ucf)|cache/(man|swcatalog|debconf|apt))/", q)}


def with_dirs(paths):
    out = {files[q] for q in paths}
    for q in paths:
        while q:
            q = q.rpartition("/")[0]
            out.add(dirs[q])
    return out


of_package = {p: with_dirs(q) for p, q in of_package.items()}
made = with_dirs(made)
nids = sorted(made.union(*of_package.values()))
with ThreadPoolExecutor(os.cpu_count()) as ex:
    # One handle is shared: read under the main thread's turn, extents in parallel.
    import threading
    lock = threading.Lock()
    plain = rd
    def rd(at, n):  # noqa: F811
        with lock:
            return plain(at, n)
    where = dict(zip(nids, ex.map(chunks, nids)))


def of(names):
    return set().union(*(where[n] for p in closure(names) for n in of_package[p]), set())


# Libraries that a program loads by itself (dlopen) are in no dependency: one
# that a start read at least half of is taken whole.
libs = [where[files[q]] for q in files if ".so" in q and files[q] in where]


def whole(seen):
    return seen.union(*(w for w in libs if len(w & seen) * 2 >= len(w)))


def parse(line):
    id, *rs = line.split(" ")
    out = set()
    for r in rs:
        a, _, n = r.partition(".")
        out.update(range(int(a, 36), int(a, 36) + (int(n, 36) if n else 1)))
    return id, out


def b36(n):
    s = ""
    while n or not s:
        n, d = divmod(n, 36)
        s = DIGITS[d] + s
    return s


def line(id, s):
    runs = []
    for c in sorted(s):
        if runs and c - runs[-1][1] <= GAP:
            runs[-1][1] = c + 1
        else:
            runs.append([c, c + 1])
    return id + " " + " ".join(b36(a) + ("." + b36(b - a) if b - a > 1 else "") for a, b in runs)


apps = json.load(open(APPS))
identity, *seen = open(f"{HERE}/reads.txt").read().strip().split("\n")
seen = dict(map(parse, seen))
last = (os.path.getsize(IMAGE) - 1) // CHUNK
base = whole(seen["boot"]) | of([*essential, "sudo", "dbus", "bash", *FONTS]) | {0, last}.union(*(where[n] for n in made))
print(identity)
print(line("base", base))
for id in sorted(apps):
    names, s = apps[id].get("p", []), seen.get(id, set())
    # Not what downloads itself (curl among its packages), is a website, or is not in the image.
    if (names or s) and "curl" not in names and not apps[id].get("web") and all(p in depends or p in provides for p in names):
        need = (whole(s) | of(names)) - base
        print(line(id, need))
        print(id, (len(need) + len(base)) // 4, "MiB with the base", file=sys.stderr)
