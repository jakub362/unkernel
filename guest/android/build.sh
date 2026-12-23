#!/bin/bash
# SPDX-License-Identifier: GPL-2.0-or-later
# Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
# build.sh SYSTEM_IMG VENDOR_IMG OUT_DIR (as root): android.erofs, from
# Waydroid's arm64 images (ota.waydro.id: lineage-20.0 VANILLA system and
# MAINLINE vendor), merged and made to fit an emulator that runs AArch64
# programs only: one zygote, no 32-bit files and services, no sensors,
# audioserver loads the 64-bit audio HAL itself (its service is a 32-bit
# program), and a service that fails does not stop the start.
set -e
here=$(cd "$(dirname "$0")" && pwd); out=$(cd "$3" && pwd); s=$out/s v=$out/v t=$out/tree
mkfs=${MKFS_EROFS:-$here/../../vendor/toolchain/erofs-utils/bin/mkfs.erofs}
mkdir -p "$s" "$v"; rm -rf "$t"; mkdir "$t"
mount -o loop,ro "$1" "$s"; mount -o loop,ro "$2" "$v"; trap 'umount "$s" "$v"' EXIT
rsync -aH --exclude /system/lib/ --exclude '/system/apex/*/lib/' --exclude /vendor --exclude lost+found --exclude '*32' --exclude /system/bin/linker --exclude /system/bin/bootstrap/linker "$s/" "$t/"
mkdir "$t/vendor"; rsync -aH --exclude lost+found --exclude /lib/ "$v/" "$t/vendor/"
awk '/^service zygote_secondary/{exit} {print}' "$s/system/etc/init/hw/init.zygote64_32.rc" > "$t/system/etc/init/hw/init.zygote64.rc"
awk '/^(service|on) /{skip = /^service vendor\.(audio-hal|camera-provider)/} !skip' "$s/system/etc/init/init.waydroid.rc" > "$t/system/etc/init/init.waydroid.rc"
cd "$t"
sed -i -e 's/,armeabi-v7a,armeabi//' -e 's/abilist32=.*/abilist32=/' -e 's/^ro.zygote=.*/ro.zygote=zygote64/' system/build.prop vendor/build.prop vendor/odm/etc/build.prop vendor/odm_dlkm/etc/build.prop
grep -rl reboot_on_failure system/etc/init vendor/etc/init | xargs sed -i '/reboot_on_failure/d'
rm -f system/etc/init/{drmserver,mediaserver}.rc vendor/etc/init/android.hardware.{audio.service,camera.provider@2.7-external-service,cas@1.2-service,media.omx@1.0-service,sensors@1.0-service.waydroid}.rc
python3 - <<'P'
import glob, re
for f in ["vendor/etc/vintf/manifest.xml"] + glob.glob("vendor/etc/vintf/manifest/*.xml"):
    s = open(f).read()
    n = re.sub(r"\s*<hal\b(?:(?!</hal>).)*?<name>android\.hardware\.(sensors|camera\.provider|cas|media\.omx)</name>.*?</hal>", "", s, flags=re.S)
    n = re.sub(r"(<name>android\.hardware\.audio(?:\.effect)?</name>\s*)<transport>hwbinder</transport>", r'\1<transport arch="32+64">passthrough</transport>', n)
    if n != s:
        open(f, "w").write(n)
P
# What the audio HAL links, where a library loaded from the vendor's may look
for l in libaudioutils libbinder libfmq libmedia_helper libspeexresampler libtinyxml2; do cp system/apex/com.android.vndk.current/lib64/$l.so vendor/lib64/; done
rm -rf system/product/app/{Aperture,ApertureLensLauncher,Recorder} system/system_ext/priv-app/Seedvault
find . -depth -type d -name arm -exec rm -rf {} +
"$mkfs" --quiet -L kwandroid -U 6b776b77-616e-4472-8f69-640000000013 -zzstd,level=5 -C131072 -Efragments -x-1 -T0 "$out/android.erofs" "$t"
ls -l "$out/android.erofs"
