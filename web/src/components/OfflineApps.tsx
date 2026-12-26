// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362
// Settings > Storage's offline apps (offline.ts): each app kept with a button
// that removes it, what they take, and how far a download is. Nothing where
// the page cannot keep any (a dev server, a private tab, plain http).
// Ids: #offline-apps, #offline-busy, #offline-drop-<app>, #offline-drop-all.
import { useSyncExternalStore } from "react";
import { APPS } from "../apps/index.ts";
import { fmtBytes } from "../format.ts";
import { dropOffline, offline$, offlineSupported } from "../offline.ts";

export function OfflineApps() {
	const { ids, busy, bytes } = useSyncExternalStore(offline$.subscribe, offline$.get);
	if (!offlineSupported) return null;
	return (
		<section id="offline-apps" aria-labelledby="offline-title" className="mt-6">
			<h3 id="offline-title" className="text-[13px] font-medium text-fg">Offline apps</h3>
			<small className="text-[11.5px] text-faint">Hold an app's icon (or right-click it) and choose Use Offline: then it starts without a network.</small>
			{busy && (
				<div id="offline-busy" className="mt-2 max-w-sm text-[12.5px] text-fg">
					<span role="status">{`Downloading ${busy.title}: ${busy.all ? Math.min(100, Math.floor(busy.done / busy.all * 100)) : 0}%`}</span>
					<progress className="block w-full" value={busy.done} max={busy.all || 1} />
				</div>
			)}
			{ids.length > 0 && (
				<>
					<ul className="mt-2 flex flex-wrap gap-1.5">
						{ids.map((id) => {
							const title = APPS.find((a) => a.id === id)?.title ?? id;
							return <li key={id}><button type="button" id={`offline-drop-${id}`} className="btn btn-sm" disabled={!!busy} aria-label={`Remove ${title}`} onClick={() => void dropOffline(id)}><span>{title}</span><span aria-hidden="true"> ×</span></button></li>;
						})}
					</ul>
					<div className="mt-2 flex items-center gap-3 text-[12px] text-faint">
						{bytes !== null && <span>{`They take ${fmtBytes(bytes)}`}</span>}
						<button type="button" id="offline-drop-all" className="btn btn-sm" disabled={!!busy} onClick={() => void dropOffline(...ids)}>Remove all</button>
					</div>
				</>
			)}
		</section>
	);
}
