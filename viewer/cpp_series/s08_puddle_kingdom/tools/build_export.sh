#!/usr/bin/env bash
# 使い方: build_export.sh <元作品 s08_puddle_kingdom の場所> [作業ディレクトリ]
# 元のフォルダは読むだけ。必要: g++, libembree-dev (4.x), libtbb-dev, zlib1g-dev, pip install meshoptimizer numpy pillow (libmeshoptimizer は pip 版に同梱)
set -euo pipefail
SRC=$(cd "$1" && pwd); HERE=$(cd "$(dirname "$0")" && pwd); WORK=${2:-$HERE/../.cache}; mkdir -p "$WORK"; WORK=$(cd "$WORK" && pwd)
files=(); for f in "$SRC"/src/*.cpp; do case $(basename "$f") in main.cpp|render.cpp|post.cpp) ;; *) files+=("$f");; esac; done
g++ -std=c++20 -O3 -march=native -ffast-math -fno-finite-math-only -DNDEBUG -I"$SRC/src" "${files[@]}" "$HERE/export_scene.cpp" -o "$WORK/export" -lembree4 -ltbb -lz
"$WORK/export" "$SRC/data" "$WORK/geo" "$WORK/scene.bin"
python3 "$HERE/write_glb.py" "$WORK/scene.bin" "$HERE/.."
