# Android in unkernel

Android 13 (LineageOS 20, Waydroid's arm64 images) in namespaces of its own on
the Debian image, its screen a Wayland window on the page
(`web/src/apps/linux/android.ts`).

- `build.sh SYSTEM_IMG VENDOR_IMG OUT_DIR`: `android.erofs` (label
  `kwandroid`), both images merged and trimmed. A page built with
  `KW_ANDROID=<URL>` attaches it as one more read-only disk, on machines with
  several CPUs. The images: ota.waydro.id (VANILLA system, MAINLINE vendor).
- `android.sh`: the start script (root). `/data` stays in
  `/data/android/data`, `/` is an overlay in memory.
- `android-exec CMD`: a command in the running Android (`logcat -d`, `getprop`).
- `android-install FILE...`: installs an app (.apk, .xapk, .apks, or a split app's parts).
- `pivot`, `binder-add`, `dhcp.py`: its helpers.

What it needs of the kernel: binder and binderfs, BPF, IPv6 and legacy
iptables (kw_smp.config).

What to know:
- kwemu runs AArch64 only: no 32-bit programs, so there is one zygote, no mediaserver,
  drmserver and codecs, and audioserver loads the 64-bit audio HAL itself.
- init opens every file in `/dev/input`, and zygote stops on pipes among its
  files: the display driver's pipes are held open outside Android.
- `ro.hw_timeout_multiplier` keeps the watchdog from restarting a slow start.
- Graphics: Mesa's virgl on /dev/dri (OpenGL ES 3.0, the page's WebGL2), gralloc.gbm;
  its buffers go to the page without a copy. `GPU=0`: ANGLE on SwiftShader, on the CPU.
  Vulkan is there only with `GPU=0`.
