#!/usr/bin/env bash
# 使い方: build_export.sh <元作品 s03_candy_coronation の場所> [作業ディレクトリ]
# 元のフォルダは読むだけ。必要: g++, libembree-dev (4.x), libtbb-dev, zlib1g-dev, nlohmann-json3-dev, python3 (numpy meshoptimizer pillow)
set -euo pipefail
SRC=$(cd "$1" && pwd); HERE=$(cd "$(dirname "$0")" && pwd); WORK=${2:-$HERE/../work}; mkdir -p "$WORK"; WORK=$(cd "$WORK" && pwd)
files=(); for f in "$SRC"/src/*.cpp; do case $(basename "$f") in render.cpp|post.cpp) ;; *) files+=("$f");; esac; done
g++ -std=c++20 -O3 -march=native -ffast-math -fno-finite-math-only -DNDEBUG -I"$SRC/src" "${files[@]}" "$HERE/export_scene.cpp" -o "$WORK/export" -lembree4 -ltbb -lz
# 目線は顔の寄り(shots/03)と同じ。照明は本番と同じ "full" の設定
export GAZE=1 GX=.285 GY=-.015
MODE=dump "$WORK/export" --shot full --detail 1 --data "$SRC/data" --cache "$WORK/geo" --out "$WORK/candy"
python3 "$HERE/pack.py" "$WORK" "$SRC" "$HERE/.."
