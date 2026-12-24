#!/bin/sh
# dist/index.html を生成し、バイト数を検査する（65,536 超なら失敗）
set -e; cd "$(dirname "$0")"; [ -d node_modules/terser ] || npm install --no-audit --no-fund --silent
node tools/build.mjs; n=$(wc -c < dist/index.html); echo "dist/index.html = $n bytes / 65536"; [ "$n" -le 65536 ]
