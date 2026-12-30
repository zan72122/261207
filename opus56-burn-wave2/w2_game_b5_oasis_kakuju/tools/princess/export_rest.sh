#!/usr/bin/env bash
# 使い方: export_rest.sh <原版 w2_taichi_sand_oasis のフォルダ> <作業フォルダ>
set -euo pipefail
B5="$(realpath "$1")"; W="$(realpath -m "$2")"; HERE="$(cd "$(dirname "$0")" && pwd)"; B4="$B5/princess/b4"; mkdir -p "$W/obj" "$W/out"; cd "$W/obj"
F="-std=c++20 -O3 -march=native -ffast-math -fno-finite-math-only -DNDEBUG -I$B4/src"
{ for f in geom human face hair ornaments jewels; do [ -f $f.o ] || echo "$B4/src/$f.cpp $f.o"; done; [ export.o -nt "$HERE/export_rest.cpp" ] || echo "$HERE/export_rest.cpp export.o"; } > todo
[ -s todo ] && xargs -P 4 -L 1 bash -c 'g++ '"$F"' -c "$0" -o "$1"' < todo
g++ *.o -lembree4 -ltbb -lz -o pexport; ln -sfn "$B4/data" data; ln -sfn "$B4/params" params; ./pexport "$W/out"
