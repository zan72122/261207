#!/usr/bin/env bash
# build one zone module only: scripts/zbuild.sh N   (engine must be built once: ninja -C build garden)
set -euo pipefail
cd "$(dirname "$0")/.."; n=$1; mkdir -p build
timeout 170 g++ -std=c++20 -O2 -march=native -ffast-math -fno-finite-math-only -fPIC -shared -Isrc zones/z$n/*.cpp -o build/z$n.so.tmp$$ && mv build/z$n.so.tmp$$ build/z$n.so
