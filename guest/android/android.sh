#!/bin/bash
# SPDX-License-Identifier: GPL-2.0-or-later
# Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
# Android 13 (Waydroid's images) without LXC: a root from wdb (system) and wdc (vendor), an own set of namespaces, /init.
sysctl -qw kernel.printk_devkmsg=on
R=/run/android; mkdir -p $R/{sys,ven,ov,root,bfs}
S=${S:-/dev/wdb} V=${V:-/dev/wdc}
mount -o ro $S $R/sys && mount -o ro $V $R/ven || exit 1
mount -t tmpfs -o size=1500m,mode=755 tmpfs $R/ov; mkdir -p $R/ov/{su,sw,vu,vw,data}
sed -e 's/,armeabi-v7a,armeabi//' -e 's/abilist32=.*/abilist32=/' -e 's/^ro.zygote=.*/ro.zygote=zygote64/' $R/sys/system/build.prop > /tmp/s.prop
sed -e 's/,armeabi-v7a,armeabi//' -e 's/abilist32=.*/abilist32=/' $R/ven/build.prop -e 's/^ro.zygote=.*/ro.zygote=zygote64/' > /tmp/v.prop
mount -t overlay overlay -o lowerdir=$R/sys,upperdir=$R/ov/su,workdir=$R/ov/sw $R/root || exit 1
cd $R/root
cat /tmp/s.prop > system/build.prop
awk '/^service zygote_secondary/{exit} {print}' $R/sys/system/etc/init/hw/init.zygote64_32.rc > system/etc/init/hw/init.zygote64.rc
[ -f /mnt/g/system-edits.sh ] && . /mnt/g/system-edits.sh
mount -t overlay overlay -o lowerdir=$R/ven,upperdir=$R/ov/vu,workdir=$R/ov/vw vendor || exit 1
cat /tmp/v.prop > vendor/build.prop
grep -rl reboot_on_failure vendor/etc/init | xargs sed -i '/reboot_on_failure/d'
[ ! -f /mnt/g/vendor-edits.sh ] || . /mnt/g/vendor-edits.sh
rm -f vendor/etc/init/{android.hardware.audio.service,android.hardware.camera.provider@2.7-external-service,android.hardware.cas@1.2-service,android.hardware.media.omx@1.0-service}.rc
cat > vendor/waydroid.prop <<P
sys.use_memfd=true
ro.hw_timeout_multiplier=${TMO:-20}
debug.sf.nobootanimation=1
dalvik.vm.dex2oat64.enabled=true
ro.config.low_ram=false
persist.device_config.runtime_native.usap_pool_enabled=false
debug.hwui.renderer=skiagl
ro.adb.secure=1
ro.debuggable=0
ro.hardware.gralloc=default
ro.hardware.egl=${EGL:-angle}
${VK:-ro.hardware.vulkan=pastel}
debug.stagefright.ccodec=0
ro.hardware.camera=v4l2
ro.opengles.version=196610
waydroid.tools_version=1.5
waydroid.updater.disabled=true
ro.vndk.lite=true
waydroid.host.uid=1000
waydroid.host.gid=1000
waydroid.host.user=user
waydroid.xdg_runtime_dir=/run/xdg
waydroid.wayland_display=wayland-0
waydroid.host_data_path=/data
ro.sf.lcd_density=160
persist.waydroid.width=${W:-854}
persist.waydroid.height=${H:-480}
P
mount -t tmpfs -o nosuid,mode=755 tmpfs dev; mkdir -p dev/pts dev/dri dev/dma_heap dev/net
n() { mknod -m 666 dev/$1 $2 $3 $4; }
n null c 1 3; n zero c 1 5; n full c 1 7; n tty c 5 0; n fuse c 10 229;
for f in /dev/dma_heap/* /dev/dri/*; do [ -c $f ] && cp -a $f dev/${f#/dev/} && chmod 666 dev/${f#/dev/}; done
cp -a /dev/net/tun dev/tun
mount -t binder binder $R/bfs && for b in binder hwbinder vndbinder; do [ -e $R/bfs/$b ] || /mnt/g/binder-add $R/bfs $b; chmod 666 $R/bfs/$b; touch dev/$b; mount --bind $R/bfs/$b dev/$b; done
mount -t devpts -o newinstance,mode=644,ptmxmode=666 devpts dev/pts; ln -s pts/ptmx dev/ptmx
mkdir -p $R/ov/data; mount --bind $R/ov/data data
for d in tmp var run mnt_extra; do mount -t tmpfs tmpfs $d; done
# a compositor without a screen, unless the caller has one ($WL: its socket)
if [ -z "$WL" ]; then
	mkdir -p -m 700 /tmp/wlrt; chown user:user /tmp/wlrt; mkdir -p /tmp/lw; printf '<labwc_config/>' > /tmp/lw/rc.xml
	setsid su user -s /bin/bash -c 'XDG_RUNTIME_DIR=/tmp/wlrt WLR_BACKENDS=headless WLR_LIBINPUT_NO_DEVICES=1 WLR_RENDERER=pixman exec labwc -C /tmp/lw' > /mnt/g/labwc.log 2>&1 < /dev/null &
	for i in $(seq 40); do [ -S /tmp/wlrt/wayland-0 ] && break; sleep 0.25; done
	WL=/tmp/wlrt/wayland-0
fi
mkdir -p run/xdg; touch run/xdg/wayland-0; mount --bind $WL run/xdg/wayland-0; chmod 777 $WL
cat > /tmp/in.sh <<P
mount -t proc proc $R/root/proc; mount -t sysfs -o ro sysfs $R/root/sys
hostname waydroid; ip link set lo up
exec python3 /mnt/g/pivot $R/root /init
P
unshare -m -p -n -i -u -C -f --propagation private sh /tmp/in.sh > /tmp/init.log 2>&1 &
sleep 1; echo "started"
