// SPDX-License-Identifier: MIT
//
// What the built-in apps read of the system image as they start, asked for in
// one go when one is opened (KernelHandle.fetchAhead()): a program reads its
// libraries one part after the other, and over a network each part is a round
// trip. reads.txt is recorded (reads.py says how) and holds for one image; with
// another image, or for an app it does not name, the guest just reads.
import type { KernelHandle } from "./sdk.ts";

const CHUNK = 262144;
let sets: Promise<{ image: string; of: Map<string, string> }> | undefined;

/** reads.txt: the image's identity (DistroInfo), then a line per app: its id and its runs of chunks, "from" or "from.length" (base 36). */
export function parseReads(text: string): { image: string; of: Map<string, string> } {
	const [image = "", ...lines] = text.trim().split("\n");
	return { image, of: new Map(lines.map((l) => { const i = l.indexOf(" "); return [l.slice(0, i), l.slice(i + 1)]; })) };
}

/** The runs of one app as byte ranges. */
export const readParts = (runs: string): [number, number][] => runs.split(" ").map((r) => {
	const [from, n] = r.split(".");
	const c = parseInt(from!, 36);
	return [c * CHUNK, (c + (n ? parseInt(n, 36) : 1)) * CHUNK];
});

/** reads.txt, loaded once. */
export const appReads = (): Promise<{ image: string; of: Map<string, string> }> => (sets ??= import("./reads.txt?raw").then((m) => parseReads(m.default), (e) => { sets = undefined; throw e; }));

const asked = new WeakMap<KernelHandle, Set<string>>();
/**
 * Fetch what these read as they start, each once per boot: app ids, "boot"
 * (the start of the system) and "apt" (an installation).
 */
export async function fetchAhead(vm: KernelHandle, ...ids: string[]): Promise<void> {
	let done = asked.get(vm);
	if (!done) asked.set(vm, (done = new Set()));
	const now = ids.filter((id) => !done.has(id));
	const identity = vm.distro?.identity;
	if (!now.length || !identity) return;
	for (const id of now) done.add(id);
	try {
		const { image, of } = await appReads();
		if (identity !== image) return;
		for (const id of now) if (of.has(id)) vm.fetchAhead(readParts(of.get(id)!));
	} catch (e) { // the list did not load: only slower
		console.warn("reads.txt:", e);
	}
}
