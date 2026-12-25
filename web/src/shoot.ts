// SPDX-License-Identifier: MIT
//
// A picture (PNG) or a video of a program's window, saved where the browser
// keeps downloads:
// - Of a Wayland app's window or the Display window; a terminal's text can be
//   copied, so it has neither. The picture is what the window shows, its open
//   menus included, at the app's own pixels.
// - The video is the window's own canvas as it is painted, with the guest's
//   sound, as MP4 where the browser writes it (Chromium, Safari), else WebM.
//   An open menu is a surface of its own and is not in it. One at a time;
//   closing the window or the machine's end stops and saves it.
// - The items: winmenu.tsx, and the phones' quick settings (themes/mobile).
import { DISPLAY_WIN } from "./display.ts";
import { KW } from "./kw.ts";
import { soundStream } from "./media.ts";
import { createStore } from "./store.ts";
import { getCurrent, isWaylandWindow } from "./wayland/state.ts";
import { wm, wm$ } from "./wm.ts";

/** The window being filmed, or null. */
export const filming$ = createStore<{ id: string | null }>({ id: null });

export const canShoot = (id: string | null): id is string => !!id && !!wm.get(id) && (id === DISPLAY_WIN || isWaylandWindow(id));
export const canFilm = (): boolean => typeof MediaRecorder === "function" && "captureStream" in HTMLCanvasElement.prototype;

/** The window an action without one means: the focused, else the top one that can. */
export function shootable(): string | null {
	const s = wm$.get();
	return [...s.order, ...(s.focused ? [s.focused] : [])].reverse().find((id) => canShoot(id) && !wm.get(id)!.minimized) ?? null;
}

/** The window's canvases with something on them, bottom up, each drawn afresh (WebGL keeps no picture between frames). */
function canvases(id: string): HTMLCanvasElement[] {
	const view = getCurrent()?.view;
	return [...document.querySelectorAll<HTMLCanvasElement>(`#win-${CSS.escape(id)} canvas`)].filter((c) => {
		const r = c.getBoundingClientRect(), s = view?.surfaceOf(c);
		if (!c.width || !c.height || !r.width || !r.height) return false;
		if (s) view!.readPixels(s.conn, s.surface);
		return true;
	});
}
const areaOf = (c: HTMLCanvasElement) => c.width * c.height;

function save(blob: Blob, title: string, ext: string): void {
	const at = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 19).replace("T", " ").replaceAll(":", "-");
	const a = document.createElement("a");
	a.href = URL.createObjectURL(blob);
	a.download = `${title.replace(/[^\p{L}\p{N} ._-]+/gu, " ").trim().slice(0, 60) || "unkernel"} ${at}.${ext}`;
	document.body.append(a);
	a.click();
	a.remove();
	setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

export async function takePicture(id: string | null): Promise<void> {
	const ui = KW.ui!;
	const all = canShoot(id) ? canvases(id) : [];
	if (!all.length) { ui.toast("Open a program first: there is no window to take a picture of"); return; }
	const main = all.reduce((a, b) => (areaOf(b) > areaOf(a) ? b : a)), box = main.getBoundingClientRect();
	const sx = main.width / box.width, sy = main.height / box.height;
	const rects = all.map((c) => c.getBoundingClientRect());
	const left = Math.min(...rects.map((r) => r.left)), top = Math.min(...rects.map((r) => r.top));
	const out = document.createElement("canvas");
	out.width = Math.round((Math.max(...rects.map((r) => r.right)) - left) * sx);
	out.height = Math.round((Math.max(...rects.map((r) => r.bottom)) - top) * sy);
	const g = out.getContext("2d")!;
	// At once after canvases(): a frame later the WebGL ones are empty again.
	all.forEach((c, i) => {
		const r = rects[i]!;
		g.drawImage(c, Math.round((r.left - left) * sx), Math.round((r.top - top) * sy), Math.round(r.width * sx), Math.round(r.height * sy));
	});
	const blob = await new Promise<Blob | null>((done) => out.toBlob(done, "image/png"));
	if (!blob) { ui.toast("The picture could not be made"); return; }
	save(blob, wm.get(id!)?.title ?? "", "png");
	ui.toast("Picture saved to your downloads");
}

const TYPES = ["video/mp4;codecs=avc1.64003E,mp4a.40.2", "video/mp4;codecs=avc1.42E01F,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"];
let stop: (() => void) | null = null;

/** Start filming a window, or stop and save. */
export function toggleFilm(id: string | null): void {
	const ui = KW.ui!;
	if (stop) { stop(); return; }
	const main = canShoot(id) && canFilm() ? canvases(id).sort((a, b) => areaOf(b) - areaOf(a))[0] : undefined;
	if (!main) { ui.toast(canFilm() ? "Open a program first: there is no window to film" : "This browser cannot record video"); return; }
	const title = wm.get(id!)?.title ?? "";
	const video = main.captureStream(30), sound = soundStream();
	const stream = new MediaStream([...video.getVideoTracks(), ...(sound?.stream.getAudioTracks() ?? [])]);
	const parts: Blob[] = [];
	const end = () => {
		stop = null;
		off();
		for (const t of video.getTracks()) t.stop();
		sound?.close();
		filming$.set({ id: null });
	};
	const off = wm$.subscribe(() => { if (!wm.get(id!) || !main.isConnected) stop?.(); });
	let rec: MediaRecorder;
	try {
		const mimeType = TYPES.find((t) => MediaRecorder.isTypeSupported(t));
		rec = new MediaRecorder(stream, { ...(mimeType ? { mimeType } : {}), videoBitsPerSecond: 6_000_000 });
		rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
		rec.onerror = () => { if (rec.state !== "inactive") rec.stop(); };
		rec.onstop = () => {
			end();
			if (!parts.length) { ui.toast("The video came out empty"); return; }
			save(new Blob(parts, { type: rec.mimeType }), title, rec.mimeType.startsWith("video/mp4") ? "mp4" : "webm");
			ui.toast("Video saved to your downloads");
		};
		rec.start(1000);
	} catch (e) {
		end();
		ui.toast(`The video did not start: ${(e as Error).message}`);
		return;
	}
	stop = () => { stop = null; if (rec.state !== "inactive") rec.stop(); };
	filming$.set({ id });
	canvases(id!); // a still window paints nothing by itself: its first frame
	ui.toast("Recording. The same button stops and saves it");
}
