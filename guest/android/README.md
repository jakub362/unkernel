# Android in unkernel (prototype)

Android 13 (Waydroid's arm64 images: LineageOS 20, VANILLA system and MAINLINE
vendor, from ota.waydro.id) started without LXC, in namespaces of its own on
the Debian image. It boots to the lock screen (`sys.boot_completed=1`) in
about 190 s on 2 emulated CPUs with SwiftShader and no GPU.

- `android.sh`: the start script. `/dev/wdb` is system.img, `/dev/wdc` vendor.img,
  this directory is mounted at `/mnt/g`.
- `system-edits.sh`, `vendor-edits.sh`: changes in the overlay. 32-bit programs
  cannot run (kwemu is AArch64 only): one zygote, no 32-bit services,
  audioserver loads the 64-bit audio HAL itself, no sensors.
- `android-exec CMD`: a command in the running Android (`logcat -d`, `getprop`).
- `try.sh SECONDS "COMMANDS"`: boot in Node and run commands (ANDROID_IMAGES: the
  directory of the two images).

Needs the SMP kernel with binder, BPF, IPv6 and legacy iptables (kw_smp.config).

Not done: mediaserver, drmserver and codecs (32-bit in these images), BPF
programs (bpfloader loads none), internet, the GPU, touch and keyboard, the
page's Wayland windows, data that stays.
