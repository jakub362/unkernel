// SPDX-License-Identifier: MIT
// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
// Arduino IDE 2, which Arduino does not publish for Linux on arm64: their
// x86-64 release with its native parts replaced (guest/tools/arduino-ide.sh),
// in pieces the page's own site serves (FILES, web/cloudflare/worker.js) and
// the page pushes in. An Electron program; its version (30) crashes as a
// Wayland client here, so it runs through Xwayland.
// Boards and libraries come from downloads.arduino.cc over https, a host
// behind Cloudflare, which our Wisp server cannot reach from a Worker; it
// sends CORS headers, so the page itself can (config.ts DEFAULT_ROUTES, plain
// http in the guest). fetch.py bridges the two for arduino-cli alone: a proxy
// that answers this host's https itself, with a certificate made here that
// only arduino-cli trusts, and passes other hosts on untouched. arduino-cli
// checks the index's signature and each archive's SHA-256 as ever.
import { FILES } from "../../config.ts";
import type { TerminalApp } from "../types.ts";
import { XWL_DOWNLOAD, XWL_PACKAGES, XWL_PREP, XWL_SH } from "../xwl.ts";
import { DIR, PARTS } from "./arduino2-files.ts";

const FETCH_PY = `# The proxy of arduino-cli (see arduino2.ts): python3 fetch.py PORT CERT KEY
import http.client, http.server, select, socket, ssl, sys
HOST = "downloads.arduino.cc"
tls = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
tls.load_cert_chain(sys.argv[2], sys.argv[3])

class H(http.server.BaseHTTPRequestHandler):
	protocol_version = "HTTP/1.1"
	def log_message(self, *a): pass
	def do_CONNECT(self):
		host, _, port = self.path.rpartition(":")
		self.close_connection = True
		if host == HOST:
			self.send_response(200); self.end_headers()
			self.connection = self.request = tls.wrap_socket(self.connection, server_side=True)
			self.rfile, self.wfile = self.connection.makefile("rb"), self.connection.makefile("wb", 0)
			self.close_connection = False
			while not self.close_connection: self.handle_one_request()
			return
		try: up = socket.create_connection((host, int(port)), 60)
		except OSError: return self.send_error(502)
		self.send_response(200); self.end_headers()
		pair = [self.connection, up]
		while True:
			for s in select.select(pair, [], [], 600)[0] or [None]:
				data = s and s.recv(65536)
				if not data: up.close(); return
				(up if s is self.connection else self.connection).sendall(data)
	def do_GET(self):
		path, host = self.path, HOST
		if path.startswith("http://"):
			host, _, path = path[7:].partition("/"); path = "/" + path
		keep = {k: v for k, v in self.headers.items() if k.lower() in ("range", "if-none-match", "if-modified-since", "user-agent")}
		try:
			c = http.client.HTTPConnection(host, timeout=300)
			c.request(self.command, path, headers=keep)
			r = c.getresponse()
		except OSError: return self.send_error(502)
		self.send_response(r.status)
		n = r.getheader("content-length")
		for k, v in r.getheaders():
			if k.lower() not in ("connection", "transfer-encoding", "keep-alive"): self.send_header(k, v)
		if n is None: self.send_header("connection", "close"); self.close_connection = True
		self.end_headers()
		if self.command == "HEAD": return
		while data := r.read(65536): self.wfile.write(data)
	do_HEAD = do_GET

class S(http.server.ThreadingHTTPServer):
	daemon_threads = True
	def handle_error(self, *a): pass
S(("127.0.0.1", int(sys.argv[1])), H).serve_forever()
`;

const CLI_SH = `#!/bin/bash
# arduino-cli through fetch.py (see arduino2.sh)
i=0
while ! (: < /dev/tcp/127.0.0.1/38211) 2>/dev/null && [ $i -lt 60 ]; do i=$((i + 1)); sleep 0.5; done
export ARDUINO_NETWORK_PROXY=http://127.0.0.1:38211 SSL_CERT_FILE="$HOME/.apps/arduino2/ca.pem"
exec "$0.bin" "$@"
`;

const SETTINGS = `{
	"arduino.checkForUpdates": false,
	"arduino.survey.notification": false
}
`;

const RUN_SH = `#!/bin/bash
# Unpack Arduino IDE 2 the first time, then open it
set -e
R=arduino-ide/resources/app/lib/backend/resources
if [ ! -e arduino-ide/ready ]; then
	ls part.* >/dev/null 2>&1 || { echo "The download did not finish: check the internet and open the app again"; exit 1; }
	echo "Unpacking (400 MB)"
	cat part.* | zstd -dc --long=27 | tar -xf -
	rm -f part.*
	mv $R/arduino-cli $R/arduino-cli.bin
	install -m 755 cli.sh $R/arduino-cli
	touch arduino-ide/ready
fi
if [ ! -e ca.pem ]; then
	openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes -days 3650 -subj "/CN=downloads.arduino.cc" -addext "subjectAltName=DNS:downloads.arduino.cc" -keyout key.pem -out cert.pem 2>/dev/null
	chmod 600 key.pem
	cat /etc/ssl/certs/ca-certificates.crt cert.pem > ca.pem
fi
# The compiled form of the window's scripts, where Chromium looks for it (arduino-ide.sh).
C=~/.config/arduino-ide/"Code Cache"
[ -e "$C" ] || { mkdir -p "$C"; cp -r arduino-ide/page-cache "$C/js"; }
[ -e ~/.arduinoIDE/settings.json ] || { mkdir -p ~/.arduinoIDE; cp settings.json ~/.arduinoIDE/; }
python3 fetch.py 38211 cert.pem key.pem &
trap 'kill %1 2>/dev/null' EXIT
echo "Starting: three or four minutes (the window shows the logo meanwhile)"
export FRONTEND_CONNECTION_TIMEOUT=900000
dbus-run-session -- ./arduino-ide/arduino-ide --no-sandbox --ozone-platform=x11 --password-store=basic
`;

export default {
	id: "arduino2",
	title: "Arduino IDE 2",
	desc: "The new Arduino IDE: autocomplete, board and library manager (a large download, slow to start)",
	slow: 4,
	icon: "♾️",
	colors: ["#2dd4bf", "#134e4a"],
	needs: { net: true, wayland: true },
	packages: { debian: [...XWL_PACKAGES, "zstd", "openssl", "ca-certificates", "python3-minimal", "dbus-daemon", "libegl1", "libegl-mesa0", "libgtk-3-0t64", "libnss3", "libgbm1", "libasound2t64", "libsecret-1-0", "libxkbfile1", "fonts-liberation"] },
	downloads: [XWL_DOWNLOAD, ...PARTS.map((sha256, i) => {
		const path = `part.${String(i).padStart(2, "0")}`;
		return { path, url: `${FILES}/${DIR}/${path}`, sha256, cors: true, unless: "[ -e arduino-ide/ready ]" };
	})],
	files: {
		"xwl.sh": { content: XWL_SH, mode: 0o755 }, "arduino2.sh": { content: RUN_SH, mode: 0o755 }, "cli.sh": { content: CLI_SH, mode: 0o755 },
		"fetch.py": { content: FETCH_PY }, "settings.json": { content: SETTINGS },
	},
	waylandIds: ["arduino-ide", "Arduino IDE", "arduino-ide-electron-main"],
	commands: [XWL_PREP, "./xwl.sh ./arduino2.sh"],
} satisfies TerminalApp;
