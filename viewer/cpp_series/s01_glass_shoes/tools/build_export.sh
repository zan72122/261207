#!/usr/bin/env bash
# 使い方: build_export.sh <元作品 s01_glass_shoes の場所> [作業ディレクトリ]
# 元のフォルダは読むだけ。必要: g++, libembree-dev (4.x), libtbb-dev, zlib1g-dev, nlohmann-json3-dev, libmeshoptimizer-dev
# 任意: OIDN=<Open Image Denoise 2.x を展開した場所> で床の焼き込みのざらつきを取る
# 環境変数: SPP(焼き込みの標本数の倍率) PHOTONS FLOORRES HSTRIDE HERO
set -euo pipefail
SRC=$(cd "$1" && pwd); HERE=$(cd "$(dirname "$0")" && pwd); WORK=${2:-$HERE/../.cache}; mkdir -p "$WORK/geo" "$WORK/raw"; WORK=$(cd "$WORK" && pwd)
files=(); for f in "$SRC"/src/*.cpp; do case $(basename "$f") in render.cpp) ;; *) files+=("$f");; esac; done
oidn=(); if [ -n "${OIDN:-}" ]; then oidn=(-DHAVE_OIDN -I"$OIDN/include" -L"$OIDN/lib" -lOpenImageDenoise "-Wl,-rpath,$OIDN/lib"); fi
g++ -std=c++20 -O3 -march=native -ffast-math -fno-finite-math-only -DNDEBUG -I"$SRC/src" "${files[@]}" "$HERE/export.cpp" -o "$WORK/export" -lembree4 -ltbb -lz -lmeshoptimizer "${oidn[@]}"
cd "$WORK" && ./export --shot full --detail 1 --data "$SRC/data" --cache "$WORK/geo" --out "$WORK/raw"
