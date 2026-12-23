# SPDX-License-Identifier: GPL-2.0-or-later
# Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
# in the system root, with vendor mounted: no sensors, and none of the 32-bit HALs
python3 - <<'P'
import re,glob
for f in ["vendor/etc/vintf/manifest.xml"]+glob.glob("vendor/etc/vintf/manifest/*.xml"):
    s=open(f).read()
    n=re.sub(r"\s*<hal\b(?:(?!</hal>).)*?<name>android\.hardware\.(sensors|camera\.provider|cas|media\.omx)</name>.*?</hal>","",s,flags=re.S)
    # audioserver loads the 64-bit audio HAL itself: the service that would is a 32-bit program
    n=re.sub(r"(<name>android\.hardware\.audio(?:\.effect)?</name>\s*)<transport>hwbinder</transport>", r'\1<transport arch="32+64">passthrough</transport>', n)
    if n!=s: open(f,"w").write(n); print("edited",f)
P
rm -f vendor/etc/init/android.hardware.sensors*.rc
sed -i -e 's/,armeabi-v7a,armeabi//' -e 's/abilist32=.*/abilist32=/' vendor/odm/etc/build.prop vendor/odm_dlkm/etc/build.prop
for l in $(cat /mnt/g/audio-libs); do cp system/apex/com.android.vndk.current/lib64/$l vendor/lib64/; done
