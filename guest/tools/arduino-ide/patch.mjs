// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// node patch.mjs APP: what arduino-ide.sh changes in the IDE's own scripts
// (resources/app) so that it starts in a bearable time on an emulated CPU.
import { copyFileSync, existsSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const app = process.argv[2], here = dirname(fileURLToPath(import.meta.url)), back = join(app, "lib/backend"), front = join(app, "lib/frontend");
/** Replace each FROM, which must be there once (or TIMES times), with its TO. */
const edit = (file, ...pairs) => {
	let s = readFileSync(file, "utf8");
	for (const [from, to, times = 1] of pairs) {
		if (s.split(from).length !== times + 1) throw new Error(`${file}: ${from} is there ${s.split(from).length - 1} times`);
		s = s.replaceAll(from, () => to);
	}
	writeFileSync(file, s);
};
// The debugger plug-in is for other machines' probes; each language pack is read at every start.
for (const d of readdirSync(join(app, "plugins")))
	if (d === "cortex-debug" || (d.startsWith("vscode-language-pack-") && !d.endsWith("-pl"))) rmSync(join(app, "plugins", d), { recursive: true });
// The splash bounces, turns and fades, which is work for an emulated CPU while the IDE loads.
edit(join(front, "index.html"), ["animation-name: preload-spinner;", ""]);
edit(join(front, "bundle.js"),
	["animation: 1s theia-preload-rotate infinite;", "", 2],
	["transition: opacity 0.8s;\\n    display: flex;\\n    justify-content: center;\\n    align-items: center;\\n}\\n\\n.theia-preload::after", "display: flex;\\n    justify-content: center;\\n    align-items: center;\\n}\\n\\n.theia-preload::after", 2]);
// The window's script takes longer to load here than its own server waits for a sign of life
// (45 s): it hung up, and the window began again, for ever.
edit(join(back, "main.js"), ['"file://"===e.headers.origin', '"ide://app"===e.headers.origin'], ["pingTimeout:2e4,pingInterval:25e3", "pingTimeout:9e5,pingInterval:25e3"], ["connectTimeout||45e3", "connectTimeout||9e5"]);
// The window makes panels nobody has opened yet at every start: the list of all shortcuts and the
// tree of all settings. Now each is made when it is first shown. The menu bar, made again at each
// of its parts' news, waits for a second without any; and the shortcuts of a command are
// looked for by its name, not by asking for the command of each shortcut there is.
edit(join(front, "bundle.js"),
	["{this.items=this.getItems(),this.update(),this.hasSearch()&&this.doSearchKeybindings()}", "{this.isAttached?(this.items=this.getItems(),this.update(),this.hasSearch()&&this.doSearchKeybindings()):this.kwLate=!0}"],
	["{this.items=this.getItems(),this.doSearchKeybindings()}", "{this.isAttached?(this.items=this.getItems(),this.doSearchKeybindings()):this.kwLate=!0}"],
	["onActivateRequest(e){super.onActivateRequest(e),this.focusInputField()}doSearchKeybindings()", "onActivateRequest(e){super.onActivateRequest(e),this.focusInputField()}onAfterAttach(e){super.onAfterAttach(e),this.kwLate&&(this.kwLate=!1,this.updateItemsAndRerender())}doSearchKeybindings()"],
	["init(){return this.appStateService.onStateChanged((e=>{this.state=e,\"ready\"===this.state&&this.shouldHandleChangedSchemaOnReady", "init(){return globalThis.kwShowSettings=()=>{globalThis.kwSettings||(globalThis.kwSettings=!0,this.doHandleChangedSchema())},this.appStateService.onStateChanged((e=>{this.state=e,\"ready\"===this.state&&this.shouldHandleChangedSchemaOnReady"],
	["doHandleChangedSchema(){\"ready\"===this.state&&super", "doHandleChangedSchema(){\"ready\"===this.state&&globalThis.kwSettings&&super"],
	["generateTree(){return\"ready\"===this.state?super", "generateTree(){return\"ready\"===this.state&&globalThis.kwSettings?super"],
	["createContainers(){const e=document.createElement(\"div\");e.classList.add(\"settings-main-scroll-container\")", "onAfterAttach(e){super.onAfterAttach(e),globalThis.kwShowSettings?.()}createContainers(){const e=document.createElement(\"div\");e.classList.add(\"settings-main-scroll-container\")"],
	["update(){this.setMenu()}setMenu()", "update(){clearTimeout(this.kwLate),this.kwLate=setTimeout((()=>this.setMenu()),1e3)}setMenu()"],
	["const r=this.commandRegistry.getCommand(o.command);r&&r.id===e&&!i.has(", "o.command===e&&this.commandRegistry.getCommand(e)&&!i.has("]);
// Whether there is internet it asked two hosts for this machine's address, every six seconds; both
// are behind Cloudflare, which our network cannot reach, so it said it was offline for ever.
edit(join(front, "bundle.js"), ["onStart(){i.e(301).then(i.bind(i,98301)).then((e=>{const t=async()=>{", "onStart(){Promise.resolve({default:async()=>!0}).then((e=>{const t=async()=>{"], ["finally{window.setTimeout((()=>t()),6e3)}", "finally{}"]);
// The page is ide://app/index.html (start.js); its server is on localhost, as for a file.
edit(join(front, "bundle.js"),
	["get pathname(){return this.location.protocol===o.PROTO_FILE||", "get pathname(){return\"ide:\"===this.location.protocol||"],
	[":this.location.host?this.location.host:", ":\"ide:\"!==this.location.protocol?this.location.host:"],
	["if(location.protocol===s.Endpoint.PROTO_FILE)return\"/socket.io\"", "if(\"ide:\"===location.protocol)return\"/socket.io\""]);
edit(join(back, "electron-main.js"),
	["return p.FileUri.create(this.globals.THEIA_FRONTEND_HTML_PATH).withQuery(t)", "return new(p.FileUri.create(\"/\").constructor)(\"ide://app/index.html\").withQuery(t)"],
	["u.FileUri.create(this.globals.THEIA_FRONTEND_HTML_PATH).toString()", "\"ide://app/index.html\""],
	["o(__dirname,\"..\",\"..\",\"lib\",\"frontend\",\"secondary-window.html\")", "\"/secondary-window.html\""]);
// start.js has started the server, on a port and with a token of its own.
edit(join(back, "electron-main.js"),
	["={value:(0,n.generateUuid)()};global[a.ElectronSecurityToken]", "=globalThis.kwServer.token;global[a.ElectronSecurityToken]"],
	["(0,b.fork)(this.globals.THEIA_BACKEND_MAIN_PATH,e,await this.getForkOptions())", "globalThis.kwServer.child"],
	["return console.log(`Starting backend process. PID: ${t.pid}`),new Promise(((e,r)=>{", "return new Promise(((e,r)=>{e(globalThis.kwServer.port);"],
	["contextIsolation:!0,sandbox:!1,", "contextIsolation:!0,sandbox:!1,v8CacheOptions:\"bypassHeatCheck\","]);
const main = join(app, "arduino-ide-electron-main.js");
if (!existsSync(join(app, "start.js"))) edit(main, ["require('./lib/backend/electron-main');", "require('./start.js');\nrequire('./lib/backend/electron-main');"]);
copyFileSync(join(here, "start.js"), join(app, "start.js"));
for (const f of ["cache.js", "origin.js"]) copyFileSync(join(here, f), join(back, f));
// One character outside Latin-1 makes V8 hold and read all of a script as UTF-16, and any
// outside ASCII makes the reader decode it: write them as escapes.
const ascii = (file) => writeFileSync(file, readFileSync(file, "utf8").replace(/[\x80-\uffff]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`));
for (const f of readdirSync(front)) if (f.endsWith(".js")) ascii(join(front, f));
for (const f of readdirSync(back)) if (f.endsWith(".js") && statSync(join(back, f)).size > 1e6) {
	const name = f.slice(0, -3);
	ascii(join(back, f));
	renameSync(join(back, f), join(back, `${name}.app.js`));
	writeFileSync(join(back, f), `'use strict';\n${name === "main" ? "require('./origin.js');\n" : ""}require('./cache.js')(module, '${name}');\n`);
}
