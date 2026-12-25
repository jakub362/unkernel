#!/bin/bash
# SPDX-License-Identifier: GPL-2.0-or-later
# Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
# connect.sh: the VPN app. Takes the newest .ovpn file from ~/Downloads (kept
# in ~/.config/kwvpn), asks for its user name and password, and runs vpn.sh.
# ALL=1: everything through the VPN.
cd "$(dirname "$0")" || exit 1
D=~/.config/kwvpn; mkdir -p -m 700 $D; umask 077; L=/dev/shm/kwvpn-login.$$; trap 'rm -f $L' EXIT
b=$'\e[1m' n=$'\e[0m' told=
tcp() { grep -qiE '^[[:space:]]*(proto[[:space:]]+tcp|remote[[:space:]].*[[:space:]]tcp)' "$1"; }
while :; do
	new=$(find ~/Downloads -maxdepth 1 -iname '*.ovpn' -printf '%T@ %p\n' 2>/dev/null | sort -rn | head -1 | cut -d' ' -f2-)
	if [ -n "$new" ] && [ -s "$new" ]; then
		if tcp "$new"; then mv "$new" $D/config.ovpn; echo "Using $(basename "$new")"; rm -f $D/login
		else echo "$(basename "$new") is for UDP, which cannot work here. Download it again with TCP chosen"; mv "$new" "$new.udp"; fi
	fi
	[ ! -s $D/config.ovpn ] || break
	[ -n "$told" ] || cat <<T
${b}A VPN for the sites this page cannot reach by itself (Discord, ChatGPT, Canva...)${n}

Proton VPN is free and takes no card:

  1. Open ${b}https://account.protonvpn.com/downloads${n} and sign in or make an account
     (in Chromium here, or in your own browser)
  2. OpenVPN configuration files: platform ${b}Linux${n}, protocol ${b}TCP${n},
     Free server configs, and download one (Poland or the Netherlands are near)
  3. If you did it in your own browser, drop the .ovpn file on this page. On a
     phone: the arrow at the top right, then ${b}Send files${n}

Any other VPN's .ovpn file for TCP works too. Waiting for the file...
T
	told=1; sleep 2
done
while :; do
	if [ -s $D/login ]; then cp $D/login $L
	elif grep -qE '^[[:space:]]*auth-user-pass' $D/config.ovpn; then
		echo; echo "The ${b}OpenVPN / IKEv2${n} user name and password: not your Proton password, but the"
		echo "pair at account.protonvpn.com, Account. Paste with Ctrl+Shift+V, or with Paste under this window on a phone."
		read -rp "User name: " u || exit; read -rsp "Password (it stays hidden): " p || exit; echo
		read -rp "Remember them on this device? Not on a shared one [y/N] " r
		printf '%s\n%s\n' "$u" "$p" > $L; unset u p; [[ $r != [yY]* ]] || cp $L $D/login
	fi
	echo "Connecting..."
	sudo ALL="${ALL:-0}" LOGIN=$L ./vpn.sh $D/config.ovpn 2>&1 | (trap '' INT HUP; tee $L.log)
	bad=$(grep -c AUTH_FAILED $L.log); rm -f $L $L.log
	[ "$bad" != 0 ] || break
	rm -f $D/login; echo "${b}The server refused that user name and password.${n}"
done
