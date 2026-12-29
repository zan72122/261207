#!/usr/bin/env bash
# 道具の組み立て（布の計算・岩の格子・間引き）
set -euo pipefail; cd "$(dirname "$0")"; W=${PRINCESS_WORK:-../../work/princess}; mkdir -p "$W/bin" "$W/cache"; M=../../third_party/meshoptimizer
O="-O3 -march=native -fopenmp -std=c++20 -w"
g++ $O cloth.cpp -ffast-math -o "$W/bin/cloth"
g++ $O rockgrid.cpp -o "$W/bin/rockgrid"
g++ $O simp.cpp $M/simplifier.cpp $M/allocator.cpp $M/indexgenerator.cpp -o "$W/bin/simp"
