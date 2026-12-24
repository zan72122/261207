#!/usr/bin/env bash
# 元作品のソースを読み出して（変更しない）書き出し器を作り、parts.bin / floor.png / lace.png / scene.json を出力する
# 使い方: tools/build.sh [作業ディレクトリ]   必要: g++ libembree-dev libtbb-dev zlib1g-dev nlohmann-json3-dev
set -euo pipefail
T="$(cd "$(dirname "$0")" && pwd)"; W="${1:-$T/../.cache}"; mkdir -p "$W/obj" "$W/out"; W="$(cd "$W" && pwd)"
REF="${SRC_REF:-origin/claude/gifted-cray-pn6k0u}"
(cd "$(git -C "$T" rev-parse --show-toplevel)" && git archive "$REF" opus56-cpp-series/s10_dress_fitting) | tar x -C "$W"
D="$W/opus56-cpp-series/s10_dress_fitting"; cd "$D"
F="-std=c++20 -O3 -march=native -ffast-math -fno-finite-math-only -Isrc"
for f in src/*.cpp; do n=$(basename "$f" .cpp); case $n in main|post) continue;; esac; g++ $F -c "$f" -o "$W/obj/$n.o" & done; wait
g++ $F "$T/export.cpp" "$W"/obj/*.o -o "$W/obj/export" -lembree4 -ltbb -lz
"$W/obj/export" "$W/out"
