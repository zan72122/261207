#!/usr/bin/env bash
# 群れの計算を WASM に組む（clang 18 と wasm-ld）
set -euo pipefail; cd "$(dirname "$0")/.."; mkdir -p work
clang --target=wasm32 -O3 -msimd128 -mbulk-memory -ffast-math -nostdlib -Wl,--no-entry -Wl,--initial-memory=33554432 -o work/flock.wasm sim/flock.c
