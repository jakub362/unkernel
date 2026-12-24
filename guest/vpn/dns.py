#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-2.0-or-later
# Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
# dns.py ADDRESS PAGE VPN: a DNS server on ADDRESS that says which way a name goes.
# The page's own DNS (PAGE) answers with stand-in addresses, which the page's
# server connects by name; the VPN's (VPN) with real ones. A name with a real
# address at Cloudflare, which that server cannot reach, gets it, and vpn.sh
# routes those through the VPN; every other name goes the page's way, which is
# faster. ALL=1 in the environment: every name through the VPN.
import ipaddress
import os
import signal
import socket
import struct
import sys
import threading

signal.signal(signal.SIGINT, signal.SIG_DFL)
HERE, PAGE, VPN = (sys.argv[1:] + ["", ""])[:3]
# www.cloudflare.com/ips-v4, 2026-12-24
CLOUDFLARE = [ipaddress.ip_network(n) for n in """173.245.48.0/20 103.21.244.0/22 103.22.200.0/22 103.31.4.0/22
141.101.64.0/18 108.162.192.0/18 190.93.240.0/20 188.114.96.0/20 197.234.240.0/22 198.41.128.0/17 162.158.0.0/15
104.16.0.0/13 104.24.0.0/14 172.64.0.0/13 131.0.72.0/22""".split()]
if HERE == "ranges":
    print("\n".join(map(str, CLOUDFLARE))); sys.exit()


def ask(server, q, wait=4):
    """The answer to q, asked twice at most."""
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        s.settimeout(wait); s.connect((server, 53))
        for last in (False, True):
            s.send(q)
            try: return s.recv(65535)
            except TimeoutError:
                if last: raise


def skip(b, i):
    while b[i]:
        if b[i] >= 192: return i + 2
        i += b[i] + 1
    return i + 1


def addresses(b):
    n, out, i = struct.unpack(">H", b[6:8])[0], [], skip(b, 12) + 4
    for _ in range(n):
        i = skip(b, i); kind, _, _, size = struct.unpack(">HHIH", b[i:i + 10]); i += 10
        if kind == 1 and size == 4: out.append(ipaddress.ip_address(b[i:i + 4]))
        i += size
    return out


def answer(q):
    end = skip(q, 12); kind = struct.unpack(">H", q[end:end + 2])[0]
    empty = q[:2] + b"\x81\x80" + q[4:6] + b"\0" * 6 + q[12:end + 4]
    if kind in (28, 65, 64): return empty  # no IPv6 here, and no HTTPS records, whose hints would go round this
    try: real = ask(VPN, q)
    except OSError: real = None
    if real and (os.environ.get("ALL") == "1" or any(a in n for a in addresses(real) for n in CLOUDFLARE)): return real
    if kind != 1 and real: return real
    return ask(PAGE, q)


s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.bind((HERE, 53))


def serve(q, who):
    try: s.sendto(answer(q), who)
    except (OSError, IndexError, struct.error): pass


while True:
    q, who = s.recvfrom(4096)
    if len(q) > 16: threading.Thread(target=serve, args=(q, who), daemon=True).start()
