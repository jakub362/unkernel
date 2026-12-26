// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// The IDE's server answers its own window's page, ide://app (start.js), which
// is another origin to the browser: a file, as it was, may read any.
'use strict';
const { Server } = require('http'), { emit } = Server.prototype;
Server.prototype.emit = function (event, request, response) {
	if (event === 'request' && request.headers.origin === 'ide://app') {
		response.setHeader('access-control-allow-origin', 'ide://app');
		response.setHeader('access-control-allow-credentials', 'true');
		if (request.method === 'OPTIONS' && request.headers['access-control-request-method']) {
			response.writeHead(204, { 'access-control-allow-methods': '*, DELETE, PATCH, PUT', 'access-control-allow-headers': request.headers['access-control-request-headers'] || '*' }).end();
			return true;
		}
	}
	return emit.apply(this, arguments);
};
