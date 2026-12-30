#!/bin/sh
# 使い方: sh tools/checkpoint.sh gen1   いまの公開物を、そのまま開ける形で checkpoints/ に残す
set -e; cd "$(dirname "$0")/.."; d="checkpoints/$1"; mkdir -p "$d/dist"; cp index.html "$d/"; cp dist/main.js "$d/dist/"; cp -r assets "$d/"; echo "$d $(du -sh "$d" | cut -f1)"
