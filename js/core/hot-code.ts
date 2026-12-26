// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// The map of guest code known to be hot (src/emu/jitcore.zig, `hot_map`): a
// bitmap in the kernel's memory, one bit per key of a block of instructions.
// kwemu sets the bit of a block that it compiles because it got hot, and
// compiles a block whose bit is set soon after it is decoded instead of
// after 2^17 instructions. The bits name code, not addresses or processes,
// so they hold for the next boot too.

/** Bits in the map (jitcore.zig `hot_bits`). */
export const HOT_CODE_BITS = 1 << 20;

/** Set the bits `add` in the map at `at`, then list all that are set, in order; null for a kernel without the map. */
export function hotCode(memory: WebAssembly.Memory, exports: WebAssembly.Exports | undefined, add?: Uint32Array): Uint32Array | null {
	const at = (exports?.kw_jit_hot_map as (() => bigint | number) | undefined)?.();
	if (at === undefined) return null;
	const map = new Uint32Array(memory.buffer, Number(at), HOT_CODE_BITS / 32);
	for (const k of add ?? []) if (k < HOT_CODE_BITS) Atomics.or(map, k >>> 5, 1 << (k & 31));
	const out: number[] = [];
	for (let i = 0; i < map.length; i++) for (let w = map[i]!; w; w &= w - 1) out.push(i * 32 + 31 - Math.clz32(w & -w));
	return Uint32Array.from(out);
}
