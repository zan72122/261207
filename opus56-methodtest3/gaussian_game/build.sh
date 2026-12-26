#!/usr/bin/env bash
# 雨あがりの温室：生成 → 焼き → 間引き → 梱包 → dist/
#   必要なもの：g++（C++20, OpenMP）と node 18 以上。clang があれば並べ替えの wasm も作り直す
#   姫の骨つきメッシュ（assets/princess.bin）と床の絵（assets/floor_*.webp）は生成済みを同梱。
#   作り直すとき：  ANNY=<anny 0.6.2 の data フォルダー> python3 princess/make.py assets/princess.bin
#                   python3 tools/floor_img.py build/parts/floor.tex assets
#   ./build.sh          変わった所だけ作り直す（はじめては 4 コアで約 3 分）
#   ./build.sh clean    最初から
set -euo pipefail
cd "$(dirname "$0")"; B="${BUILD_DIR:-$PWD/build}"
[ "${1:-}" = clean ] && rm -rf "$B"
mkdir -p "$B/bin" "$B/parts"
ARCH=-march=x86-64-v3; [ "$(uname -m)" = x86_64 ] || ARCH=-mcpu=native
F="-std=c++20 -O3 $ARCH -ffast-math -fno-finite-math-only -fopenmp"
newer(){ local o="$1"; shift; [ ! -e "$o" ] && return 0; for i in "$@"; do [ "$i" -nt "$o" ] && return 0; done; return 1; }
for p in arch plants bake prep tex; do if newer "$B/bin/$p" src/$p.cpp src/gs.h src/world.h src/sky.h; then echo "・組む $p"; g++ $F src/$p.cpp -o "$B/bin/$p" & fi; done; wait
for p in arch plants bake prep tex; do [ -x "$B/bin/$p" ] || { echo "$p を組めませんでした"; exit 1; }; done
[ -e "$B/parts/iron.gs" ] && ! newer "$B/parts/iron.gs" "$B/bin/arch" || { echo "・建物"; "$B/bin/arch" "$B/parts"; }
[ -e "$B/parts/objects.bin" ] && ! newer "$B/parts/objects.bin" "$B/bin/plants" || { echo "・草花"; "$B/bin/plants" "$B/parts"; }
if newer "$B/baked.bin" "$B/bin/bake" "$B/parts/iron.gs" "$B/parts/objects.bin"; then echo "・光を焼く（約 1 分）"; (cd "$B/parts" && ../bin/bake ../baked.bin --rays 48 --sun 16 --bounce 3 --dens .7 iron.gs floor.gs floorbase.gs curbs.gs glass.gs outside.gs shafts.gs bed.gs hydrangea.gs tall.gs arch.gs twig.gs small.gs extra.gs); fi
if newer "$B/scene.bin" "$B/bin/prep" "$B/baked.bin"; then echo "・間引いて詰める"; "$B/bin/prep" "$B/baked.bin" "$B/parts/objects.bin" "$B/scene.bin"; fi
if newer "$B/tex.bin" "$B/bin/tex" "$B/baked.bin"; then echo "・平らな面"; (cd "$B" && ./bin/tex baked.bin parts/ tex.bin); fi
if command -v clang >/dev/null && command -v wasm-ld >/dev/null; then clang --target=wasm32 -O3 -msimd128 -mbulk-memory -nostdlib -Wl,--no-entry -Wl,--import-memory -Wl,--export=__heap_base -Wl,-z,stack-size=16384 src/sort.c -o "$B/sort.wasm"; else cp assets/sort.wasm "$B/sort.wasm"; fi
echo "・まとめる"; node tools/semantics.mjs "$B"; node tools/dist.mjs "$B" dist
echo "できあがり：dist/index.html（http で開く。例： npx serve dist）"
