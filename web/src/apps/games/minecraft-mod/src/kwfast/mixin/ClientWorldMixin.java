// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
package kwfast.mixin;

import kwfast.Pace;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Coerce;
import org.spongepowered.asm.mixin.injection.Constant;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.ModifyConstant;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

/** ClientWorld.doRandomBlockDisplayTicks(): 667 blocks near and far each tick. */
@Mixin(targets = "net.minecraft.class_638", remap = false)
public abstract class ClientWorldMixin {
	@ModifyConstant(method = "method_2941(III)V", constant = @Constant(intValue = 667), remap = false)
	private int kwfast$displayTicks(int n) { return 64; }

	/** tickEntity(): what moves is moved by the server; this is its animation. */
	@Inject(method = "method_18646", at = @At("HEAD"), cancellable = true, remap = false)
	private void kwfast$halfTheEntities(@Coerce Object entity, CallbackInfo ci) { if (Pace.skip(entity)) ci.cancel(); }
}
