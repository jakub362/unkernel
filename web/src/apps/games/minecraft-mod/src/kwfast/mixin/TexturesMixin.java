// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
package kwfast.mixin;

import kwfast.Pace;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

/** TextureManager.tick(): uploads each moving texture's next picture. */
@Mixin(targets = "net.minecraft.class_1060", remap = false)
public abstract class TexturesMixin {
	@Inject(method = "method_4622()V", at = @At("HEAD"), cancellable = true, remap = false)
	private void kwfast$still(CallbackInfo ci) { if (Pace.stillTextures()) ci.cancel(); }
}
