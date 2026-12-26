// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// Where the chunks of an image go that HttpBaseOptions.keep takes out of
// memory: a scratch file in the browser's private file system (OPFS), so
// that they are not downloaded again. The HTTP cache does not do this: it
// keeps few of the many parallel Range responses. A synchronous access
// handle, thus only in a worker. The file is this machine's alone; it is
// removed when the disk closes, and what a closed tab left at the next open.
import type { ChunkSpill } from "../core/block.ts";

const DIR = "kw-spill";
type Handle = { read(b: Uint8Array, o: { at: number }): number; write(b: Uint8Array, o: { at: number }): number; truncate(n: number): void; close(): void };
type SyncFile = FileSystemFileHandle & { createSyncAccessHandle?: () => Promise<Handle> };

/** A new spill for chunks of `chunkSize` bytes, or null: no OPFS here (a private window, a page's own thread). */
export async function openSpill(chunkSize: number): Promise<ChunkSpill | null> {
	try {
		const dir = await (await navigator.storage.getDirectory()).getDirectoryHandle(DIR, { create: true });
		for await (const name of (dir as unknown as { keys(): AsyncIterable<string> }).keys()) {
			try {
				// Fails while another tab's machine has it open.
				(await (await dir.getFileHandle(name) as SyncFile).createSyncAccessHandle!()).close();
				await dir.removeEntry(name);
			} catch {}
		}
		const name = crypto.randomUUID();
		const file = await (await dir.getFileHandle(name, { create: true }) as SyncFile).createSyncAccessHandle!();
		const slots = new Map<number, number>();
		let full = false;
		return {
			has: (c) => slots.has(c),
			put(c, data) {
				if (full || slots.has(c)) return;
				const at = slots.size;
				try {
					if (file.write(data, { at: at * chunkSize }) === chunkSize) slots.set(c, at);
					else full = true;
				} catch { full = true; } // no room: from now on dropped chunks are downloaded again
			},
			get(c) {
				const out = new Uint8Array(chunkSize);
				return file.read(out, { at: slots.get(c)! * chunkSize }) === chunkSize ? out : null;
			},
			close() {
				slots.clear();
				full = true;
				try { file.close(); } catch {}
				void dir.removeEntry(name).catch(() => {});
			},
		};
	} catch {
		return null;
	}
}
