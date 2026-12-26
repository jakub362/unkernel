// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// Run NAME.app.js of this directory as NAME.js, from V8's own compiled form of
// it (NAME.jsc) when that is there and fits: these bundles are megabytes, and
// parsing them again at every start is most of a start on an emulated CPU.
// V8 checks the version, its flags and the source, and compiles as usual when
// they do not match. KW_SAVE_CACHE=1 writes the .jsc files (arduino-ide.sh);
// it holds the functions that ran within KW_SAVE_AFTER seconds
// (a quarter of that in the small helpers, which start later).
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), Module = require('module');
module.exports = (module, name) => {
	const file = path.join(__dirname, name + '.app.js'), cache = path.join(__dirname, name + '.jsc');
	require('v8').setFlagsFromString('--no-flush-bytecode');
	let cachedData;
	try { cachedData = fs.readFileSync(cache); } catch {}
	const script = new vm.Script(Module.wrap(fs.readFileSync(file, 'latin1')), { filename: file, cachedData });
	if (process.env.KW_SAVE_CACHE) {
		console.log(`${name}.jsc: ${cachedData ? script.cachedDataRejected ? 'rejected' : 'used' : 'none'}`);
		setTimeout(() => { fs.writeFileSync(cache + '.' + process.pid, script.createCachedData()); fs.renameSync(cache + '.' + process.pid, cache); }, 1e3 * (process.env.KW_SAVE_AFTER || 120) / (/^(main|electron-main)$/.test(name) ? 1 : 4)).unref();
	}
	script.runInThisContext().call(module.exports, module.exports, Module.createRequire(file), module, file, __dirname);
};
