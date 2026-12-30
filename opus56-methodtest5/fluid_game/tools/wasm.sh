#!/bin/bash
# wasm.sh out.wasm : the solver as WebAssembly with 128 bit vectors. needs clang with the wasm32 target and wasm-ld
set -e; cd "$(dirname "$0")/.."; ${CLANG:-clang++} --target=wasm32 -O3 -msimd128 -mbulk-memory -ffast-math -fno-exceptions -fno-rtti -nostdlib -fno-builtin-memset -Wl,--no-entry -Wl,--export-memory -Wl,--initial-memory=33554432 -Wl,-z,stack-size=65536 -Wl,--strip-all -o "$1" sim/water.cpp; ls -l "$1"
