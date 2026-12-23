# kwfast

A Fabric mod for Minecraft 1.16.5 on a slow (emulated) CPU, for the page's
Minecraft app (`../minecraft.ts`), which installs `kwfast.jar` with the others.

At a low frame rate the game spends its frames on catching up: it runs up to
ten client ticks before each frame, which makes the frame slower still. The mod

- runs at most two ticks before a slow frame, one before a very slow one (the
  client's own clock then runs slower than the server's, the frames come);
- while it is slow, ticks each entity but the player every second tick on the client;
- and moves water and fire every fourth tick;
- looks at a tenth of the blocks for random particles (flames, drips);
- asks X for the screen's refresh rate once in ten seconds, not each frame, and for
  input once a frame, not twice;
- does not wait in a frame for chunks being rebuilt (they show one frame later).

With `-Dkwfast.log=FILE` it writes the frames and ticks of each ten seconds.

`build.sh` builds the jar (JDK 11 or later; it fetches the Mixin annotations
from Fabric's Maven server). Class and method names are Fabric's intermediary ones.
