// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// Run by the IDE's main script before the rest (patch.mjs). The IDE starts one
// thing after another: its main process, then its server, and only then the
// window's page, each tens of seconds on an emulated CPU. This starts the
// server at once, on a port and with a token chosen here, and the page before
// the server answers: its requests are held until it does.
{
	const { app, protocol, session } = require('electron'), fs = require('fs'), path = require('path');
	// The window's page is ide://app/, not a file: Chromium keeps the compiled form of scripts
	// for the schemes listed here, never for files.
	protocol.registerSchemesAsPrivileged([{ scheme: 'ide', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true, codeCache: true } }]);
	// ... and does so a while after a script ran, with the functions it called by then, not at once
	// with hardly any. V8 may not throw those away meanwhile.
	app.commandLine.appendSwitch('enable-features', `CacheCodeOnIdle:delay-in-ms/${1e3 * (process.env.KW_SAVE_AFTER || 120)}/service-worker-only/false`);
	app.commandLine.appendSwitch('js-flags', '--no-flush-bytecode --min-semi-space-size=16');
	app.whenReady().then(() => {
		const root = path.join(__dirname, 'lib', 'frontend');
		protocol.registerFileProtocol('ide', (request, reply) => {
			const url = new URL(request.url), file = path.join(root, decodeURIComponent(url.pathname));
			reply(url.host === 'app' && file.startsWith(root + path.sep) ? { path: file } : { error: -6 });
		});
	});
	if (app.requestSingleInstanceLock()) {
		const used = new Set();
		for (const f of ['/proc/net/tcp', '/proc/net/tcp6'])
			try { for (const l of fs.readFileSync(f, 'latin1').split('\n').slice(1)) used.add(parseInt(l.split(':')[2], 16)); } catch {}
		let port;
		do port = 20000 + require('crypto').randomInt(12000); while (used.has(port));
		const token = { value: require('crypto').randomUUID() }, lib = path.join(__dirname, 'lib', 'backend');
		const child = require('child_process').fork(path.join(lib, 'main.js'), [...process.argv.slice(1).filter((a) => a !== __dirname && a !== __filename), `--port=${port}`], {
			detached: true,
			env: { ...process.env, THEIA_APP_PROJECT_PATH: __dirname, THEIA_ELECTRON_VERSION: process.versions.electron, THEIA_ELECTRON_TOKEN: JSON.stringify(token) },
		});
		const up = new Promise((resolve) => child.on('message', (m) => typeof m?.port === 'number' && resolve()));
		globalThis.kwServer = { child, port, token };
		app.whenReady().then(() => {
			const { webRequest } = session.defaultSession, urls = ['http', 'ws'].map((s) => `${s}://localhost:${port}/*`);
			webRequest.onBeforeRequest({ urls }, (_, go) => up.then(() => go({})));
			up.then(() => setTimeout(() => webRequest.onBeforeRequest(null), 1e3));
			// The page has no cookie for its server, which is another site to it.
			webRequest.onBeforeSendHeaders({ urls }, ({ requestHeaders }, go) => {
				requestHeaders.Cookie = `THEIA_ELECTRON_TOKEN=${JSON.stringify(token)}`;
				go({ requestHeaders });
			});
		});
	}
}
