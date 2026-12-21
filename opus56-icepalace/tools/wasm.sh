#!/usr/bin/env bash
# 実行時C++ → WASM。既定はスカラー版のみ（tools/bench.mjs の実測でSIMD版に優位が無く、iPadOS 16.4未満でも動くため）
# ./tools/wasm.sh bench … 比較用のSIMD版も build/ に作る
set -e; cd "$(dirname "$0")/.."
F="--target=wasm32 -O3 -ffast-math -mbulk-memory -nostdlib -std=c++17 -fno-exceptions -fno-rtti -fno-builtin-memset -fno-builtin-memcpy -fvisibility=hidden -Wl,--no-entry,--export-dynamic,--allow-undefined,-z,stack-size=262144 native/sim.cpp"
clang $F -o src/sim.wasm; ls -l src/sim.wasm | awk '{print $9,$5,"bytes"}'
if [ "${1:-}" = bench ]; then clang $F -msimd128 -o build/sim_simd.wasm; fi
