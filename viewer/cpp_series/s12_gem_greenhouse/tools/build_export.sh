#!/usr/bin/env bash
# 使い方: build_export.sh <元作品 s12_gem_greenhouse の場所> [作業ディレクトリ]
# 元のフォルダは読むだけ。必要: g++, libembree-dev (4.x), libtbb-dev, zlib1g-dev, nlohmann-json3-dev
set -euo pipefail
SRC=$(cd "$1" && pwd); HERE=$(cd "$(dirname "$0")" && pwd); WORK=${2:-$HERE/../.cache}; mkdir -p "$WORK"; WORK=$(cd "$WORK" && pwd)
files=(); for f in "$SRC"/src/*.cpp; do case $(basename "$f") in render.cpp|post.cpp) ;; *) files+=("$f");; esac; done
g++ -std=c++20 -O3 -march=native -ffast-math -fno-finite-math-only -DNDEBUG -I"$SRC/src" "${files[@]}" "$HERE/export_scene.cpp" -o "$WORK/export" -lembree4 -ltbb -lz
"$WORK/export" --shot full --detail 1 --data "$SRC/data/makehuman_cc0" --cache "$WORK/geo" --out "$WORK/gem"
