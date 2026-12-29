#!/bin/bash
# 完成品 dist/index.html を作る。資材（assets/）は焼き出し済みの物を使う
set -e; cd "$(dirname "$0")"; [ -d node_modules/esbuild ] || npm install --no-audit --no-fund
node tools/build.mjs
[ -f tools/semantics.mjs ] && node tools/semantics.mjs || true
