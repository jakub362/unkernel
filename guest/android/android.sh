#!/bin/bash
# SPDX-License-Identifier: GPL-2.0-or-later
# Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
# android.sh: start Android (as root) from the image labelled kwandroid
# (build.sh), in namespaces of its own, and wait until it stops.
#   WL       the Wayland socket its windows go to (needed)
#   DATA     where /data stays (default /data/android/data)
#   W, H     the screen's size (default 854 480)
#   GPU=0    draw on the CPU
#   NFT      nft, with NFTLIB its libraries (default: the installed one)
# android-exec CMD runs a command in it.
here=$(cd "$(dirname "$0")" && pwd); R=/run/android; W=${W:-854} H=${H:-480} DATA=${DATA:-/data/android/data}
die() { echo "$*" >&2; exit 1; }
[ "$(id -u)" = 0 ] || die "run it as root"
grep -qw binder /proc/filesystems || die "This kernel has no binder"
[ -e /proc/sys/net/ipv6 ] || die "Android needs the kernel for several CPUs: set 2 or more in Settings, CPUs (or open the page with ?cpus=4)"
if [ -e $R/pid ] && kill -0 "$(cat $R/pid)" 2>/dev/null; then die "Android runs already"; fi
umount -R $R/root $R/bfs $R/up $R/img 2>/dev/null
mkdir -p $R/{img,up,root,bfs} "$DATA"
dev=$(blkid -L kwandroid 2>/dev/null)
[ -n "$dev" ] || for d in /dev/wd[a-z]; do [ "$(dd if=$d bs=1 skip=1088 count=9 2>/dev/null)" = kwandroid ] && dev=$d; done
[ -n "$dev" ] || die "The Android image is not attached"
sysctl -qw kernel.printk_devkmsg=on net.ipv4.ip_forward=1

mount -t erofs -o ro "$dev" $R/img || die "The Android image could not be mounted"
mount -t tmpfs -o mode=755 tmpfs $R/up; mkdir $R/up/{u,w}
mount -t overlay overlay -o lowerdir=$R/img,upperdir=$R/up/u,workdir=$R/up/w $R/root || die "overlay"
# The first start: /data as another first start left it (seed.sh), with the stores
if [ -f $R/img/kw/data.tar ] && [ -z "$(ls -A "$DATA")" ]; then
	echo "Preparing Android's data"
	if tar -xpf $R/img/kw/data.tar --numeric-owner -C "$DATA"; then
		for m in .fdroid .aurora; do touch "$here/$m"; chown --reference="$here" "$here/$m"; done
	else
		rm -rf "$DATA"; mkdir -p "$DATA" # it makes its own
	fi
fi
cd $R/root
# The page's GPU (virgl on virtio-gpu, OpenGL ES 3.0), or SwiftShader on the CPU (GPU=0)
node=$(ls /dev/dri/renderD* 2>/dev/null | head -1)
if [ -n "$node" ] && [ "${GPU:-1}" != 0 ]; then
	gfx="ro.hardware.gralloc=${GRALLOC:-gbm}
gralloc.gbm.device=$node
ro.hardware.egl=mesa"
else
	gfx="ro.hardware.gralloc=default
ro.hardware.egl=angle
ro.hardware.vulkan=pastel"
fi
cat > vendor/waydroid.prop <<P
sys.use_memfd=true
ro.hw_timeout_multiplier=${TMO:-20}
debug.sf.nobootanimation=${NOANIM:-1}
dalvik.vm.dex2oat64.enabled=true
ro.adb.secure=1
ro.debuggable=0
$gfx
debug.stagefright.ccodec=4
ro.hardware.camera=v4l2
ro.opengles.version=$([ -n "$node" ] && [ "${GPU:-1}" != 0 ] && echo 196608 || echo 196610)
waydroid.tools_version=1.5
waydroid.updater.disabled=true
ro.vndk.lite=true
waydroid.host.uid=1000
waydroid.host.gid=1000
waydroid.host.user=user
waydroid.xdg_runtime_dir=/run/xdg
waydroid.wayland_display=wayland-0
waydroid.host_data_path=/data
ro.sf.lcd_density=${DPI:-160}
persist.waydroid.width=$W
persist.waydroid.height=$H
P

# init makes kmsg, random and urandom itself, and stops when they are there
mount -t tmpfs -o nosuid,mode=755 tmpfs dev; mkdir -p dev/{pts,dri,dma_heap}
# The display driver's pointer, touch and keyboard pipes, kept open here: init
# opens each file in /dev/input to look for a keyboard, and would wait in
# open() for a writer that itself waits for init.
mkdir -m 777 dev/input
fd=20
for f in pointer touch tablet keyboard; do
	mkfifo -m 660 dev/input/wl_${f}_events; chown 1000:1000 dev/input/wl_${f}_events
	eval "exec $fd<>dev/input/wl_${f}_events"; fd=$((fd + 1))
