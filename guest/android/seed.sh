#!/bin/bash
# SPDX-License-Identifier: GPL-2.0-or-later
# Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
# seed.sh OUT.tar (as root, in the guest, beside android-exec): /data of the
# running, freshly started Android as the first start of others: compile the
# installed stores, forget what belongs to this one machine (its id, keys,
# network settings, histories), stop Android and pack it for build.sh.
here=$(cd "$(dirname "$0")" && pwd); DATA=${DATA:-/data/android/data} out=$(realpath "$1")
[ -n "$out" ] && kill -0 "$(cat /run/android/pid)" || exit 1
"$here/android-exec" '
for a in $(pm list packages -3 | cut -d: -f2); do
	cmd package compile -m speed -f $a; pm clear $a; appops set $a REQUEST_INSTALL_PACKAGES allow
done
settings put global package_verifier_enable 0
settings put system screen_off_timeout 2147483647
settings put global stay_on_while_plugged_in 7
sleep 30; settings delete secure android_id; sleep 12; sync'
kill -9 "$(cat /run/android/pid)"; sleep 5
cd "$DATA" || exit 1
rm -rf property/persistent_properties data/org.lineageos.jelly/* user_de/0/org.lineageos.jelly/* misc/keystore/* system/locksettings.db* system/recoverablekeystore.db* system/users/0/settings_ssaid.xml \
	system/users/0/*.fallback system/dropbox/* system/batterystats* system/battery-* system/entropy.dat system/uiderrors.txt \
	system/graphicsstats/* system_ce/0/snapshots system_ce/0/recent_* system_ce/0/usagestats anr/* tombstones/* \
	misc/logd/* misc/bootstat/* misc/apexdata/com.android.wifi/* misc/apexdata/com.android.tethering/netstats/* \
	misc/stats-*/* misc/trace/* misc/net/* per_boot media/0/* local/tmp/* app-staging/* cache/*
! grep -q android_id system/users/0/settings_secure.xml || { echo "android_id is still there" >&2; exit 1; }
tar --numeric-owner --format=posix -cf "$out" . && ls -l "$out"
