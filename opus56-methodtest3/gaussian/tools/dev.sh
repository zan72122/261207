#!/bin/bash
# 開発用: dev.sh build <名前...> で個別コンパイル
cd "$(dirname "$0")/.."; W=${GSW:-/tmp/claude-0/s/598453761992/scratchpad}; F="-std=c++20 -O3 -march=x86-64-v3 -ffast-math -fno-finite-math-only -fopenmp"
for n in "$@"; do (g++ $F src/$n.cpp -o $W/$n 2>&1 | grep -E "error" | head -20) & done; wait