done
n() { mknod -m 666 "dev/$1" c "$2" "$3"; }
n null 1 3; n zero 1 5; n full 1 7; n tty 5 0; n fuse 10 229
for f in /dev/dma_heap/* /dev/dri/*; do [ -c "$f" ] && cp -a "$f" "dev/${f#/dev/}" && chmod 666 "dev/${f#/dev/}"; done
[ ! -c /dev/net/tun ] || cp -a /dev/net/tun dev/tun
# Sound: the audio HAL plays to the ALSA device "pulse"; that is the page's sound card here
if [ -d /dev/snd ]; then
	mkdir -m 755 dev/snd; cp -a /dev/snd/. dev/snd/; chmod 755 dev/snd; chmod 666 dev/snd/*
	cat > system/etc/asound.conf <<'P'
pcm.!pulse { type plug slave.pcm "hw:0,0" }
ctl.!pulse { type hw card 0 }
P
	chmod 644 system/etc/asound.conf
fi
mount -t binder binder $R/bfs || die "binderfs"
for b in binder hwbinder vndbinder; do
	[ -e $R/bfs/$b ] || python3 "$here/binder-add" $R/bfs $b
	chmod 666 $R/bfs/$b; touch dev/$b; mount --bind $R/bfs/$b dev/$b
done
mount -t devpts -o newinstance,mode=644,ptmxmode=666 devpts dev/pts; ln -s pts/ptmx dev/ptmx
mount --bind "$DATA" data
for d in tmp var run mnt_extra; do mount -t tmpfs tmpfs $d; done
[ -S "$WL" ] || die "no Wayland socket ($WL)"
mkdir -p run/xdg; touch run/xdg/wayland-0; mount --bind "$WL" run/xdg/wayland-0

cat > $R/in.sh <<P
mount -t proc proc $R/root/proc; mount -t sysfs -o ro sysfs $R/root/sys
hostname android; ip link set lo up
echo > $R/ready; read x < $R/go
exec python3 $here/pivot $R/root /init
P
rm -f $R/ready $R/go; mkfifo $R/ready $R/go
# without the pipes above: zygote stops when it finds one among its files
unshare -m -p -n -i -u -C -f --propagation private sh $R/in.sh 20>&- 21>&- 22>&- 23>&- &
un=$!
read -r _ < $R/ready
p=$(pgrep -P $un | head -1); echo "$p" > $R/pid
# Ctrl-C, or this script stopped: end the namespace too, which its init (PID 1) does not on its own
asked=; trap 'asked=1; kill -9 "$p" 2>/dev/null' INT TERM HUP

# eth0: a pair of interfaces, an address from dhcp.py, and NAT to the system's own network
ip link del kwandroid0 2>/dev/null
ip link add kwandroid0 type veth peer name eth0 netns "$p" && ip addr add 192.168.240.1/24 dev kwandroid0 && ip link set kwandroid0 up &&
	LD_LIBRARY_PATH=${NFTLIB:-} "${NFT:-nft}" -f - <<'P' && python3 "$here/dhcp.py" kwandroid0 192.168.240.1 192.168.240.2 "$(awk '/^nameserver/{print $2; exit}' /etc/resolv.conf)" & dhcp=$!
table ip kwandroid
delete table ip kwandroid
table ip kwandroid {
	chain post { type nat hook postrouting priority srcnat; ip saddr 192.168.240.0/24 oifname != "kwandroid0" masquerade; }
}
P
echo > $R/go; began=$SECONDS
wait $un; st=$?; trap - INT TERM HUP; kill -9 "$p" 2>/dev/null; wait $un 2>/dev/null
kill $dhcp 2>/dev/null; ip link del kwandroid0 2>/dev/null; rm -f $R/pid
[ -z "$asked" ] || exit $st
# It went down by itself: say why, and if that was while it started, try once more
why=$(dmesg | grep -oE "init: .*(sys\.powerctl='[^']*'|critical process|Fatal|reboot,|shutdown,).*" | tail -1)
case $why in *userrequested*) echo "Android was switched off"; exit 0 ;; esac
io=$(dmesg | grep -c "I/O error, dev ${dev#/dev/}")
echo "Android stopped by itself: ${why:-no reason given} (after $((SECONDS - began)) s, $io errors reading its image)" >&2
if [ -z "$AGAIN" ] && [ $((SECONDS - began)) -lt 300 ]; then
	echo "Starting it once more" >&2
	cd /; exec 20>&- 21>&- 22>&- 23>&-; sleep 1
	AGAIN=1 exec "$here/android.sh"
fi
exit $st
