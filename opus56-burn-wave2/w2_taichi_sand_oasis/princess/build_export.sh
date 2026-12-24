#!/usr/bin/env bash
# 姫の頭部・髪・身体を書き出す（C++、約1分）。要 g++ libembree-dev libtbb-dev zlib1g-dev nlohmann-json3-dev
#   bash princess/build_export.sh            → cache/princess_hi（既にあれば作り直さない）
#   bash princess/build_export.sh /別の/場所  → そこへ書き出す
set -euo pipefail
source "$(dirname "$0")/../env.sh"
B4="${B4_DIR:-$W2_ROOT/princess/b4}"; OUT="$(realpath -m "${1:-$W2_CACHE/princess_hi}")"; mkdir -p "$OUT"
O="${PBUILD:-$W2_CACHE/pbuild}"; mkdir -p "$O"; cd "$O"
F="-std=c++20 -O3 -march=native -ffast-math -fno-finite-math-only -DNDEBUG -I$B4/src"
for f in geom human face hair ornaments jewels; do [ -f $f.o ] && [ $f.o -nt "$B4/src/$f.cpp" ] || echo "$B4/src/$f.cpp $f.o"; done > todo
[ -f export.o ] && [ export.o -nt "$W2_ROOT/princess/export.cpp" ] || echo "$W2_ROOT/princess/export.cpp export.o" >> todo
[ -s todo ] && xargs -P 4 -L 1 bash -c 'g++ '"$F"' -c "$0" -o "$1"' < todo
g++ *.o -lembree4 -ltbb -lz -o pexport
ln -sfn "$B4/data" data; ln -sfn "$B4/params" params
[ -f "$OUT/manifest.json" ] || DETAIL=1 HAIR=1 ./pexport "$OUT"
