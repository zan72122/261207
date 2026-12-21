#!/usr/bin/env bash
set -e; cd "$(dirname "$0")/.."
clang --target=wasm32 -O3 -ffast-math -msimd128 -mbulk-memory -nostdlib -std=c++17 -fno-exceptions -fno-rtti -fno-builtin-memset -fno-builtin-memcpy -fvisibility=hidden -Wl,--no-entry,--export-dynamic,--allow-undefined,-z,stack-size=262144 native/sim.cpp -o src/sim.wasm
ls -l src/sim.wasm | awk '{print "sim.wasm",$5,"bytes"}'
