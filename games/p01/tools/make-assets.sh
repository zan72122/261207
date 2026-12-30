#!/bin/sh
# 造形と光を dist/assets へ取り込む。make-assets.sh <焼き込みフォルダ> [姫の作業フォルダ]
set -e; cd "$(dirname "$0")/.."; PY=${PY:-python3}; A=dist/assets
$PY tools/world/export.py "$1" $A/tex | tail -2; node tools/world/pack.mjs "$1/raw" $A/world.bin $A/world.json world.json; cp "$1/raw/layout.json" "$1/raw/nav.json" $A/; cp "$1/raw/nav_h.raw" $A/nav_h.bin; cp "$1/raw/nav_k.raw" $A/nav_k.bin
if [ -n "$2" ]; then $PY tools/chars/export.py "$2" $A/chars_meta.json | tail -1; node tools/world/pack.mjs "$2" $A/chars.bin $A/chars.json chars.json; fi
