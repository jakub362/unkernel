// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
package kwfast;

import java.io.FileWriter;

/** How many client ticks the next frame may run, by how long the last frames took. */
public final class Pace {
	private static final String LOG = System.getProperty("kwfast.log");
	private static long last, since;
	private static double frame = 50;
	private static int frames, ticks;
	private static int rate;
	private static long rateAt;

	/** A frame begins. */
	public static void frame() {
		long now = System.nanoTime();
		if (last != 0) frame += (Math.min((now - last) / 1e6, 1000) - frame) * 0.2;
		last = now;
		if (LOG != null) log(now);
	}

	/** Below 15 frames a second. */
	public static boolean slow() { return frame > 66; }

	/** The ticks the frame may run, of the game's own limit (asked before each). */
	public static int limit(int max) { return frame < 50 ? max : frame < 250 ? 2 : 1; }

	public static void tick() { ticks++; }

	/** Whether to leave the moving textures (water, fire) as they are in this tick: three of four, while it is slow. */
	public static boolean stillTextures() { return slow() && (ticks & 3) != 0; }

	/** Whether to leave out this tick of something that ticks on the client: each second one, while it is slow. */
	public static boolean skip(Object entity) {
		return slow() && ((ticks + System.identityHashCode(entity)) & 1) != 0 && !entity.getClass().getName().equals("net.minecraft.class_746");
	}

	private static void log(long now) {
		frames++;
		if (since == 0) since = now;
		if (now - since < 10_000_000_000L) return;
		double s = (now - since) / 1e9;
		try (FileWriter w = new FileWriter(LOG, true)) {
			w.write(String.format("%.1f fps, %.1f ticks/s%n", frames / s, ticks / s));
		} catch (java.io.IOException e) { /* only a log */ }
		frames = ticks = 0;
		since = now;
	}

	/** The refresh rate asked for less than ten seconds ago, or 0. */
	public static int knownRate() { return System.nanoTime() - rateAt < 10_000_000_000L ? rate : 0; }
	public static void setRate(int r) { rate = r; rateAt = System.nanoTime(); }
}
