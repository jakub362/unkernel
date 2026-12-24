#!/bin/bash
# SPDX-License-Identifier: GPL-2.0-or-later
# Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
# build.sh SYSTEM_IMG VENDOR_IMG OUT_DIR (as root): android.erofs, from
# Waydroid's arm64_only images (ota.waydro.id: lineage-20.0 VANILLA system and
# MAINLINE vendor; the arm64 ones have a 32-bit media server, and kwemu runs
# AArch64 programs only), merged: no sensors and no camera, audioserver loads
# the audio HAL itself, and a service that fails does not stop the start.
set -e
here=$(cd "$(dirname "$0")" && pwd); out=$(cd "$3" && pwd); s=$out/s v=$out/v t=$out/tree
mkfs=${MKFS_EROFS:-$here/../../vendor/toolchain/erofs-utils/bin/mkfs.erofs}
mkdir -p "$s" "$v"; rm -rf "$t"; mkdir "$t"
mount -o loop,ro "$1" "$s"; mount -o loop,ro "$2" "$v"; trap 'umount "$s" "$v"' EXIT
rsync -aH --exclude /vendor --exclude lost+found "$s/" "$t/"
mkdir "$t/vendor"; rsync -aH --exclude lost+found "$v/" "$t/vendor/"
awk '/^(service|on) /{skip = /^service vendor\.(audio-hal|camera-provider)/} !skip' "$s/system/etc/init/init.waydroid.rc" > "$t/system/etc/init/init.waydroid.rc"
cd "$t"
grep -rl reboot_on_failure system/etc/init vendor/etc/init | xargs sed -i '/reboot_on_failure/d'
# The tethering offload programs: this kernel's verifier refuses one, and
# bpfloader stops there, before netd's, without which removing an app ends Android
rm -f system/apex/com.android.tethering/etc/bpf/{offload,test}.o
rm -f vendor/etc/init/android.hardware.{audio.service,camera.provider@2.7-external-service,sensors@1.0-service.waydroid}.rc
python3 - <<'P'
import glob, re
for f in ["vendor/etc/vintf/manifest.xml"] + glob.glob("vendor/etc/vintf/manifest/*.xml"):
    s = open(f).read()
    n = re.sub(r"\s*<hal\b(?:(?!</hal>).)*?<name>android\.hardware\.(sensors|camera\.provider|media\.omx)</name>.*?</hal>", "", s, flags=re.S)
    n = re.sub(r"(<name>android\.hardware\.audio(?:\.effect)?</name>\s*)<transport>hwbinder</transport>", r'\1<transport arch="32+64">passthrough</transport>', n)
    if n != s:
        open(f, "w").write(n)
P
# What the audio HAL links, where a library loaded from the vendor's may look
for l in libaudioutils libbinder libfmq libmedia_helper libspeexresampler libtinyxml2; do cp system/apex/com.android.vndk.current/lib64/$l.so vendor/lib64/; done
# What a first start would make: seed.sh
[ -z "${SEED:-}" ] || install -D -m 600 "$SEED" kw/data.tar
rm -rf system/product/app/{Aperture,ApertureLensLauncher,Recorder} system/system_ext/priv-app/Seedvault
"$mkfs" --quiet -L kwandroid -U 6b776b77-616e-4472-8f69-640000000013 -zzstd,level=5 -C131072 -Efragments -x-1 -T0 "$out/android.erofs" "$t"
ls -l "$out/android.erofs"
