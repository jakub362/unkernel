#!/bin/sh
# SPDX-License-Identifier: MIT
# Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>
# build.sh: kwfast.jar, and the same in ../minecraft-kwfast.ts for the page.
set -e
cd "$(dirname "$0")"
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
curl -fsSL -o "$t/mixin.jar" https://maven.fabricmc.net/net/fabricmc/sponge-mixin/0.15.5+mixin.0.8.7/sponge-mixin-0.15.5+mixin.0.8.7.jar
mkdir "$t/out"
javac -proc:none --release 8 -Xlint:-options -cp "$t/mixin.jar" -d "$t/out" $(find src -name '*.java' | sort)
cp fabric.mod.json kwfast.mixins.json "$t/out"
(cd "$t/out" && jar --create --file "$t/kwfast.jar" --date=2026-12-23T00:00:00Z --no-manifest .)
{
	echo "// SPDX-License-Identifier: MIT"
	echo "// Copyright (C) 2026 jakub362 <jakub362@users.noreply.github.com>"
	echo "// Made by minecraft-mod/build.sh: the mod minecraft-mod/, as base64."
	echo "export default \"$(base64 -w0 "$t/kwfast.jar")\";"
} > ../minecraft-kwfast.ts
cp "$t/kwfast.jar" "${1:-/dev/null}"
