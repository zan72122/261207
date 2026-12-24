#!/usr/bin/env bash
# 使い方: build_export.sh <元作品 s07_crystal_cave_dragon の場所> <作業ディレクトリ>
# 元のフォルダは読むだけ。必要: g++, libembree-dev (4.x), libtbb-dev, zlib1g-dev, nlohmann-json3-dev, python3 (numpy, meshoptimizer)
set -euo pipefail
SRC=$(cd "$1" && pwd); HERE=$(cd "$(dirname "$0")" && pwd); mkdir -p "$2"; WORK=$(cd "$2" && pwd)
FLAGS="-std=c++20 -O3 -march=native -ffast-math -fno-finite-math-only -DNDEBUG -I$SRC/src"
objs=()
for f in "$SRC"/src/*.cpp; do b=$(basename "$f" .cpp); case $b in render|post) continue;; esac; g++ $FLAGS -c "$f" -o "$WORK/$b.o"; objs+=("$WORK/$b.o"); done
g++ $FLAGS -c "$HERE/export_scene.cpp" -o "$WORK/export_scene.o"
g++ "${objs[@]}" "$WORK/export_scene.o" -lembree4 -ltbb -lz -o "$WORK/export"
run() { MODE=$1 "$WORK/export" --shot full --detail 1 --data "$SRC/data" --cache "$WORK/geo" --out "$WORK/s" --photons "${PH:-8000000}" --photonr .006; }
run dump
python3 "$HERE/pack.py" prepare "$WORK"
run bake
python3 "$HERE/pack.py" glb "$WORK" "$HERE/../scene.glb"
