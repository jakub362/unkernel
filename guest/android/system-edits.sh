# SPDX-License-Identifier: GPL-2.0-or-later
# Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
# in the system root, before vendor is mounted over
grep -rl reboot_on_failure system/etc/init | xargs sed -i '/reboot_on_failure/d'
rm -f system/etc/init/{drmserver,mediaserver}.rc
[ -z "$NONETD" ] || rm -f system/etc/init/netd.rc
# the audio and camera HAL services are 32-bit programs, and a failing audio HAL restarts audioserver
awk '/^(service|on) /{skip = /^service vendor\.(audio-hal|camera-provider)/} !skip' $R/sys/system/etc/init/init.waydroid.rc > system/etc/init/init.waydroid.rc
