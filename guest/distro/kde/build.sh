#!/bin/bash
# SPDX-License-Identifier: GPL-2.0-or-later
# Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
# The KDE image: Debian trixie with KDE Plasma, its applications, LibreOffice,
# Firefox and games installed, so that the page's KDE Plasma app starts
# without an install.
#
#   sudo guest/distro/kde/build.sh          vendor/build/distro/kde.erofs
#
#   KW_KDE_ROOT=DIR   the root tree (default vendor/build/distro/kde-root).
#                     It is kept: with DIR.packages next to it, a later run
#                     skips debootstrap and the packages.
#   KW_KDE_SNAPSHOT=20261220T000000Z
#                     take the packages from snapshot.debian.org at that date
#                     (default: deb.debian.org as it is now).
#   KW_WLANDR=FILE    the Wayland relay, instead of the pinned release.
#
# Unlike the Debian image (guest/distro/debian/build.sh) it is made with
# debootstrap and apt in a chroot: that needs root, debootstrap and, on a
# host that is not arm64, qemu-user with binfmt_misc (the F flag). The
# result depends on the day it is built, and has no boot-files list: a boot
# reads it lazily.
#
# Everything else is the Debian image's: PID 1 (kw-init with sysv-rc; the
# system bus and elogind are its services), sudo without a password, the
# user "user". The page takes the name "kde" for Debian (web/src/config.ts
# distroFamily()).
#
# This script runs as root, so it deletes nothing in the tree by pattern:
# what the image does not need is left out by mkfs.erofs (exclude, below).
set -euo pipefail
. "$(cd "$(dirname "$0")/../../.." && pwd)/guest/lib/env.sh"
. "$guest/lib/stage.sh"
. "$guest/distro/debian/pins.sh"
umask 022
here="$guest/distro/kde"
debian="$guest/distro/debian"
out="$(realpath -m "${KW_DISTRO_OUT:-$build/distro}")"
stage="$(realpath -m "${KW_KDE_ROOT:-$out/kde-root}")"
[ "$(id -u)" = 0 ] || { echo "kde: needs root (chroot, owners)" >&2; exit 1; }
[ "$stage" != / ] || { echo "kde: KW_KDE_ROOT is /" >&2; exit 1; }
mkdir -p "$out"

unmount() {
	local m
	for m in dev proc sys; do ! mountpoint -q "$stage/$m" || umount "$stage/$m"; done
}
trap unmount EXIT
in_root() {
	chroot "$stage" /usr/bin/env -i PATH=/usr/sbin:/usr/bin HOME=/root LC_ALL=C.UTF-8 DEBIAN_FRONTEND=noninteractive "$@"
}

# --- the packages ---------------------------------------------------------------
if [ ! -e "$stage.packages" ]; then
	[ ! -e "$stage" ] || { echo "kde: $stage is there but not finished: remove it, then run this again" >&2; exit 1; }
	mirror=http://deb.debian.org/debian security=http://deb.debian.org/debian-security
	if [ -n "${KW_KDE_SNAPSHOT:-}" ]; then
		mirror=http://snapshot.debian.org/archive/debian/$KW_KDE_SNAPSHOT
		security=http://snapshot.debian.org/archive/debian-security/$KW_KDE_SNAPSHOT
	fi
	debootstrap --arch=arm64 --variant=minbase trixie "$stage" "$mirror"
	for m in dev proc sys; do mount --bind "/$m" "$stage/$m"; done
	cp /etc/resolv.conf "$stage/etc/resolv.conf"
	# No service starts in the chroot; kw-init's pin keeps systemd-sysv out.
	printf '#!/bin/sh\nexit 101\n' > "$stage/usr/sbin/policy-rc.d"
	chmod 755 "$stage/usr/sbin/policy-rc.d"
	install_tree "$debian/rootfs/etc/apt" "$stage/etc/apt"
	printf 'deb %s trixie main\ndeb %s trixie-updates main\ndeb %s trixie-security main\n' \
		"$mirror" "$mirror" "$security" > "$stage/etc/apt/sources.list"
	in_root apt-get -o Acquire::Check-Valid-Until=false update -q
	in_root apt-get install -y -q $(grep -v '^#' "$here/packages.txt")
	# Nothing older than what the security suite has.
	in_root apt-get full-upgrade -y -q
	touch "$stage.packages"
fi
unmount

# --- the system -------------------------------------------------------------------
echo kde > "$stage/usr/lib/kw-distro"
echo unkernel > "$stage/etc/hostname"
printf '127.0.0.1\tlocalhost\n127.0.1.1\tunkernel\n::1\tlocalhost ip6-localhost ip6-loopback\n' > "$stage/etc/hosts"
: > "$stage/etc/apt/sources.list"
cat > "$stage/etc/apt/sources.list.d/debian.sources" <<'EOF'
Types: deb
URIs: http://deb.debian.org/debian
Suites: trixie trixie-updates
Components: main
Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg

Types: deb
URIs: http://deb.debian.org/debian-security
Suites: trixie-security
Components: main
Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg
EOF
# DNS comes with the DHCP lease, the machine id from kw-init (one per machine).
: > "$stage/etc/resolv.conf"
: > "$stage/etc/machine-id"
install_tree "$debian/rootfs" "$stage"
install_tree "$here/rootfs" "$stage"
chmod 440 "$stage/etc/sudoers.d/kw-user"
install_common "$stage"

