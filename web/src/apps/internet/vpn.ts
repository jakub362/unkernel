// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// A VPN inside this Linux, for the sites behind Cloudflare (Discord, ChatGPT,
// Canva...): a page whose Wisp server is a Worker cannot reach them, as a
// Worker may not open connections to Cloudflare's own addresses. OpenVPN over
// TCP goes through Wisp like any other connection. guest/vpn's scripts: the
// .ovpn file is the user's own (Proton VPN's is free), and only Cloudflare's
// addresses and UDP go through it, or everything (the second app).
import connect from "../../../../guest/vpn/connect.sh?raw";
import dns from "../../../../guest/vpn/dns.py?raw";
import vpnSh from "../../../../guest/vpn/vpn.sh?raw";
import type { TerminalApp } from "../types.ts";

const app = (id: string, title: string, desc: string, all: boolean): TerminalApp => ({
	id, title, desc,
	// A shield with a keyhole.
	icon: { svg: '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7.500 2.800v5.700c0 4.600-3.100 7.900-7.500 9.500-4.400-1.600-7.500-4.900-7.500-9.500V5.800Z"/><circle cx="12" cy="10.500" r="1.800"/><path d="M12 12.300v3.200"/></g>' },
	colors: all ? ["#64748b", "#1e293b"] : ["#8b5cf6", "#3b0764"],
	needs: { net: true }, terminal: "window",
	packages: { debian: ["openvpn", "iproute2", "nftables", "python3"] },
	files: { "connect.sh": { content: connect, mode: 0o755 }, "vpn.sh": { content: vpnSh, mode: 0o755 }, "dns.py": { content: dns, mode: 0o755 } },
	commands: [all ? "ALL=1 ./connect.sh" : "./connect.sh"],
});

export default app("vpn", "VPN", "Free Proton VPN or another: opens Discord, ChatGPT and other sites behind Cloudflare", false);
export const vpnAll = app("vpn-all", "VPN for everything", "All of this machine's traffic through the VPN; slower", true);
