// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
package kwfast.mixin;

import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

/** Sodium 0.2's ChunkRenderManager: no chunk is one that a frame waits for. */
@Pseudo
@Mixin(targets = "me.jellysquid.mods.sodium.client.render.chunk.ChunkRenderManager", remap = false)
public abstract class ChunksMixin {
	@Inject(method = "isChunkPrioritized", at = @At("HEAD"), cancellable = true, remap = false)
	private void kwfast$defer(CallbackInfoReturnable<Boolean> cir) { cir.setReturnValue(false); }
}