mkdir -p "$stage/usr/lib/kw"
if [ -n "${KW_WLANDR:-}" ]; then
	cp "$KW_WLANDR" "$stage/usr/lib/kw/wlandr"
else
	fetch_verified "$WLANDR_URL" "$dl/$WLANDR_TARBALL" "$WLANDR_SHA256"
	tar -xzf "$dl/$WLANDR_TARBALL" -O wlandr > "$stage/usr/lib/kw/wlandr"
fi
fetch_verified "$XWS_URL" "$dl/$XWS_RPM" "$XWS_SHA256"
python3 -I "$debian/tools/rpmfile.py" "$dl/$XWS_RPM" ./usr/bin/xwayland-satellite > "$stage/usr/lib/kw/xwayland-satellite"
chmod 755 "$stage/usr/lib/kw/wlandr" "$stage/usr/lib/kw/xwayland-satellite"

grep -q '^input:' "$stage/etc/group" || in_root addgroup --system --quiet input
grep -q '^user:' "$stage/etc/passwd" || install_user "$stage" /bin/bash
for g in sudo audio video input users; do in_root usermod -a -G "$g" user; done
chown -R 1000:1000 "$stage/home/user"
grep -q /usr/lib/kw/shrc "$stage/etc/bash.bashrc" ||
	printf '\n%s\n%s\n' '# unkernel: the kw profile files in interactive shells that are not login shells too' \
		'[ -r /usr/lib/kw/shrc ] && . /usr/lib/kw/shrc' >> "$stage/etc/bash.bashrc"
if [ ! -e "$stage/usr/lib/locale/locale-archive" ]; then
	printf 'en_US.UTF-8 UTF-8\npl_PL.UTF-8 UTF-8\n' > "$stage/etc/locale.gen"
	in_root locale-gen
fi

# KDE's settings migrations (kconf_update), which every first start would run
# (a minute of scripts in the guest): their record for a new user, as the
# system's default. A file's ctime in it is its mtime, as erofs has it.
if [ ! -e "$stage/etc/xdg/kconf_updaterc" ]; then
	mkdir -p "$stage/var/tmp/kconf"
	in_root HOME=/var/tmp/kconf QT_QPA_PLATFORM=offscreen dbus-run-session /usr/lib/aarch64-linux-gnu/libexec/kf6/kconf_update
	awk -F= '/^\[/ { if (g != "") print g; g = $0; next }
		/^ctime=/ { next }
		/^mtime=/ { print g; g = ""; print "ctime=" $2; print "mtime=" $2; print d; d = ""; next }
		/^done=/ { d = $0; next }
		{ if ($0 != "" || g == "") print }' "$stage/var/tmp/kconf/.config/kconf_updaterc" > "$stage/etc/xdg/kconf_updaterc"
fi

# --- the image -----------------------------------------------------------------------
# What stays out: documentation (but the copyright files), messages in
# languages other than English and Polish, and what apt, the maintainer
# scripts and the chroot leave behind. apt-get update fetches the lists again.
exclude=(
	'^usr/share/doc/.*/(changelog|NEWS|README|TODO|AUTHORS|FAQ|examples|html)[^/]*$'
	'^usr/share/(man|info|gtk-doc|lintian|doc-base)/.+'
	'^usr/share/doc/HTML/.+'
	'^usr/share/locale/([a-df-oq-z]|e[^n]|p[^l])[^/]*$'
	'^var/lib/apt/lists/[^/]*_[^/]*$' '^var/cache/apt/.*\.(bin|deb)$'
	'^var/cache/debconf/.*-old$' '^var/lib/dpkg/.*-old$'
	'^var/log/.+' '^(tmp|run|root|var/tmp)/.+' '^(dev|proc|sys)/.+'
	'^var/lib/dbus/machine-id$' '^usr/sbin/policy-rc\.d$'
	# PipeWire (some desktops' dependency) as ALSA's default: it does not run
	# here, and every ALSA program would have no sound.
	'^etc/alsa/conf\.d/.*pipewire.*'
	# Services: the system bus and elogind only. The page's network is the kw
	# layer's (DHCP), not NetworkManager's, and nothing listens for others.
	'^etc/rc2\.d/S[0-9]+([^de0-9][^/]*|d[^b][^/]*|e[^l][^/]*)$'
)
id=kde-$(date -u +%Y%m%d)-$(cd "$stage" && {
	find . -xdev ! -path ./usr/lib/kw-image -printf '%p %y %m %U:%G %s %l\n' | sort
	cat var/lib/dpkg/status usr/lib/kw/wlandr
} | sha256sum | cut -c1-16)
echo "$id" > "$stage/usr/lib/kw-image"
uuid=$(printf '%s' "$id" | sha256sum | sed -E 's/^(.{8})(.{4}).(.{3}).(.{3})(.{12}).*/\1-\2-4\3-8\4-\5/')
bin=$("$guest/tools/erofs-utils.sh")
# Owners and modes are the tree's own (root made it): no tar stream
# (guest/lib/image.sh) in between.
"$bin/mkfs.erofs" --quiet -L kwroot -U "$uuid" "-z${KW_EROFS_COMPRESS:-zstd,level=5}" -C131072 -Efragments \
	"${exclude[@]/#/--exclude-regex=}" "$out/kde.erofs.tmp" "$stage"
"$bin/fsck.erofs" "$out/kde.erofs.tmp" >/dev/null
mv "$out/kde.erofs.tmp" "$out/kde.erofs"
echo "$id" > "$out/kde.id"
ls -l "$out/kde.erofs"
