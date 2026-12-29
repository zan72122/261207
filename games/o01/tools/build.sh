#!/bin/sh
# src/ を1本の game.js に束ねる。使い方: sh tools/build.sh
# 作業用フォルダ（既定 /tmp/o01-build）に three と esbuild を入れて使うので、リポジトリには node_modules を置かない
set -e
HERE=$(cd "$(dirname "$0")/.." && pwd); T=${O01_BUILD:-/tmp/o01-build}; mkdir -p "$T"; cd "$T"
[ -d node_modules/three ] || npm install --no-audit --no-fund --silent three@0.170.0 esbuild@0.28.2
NODE_PATH="$T/node_modules" ./node_modules/.bin/esbuild "$HERE/src/main.js" --bundle --minify --format=esm --target=safari15 --legal-comments=eof --outfile="$HERE/game.js" --log-level=warning
ls -l "$HERE/game.js" | awk '{print $5 " bytes"}'
