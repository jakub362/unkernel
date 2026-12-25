# Android in unkernel

Android 13 (LineageOS 20, Waydroid's arm64_only images) in namespaces of its own on
the Debian image, its screen a Wayland window on the page
(`web/src/apps/android/android.ts`).

- `build.sh SYSTEM_IMG VENDOR_IMG OUT_DIR`: `android.erofs` (label
  `kwandroid`), both images merged and trimmed; `SEED=data.tar` puts
  a prepared `/data` in, which the first start unpacks instead of making its own
  (a minute and a half less, and F-Droid and Aurora Store installed). A page built with
  `KW_ANDROID=<URL>` attaches it as one more read-only disk, on machines with
  several CPUs. The images: ota.waydro.id (VANILLA system, MAINLINE vendor).
- `reads.txt`: what a start reads of the image (by its name, hash included), which the page fetches
  ahead of Android (`web/src/boot.ts`, `warm`). Made by `reads.py` from the chunks two starts read;
  an image with another name goes without until it is recorded again.
- `android.sh`: the start script (root). `/data` stays in
  `/data/android/data`, `/` is an overlay in memory.
- `android-exec CMD`: a command in the running Android (`logcat -d`, `getprop`).
- `android-install FILE...`: installs an app (.apk, .xapk, .apks, .apkm, or a split app's parts).
- `seed.sh OUT.tar`: packs that `/data` from an Android just started, without its
  machine's id, keys and histories.
- `pivot`, `binder-add`, `dhcp.py`: its helpers.

What it needs of the kernel: binder and binderfs, BPF, IPv6 and legacy
iptables (kw_smp.config).

What to know:
- kwemu runs AArch64 only: no 32-bit programs, hence the arm64_only images; audioserver
  loads the audio HAL itself, which plays to the page's ALSA card.
- bpfloader stops at the first file with a program the verifier refuses: build.sh
  removes tethering's, so that netd's load. Without them removing an app ends
  system_server (NetworkStats).
- init opens every file in `/dev/input`, and zygote stops on pipes among its
  files: the display driver's pipes are held open outside Android.
- `ro.hw_timeout_multiplier` keeps the watchdog from restarting a slow start.
- Graphics: Mesa's virgl on /dev/dri (OpenGL ES 3.0, the page's WebGL2), gralloc.gbm;
  its buffers go to the page without a copy. `GPU=0`: ANGLE on SwiftShader, on the CPU.
  Vulkan is there only with `GPU=0`.
