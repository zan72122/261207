#!/bin/sh
# Bundles src/ and Three.js into game.js.  npm i three@0.188.0 esbuild@0.28.2  must have been run in $DEPS.
# (The alias points at the tree-shakeable module build; addons are not used.)
set -e
cd "$(dirname "$0")"
DEPS="${DEPS:-./node_modules}"
"$DEPS/.bin/esbuild" src/main.js --bundle --minify --format=iife --target=safari15 --charset=utf8 --legal-comments=eof --alias:three="$(cd "$DEPS" && pwd)/three/build/three.module.js" --outfile=game.js --log-level=warning
ls -l game.js; gzip -9c game.js | wc -c
