#!/usr/bin/python3
# SPDX-License-Identifier: GPL-2.0-or-later
# Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
# dhcp.py IFACE SERVER CLIENT DNS: a DHCP server that has one address to give.
import socket, struct, sys, signal
signal.signal(signal.SIGINT, signal.SIG_DFL)
iface, server, client, dns = sys.argv[1:5]
a = socket.inet_aton
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
s.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1)
s.setsockopt(socket.SOL_SOCKET, socket.SO_BINDTODEVICE, iface.encode() + b"\0")
s.bind(("", 67))
while True:
    q = s.recv(2048)
    if len(q) < 240 or q[0] != 1:
        continue
    kind, i = 0, 240
    while i < len(q) and q[i] != 255:
        if q[i] == 0:
            i += 1
            continue
        if q[i] == 53:
            kind = q[i + 2]
        i += 2 + q[i + 1]
    if kind not in (1, 3):
        continue
    r = struct.pack("!BBBB4sHH", 2, 1, 6, 0, q[4:8], 0, 0x8000) + bytes(4) + a(client) + a(server) + bytes(4) + q[28:44] + bytes(192) + b"\x63\x82\x53\x63"
    for code, data in ((53, bytes([2 if kind == 1 else 5])), (54, a(server)), (51, struct.pack("!I", 864000)), (1, a("255.255.255.0")), (3, a(server)), (6, a(dns)), (26, struct.pack("!H", 1500))):
        r += bytes([code, len(data)]) + data
    s.sendto(r + b"\xff", ("255.255.255.255", 68))
