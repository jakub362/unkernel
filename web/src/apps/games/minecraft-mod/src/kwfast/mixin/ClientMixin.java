// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
package kwfast.mixin;

import kwfast.Pace;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Constant;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.ModifyConstant;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

/** MinecraftClient: render()'s for (j = 0; j < min(10, ticks); ++j) tick(). */
@Mixin(targets = "net.minecraft.class_310", remap = false)
public abstract class ClientMixin {
	@ModifyConstant(method = "method_1523(Z)V", constant = @Constant(intValue = 10, ordinal = 0), remap = false)
	private int kwfast$ticksPerFrame(int max) { return Pace.limit(max); }

	@Inject(method = "method_1523(Z)V", at = @At("HEAD"), remap = false)
	private void kwfast$frame(boolean tick, CallbackInfo ci) { Pace.frame(); }

	@Inject(method = "method_1574()V", at = @At("HEAD"), remap = false)
	private void kwfast$tick(CallbackInfo ci) { Pace.tick(); }
}
