#!/bin/bash
# SPDX-License-Identifier: GPL-2.0-or-later
# Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
# vpn.sh FILE.ovpn (as root): connect with OpenVPN over TCP (the page's
# network has no UDP but DNS) and send what the page's server cannot reach,
# the sites behind Cloudflare, through it (dns.py). ALL=1: everything.
# LOGIN: a file with the user name and the password, deleted once it is read.
here=$(cd "$(dirname "$0")" && pwd); R=/run/kwvpn; ME=192.168.241.1
die() { echo "$*" >&2; exit 1; }
if [ "$1" = up ]; then
	# Called by openvpn: the interface, the address and what the server pushed are in the environment
	for i in $(seq 30); do v=foreign_option_$i; case ${!v} in "dhcp-option DNS "*) dns=${!v##* }; break ;; esac; done
	dns=${dns:-1.1.1.1}
	ip route replace "$dns" dev "$dev"
	if [ "$ALL" = 1 ]; then
		read -r _ _ gw _ if _ < <(ip route show default | head -1)
		ip route replace "$trusted_ip" via "$gw" dev "$if"
		ip route replace 0.0.0.0/1 dev "$dev"; ip route replace 128.0.0.0/1 dev "$dev"
	else
		python3 "$here/dns.py" ranges | while read -r n; do ip route replace "$n" dev "$dev"; done
	fi
	# UDP (calls), which the page's network has none of, goes through it whatever its address;
	# but for the page's stand-in addresses, where it fails at once as before
	ip route replace default dev "$dev" table 241
	ip rule add pref 2400 to 198.18.0.0/15 lookup main; ip rule add pref 2401 to 198.51.100.0/24 lookup main
	ip rule add pref 2402 to "$(cat $R/page)" lookup main; ip rule add pref 2403 ipproto udp lookup 241
	# Android and other guests behind this machine
	nft -f - 2>/dev/null <<P
table ip kwvpn {
	chain post { type nat hook postrouting priority srcnat; oifname "$dev" masquerade; }
}
P
	kill "$(cat $R/dns 2>/dev/null)" 2>/dev/null
	setsid python3 "$here/dns.py" $ME "$(cat $R/page)" "$dns" </dev/null >/dev/null 2>&1 & echo $! > $R/dns
	sleep 1; echo "nameserver $ME" > /etc/resolv.conf
	printf '\nConnected. %s. Ctrl-C disconnects.\n' "$([ "$ALL" = 1 ] && echo "Everything goes through the VPN" || echo "Sites behind Cloudflare (Discord, ChatGPT, Canva...) go through the VPN, the rest as before")"
	exit 0
fi
[ "$(id -u)" = 0 ] || die "run it as root"
[ -f "$1" ] || die "usage: vpn.sh FILE.ovpn"
grep -qiE '^[[:space:]]*(proto[[:space:]]+tcp|remote[[:space:]].*[[:space:]]tcp)' "$1" || die "This file is for UDP, which this network does not have. Download the one for TCP"
if [ -e $R/pid ] && kill -0 "$(cat $R/pid)" 2>/dev/null; then die "The VPN runs already"; fi
mkdir -p -m 700 $R; [ -e $R/resolv ] || cp -L /etc/resolv.conf $R/resolv
awk '/^nameserver/ { print $2; exit }' $R/resolv > $R/page
ip addr replace $ME/32 dev lo
[ -c /dev/net/tun ] || { mkdir -p /dev/net; mknod /dev/net/tun c 10 200; }
end() {
	kill "$(cat $R/dns 2>/dev/null)" 2>/dev/null
	for i in 2400 2401 2402 2403; do ip rule del pref $i 2>/dev/null; done
	ip route flush table 241 2>/dev/null; ip route show | awk '/ via .* dev eth0 *$/ && !/^default/ { print $1 }' | while read -r n; do ip route del "$n"; done
	nft delete table ip kwvpn 2>/dev/null
	cat $R/resolv > /etc/resolv.conf; ip addr del $ME/32 dev lo 2>/dev/null; rm -rf $R; echo "Disconnected"
}
trap end EXIT; trap 'kill -TERM $vpn 2>/dev/null' INT TERM HUP
# Without the file's own scripts, routes and DNS: this one sets them
grep -viE '^[[:space:]]*(up|down|route-up|script-security|redirect-gateway|update-resolv-conf|user|group|daemon|log|block-outside-dns)\b' "$1" > $R/conf
login=(); if [ -s "$LOGIN" ]; then cp "$LOGIN" $R/login; rm -f "$LOGIN"; login=(--auth-user-pass $R/login); fi
openvpn --config $R/conf --route-noexec --script-security 2 --up "$here/vpn.sh up" --setenv ALL "${ALL:-0}" "${login[@]}" --writepid $R/pid --connect-retry 3 20 --connect-timeout 30 --verb 1 --mute-replay-warnings \
	> >(trap "" INT HUP; grep --line-buffered -vE "WARNING|NOTE|Note:|DCO|library versions|net_|link (local|remote)|Preserving") 2>&1 < /dev/null & vpn=$!
while kill -0 $vpn 2>/dev/null; do wait $vpn; done
