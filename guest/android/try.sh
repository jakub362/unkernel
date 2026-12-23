#!/bin/bash
# SPDX-License-Identifier: GPL-2.0-or-later
# Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
# run.sh SECONDS "GUEST COMMANDS": boot, start Android, run the commands, power off
cd "$(dirname "$0")/../.."
K=${K:-vendor/build/bundle/unkernel.wasm}
timeout $(($1+60)) node js/cli.ts --kernel $K --distro vendor/build/distro/kde.erofs --disk $ANDROID_IMAGES/system.img:ro --disk $ANDROID_IMAGES/vendor.img:ro --mount $PWD/guest/android:/mnt/g --mem ${MEM:-3000} --cpus ${CPUS:-2} --user root --timeout $1 --input "$ENVV bash /mnt/g/android.sh > /mnt/g/a.out 2>&1; $2; sync; poweroff -f"$'\n' --input-delay 6 > /tmp/run.log 2>&1
