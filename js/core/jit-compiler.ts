// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// Compile kwemu's modules on a thread of their own (jit.ts JitHost): a CPU's
// thread hands the bytes over, goes on interpreting, and installs the module
// when it comes back. The other thread makes the module and calls its
// function once with cpu = 0, so that the engine compiles it there; a module
// that is posted shares its code with the thread that gets it. A dedicated
// worker from a Blob URL: a bundler has nothing to resolve.

/**
 * A ring of requests in shared memory: the CPU writes one and wakes the
 * thread, which costs it a copy, where posting a message took 0.3 ms.
 * Words: [0] requests written, [1] requests taken, then per entry the id and
 * the size; the bytes follow, SLOT_BYTES each.
 */
const SLOTS = 32, SLOT_BYTES = 32768, HEAD = (2 + 2 * SLOTS) * 4;

/** What the thread runs. It answers with messages, which need no turn of its event loop. */
const SOURCE = `onmessage = ({ data: { memory, length, ring } }) => {
	const env = { env: { memory, table: new WebAssembly.Table({ element: "anyfunc", initial: length, ...(typeof length === "bigint" ? { address: "i64" } : {}) }) } };
	const w = new Int32Array(ring), b = new Uint8Array(ring);
	for (let n = 0; ; n++) {
		while (Atomics.load(w, 0) === n) Atomics.wait(w, 0, n);
		const k = n % ${SLOTS}, id = w[2 + 2 * k], at = ${HEAD} + k * ${SLOT_BYTES}, bytes = b.slice(at, at + w[3 + 2 * k]);
		Atomics.store(w, 1, n + 1);
		try {
			const module = new WebAssembly.Module(bytes);
			new WebAssembly.Instance(module, env).exports.f(0n, 0n, 0n, 0n);
			postMessage({ id, module });
		} catch (e) { postMessage({ id, error: String(e && e.message || e) }); }
	}
};`;

/** The page's Worker, as far as this file needs it. */
interface WorkerLike {
	postMessage(msg: unknown, transfer?: ArrayBuffer[]): void;
	onmessage: ((e: { data: { id: number; module?: WebAssembly.Module; error?: string } }) => void) | null;
	onerror: ((e: unknown) => void) | null;
	terminate(): void;
}

/**
 * Modules after which the thread is replaced, once it is idle: what it made is
 * garbage there, but nothing tells its engine to collect it, and its
 * reference keeps the code of modules that the CPU has long freed.
 */
const RENEW = 1000;

export class JitCompiler {
	#open = 0;
	#count = 0;
	#words!: Int32Array;
	#bytes!: Uint8Array;
	readonly #start: () => void;

	/** Throws where there are no workers from Blob URLs. `lost`: the thread failed; nothing asked for comes back. */
	constructor(memory: WebAssembly.Memory, length: number | bigint, done: (id: number, module: WebAssembly.Module | null, error?: string) => void, lost: (e: unknown) => void) {
		const g = globalThis as unknown as { Worker: new (url: string, opts?: { name?: string }) => WorkerLike };
		const url = URL.createObjectURL(new Blob([SOURCE], { type: "text/javascript" }));
		this.#start = () => {
			const w = new g.Worker(url, { name: "unkernel-jit" });
			const ring = new SharedArrayBuffer(HEAD + SLOTS * SLOT_BYTES);
			this.#words = new Int32Array(ring);
			this.#bytes = new Uint8Array(ring);
			this.#count = 0;
			w.onmessage = ({ data }) => {
				this.#open--;
				done(data.id, data.module ?? null, data.error);
				if (!this.#open && this.#count >= RENEW) { w.terminate(); this.#start(); }
			};
			w.onerror = (e) => { w.terminate(); lost(e); };
			w.postMessage({ memory, length, ring });
		};
		this.#start();
	}

	/** Ask for a module; false: too large, or the thread is a ring behind. */
	compile(id: number, bytes: Uint8Array): boolean {
		const w = this.#words, n = w[0]!;
		if (bytes.length > SLOT_BYTES || n - Atomics.load(w, 1) >= SLOTS) return false;
		const k = n % SLOTS;
		this.#bytes.set(bytes, HEAD + k * SLOT_BYTES);
		w[2 + 2 * k] = id;
		w[3 + 2 * k] = bytes.length;
		this.#open++;
		this.#count++;
		Atomics.store(w, 0, n + 1);
		Atomics.notify(w, 0);
		return true;
	}
}
