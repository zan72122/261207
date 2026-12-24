#!/bin/sh
# dist/index.html（単一ファイル）と semantics.json を生成する。必要なのは node のみ
set -e
cd "$(dirname "$0")"
node tools/bundle.mjs dist/index.html
[ -f tools/semantics.mjs ] && node tools/semantics.mjs semantics.json || true
