#!/usr/bin/env bash
# 使い方: build_export.sh <元作品 s09_aurora_sleigh の場所> <作業ディレクトリ>
# 元のフォルダは読むだけ。必要: g++, libembree-dev (4.x), libtbb-dev, zlib1g-dev
set -euo pipefail
SRC=$(cd "$1" && pwd); HERE=$(cd "$(dirname "$0")" && pwd); mkdir -p "$2"; WORK=$(cd "$2" && pwd)
files=(); for f in "$SRC"/src/*.cpp; do case $(basename "$f") in render.cpp|post.cpp) ;; *) files+=("$f");; esac; done
g++ -std=c++20 -O3 -march=native -ffast-math -fno-finite-math-only -DNDEBUG -I"$SRC/src" "${files[@]}" "$HERE/export_scene.cpp" -o "$WORK/export" -lembree4 -ltbb -lz
"$WORK/export" --shot full --detail 1 --data "$SRC/data" --cache "$WORK/geo" --out "$WORK/s"
