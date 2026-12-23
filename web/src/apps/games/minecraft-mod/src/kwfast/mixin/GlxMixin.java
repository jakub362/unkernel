// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
package kwfast.mixin;

import kwfast.Pace;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

/** GLX._getRefreshRate(): round trips to the X server, each frame. */
@Mixin(targets = "com.mojang.blaze3d.platform.GLX", remap = false)
public abstract class GlxMixin {
	@Inject(method = "_getRefreshRate", at = @At("HEAD"), cancellable = true, remap = false)
	private static void kwfast$known(CallbackInfoReturnable<Integer> cir) {
		int r = Pace.knownRate();
		if (r > 0) cir.setReturnValue(r);
	}

	@Inject(method = "_getRefreshRate", at = @At("RETURN"), remap = false)
	private static void kwfast$learn(CallbackInfoReturnable<Integer> cir) {
		if (Pace.knownRate() == 0) Pace.setRate(cir.getReturnValueI());
	}
}
