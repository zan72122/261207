#!/bin/bash
# ガラスの温室と雨上がりのプリンセス（三次元ガウス）を一から作る。
#   ./build.sh          本番の品質（4 コアで 3〜4 分）→ dist/index.html, dist/lite.html
#   ./build.sh draft    下見の品質（約 1 分）
# 必要なもの: g++（C++20, OpenMP）, node 18 以上。clang（wasm32）があれば並べ替えの WASM も作り直す。
set -euo pipefail
cd "$(dirname "$0")"; ROOT=$PWD; B=${BUILD_DIR:-$ROOT/build}; mkdir -p "$B/parts" dist
MODE=${1:-final}
F="-std=c++20 -O3 -march=${GS_MARCH:-x86-64-v3} -ffast-math -fno-finite-math-only -fopenmp"
echo "== 1/5 コンパイル"
pids=(); for n in arch plants face body hair dress bake; do g++ $F "src/$n.cpp" -o "$B/$n" & pids+=($!); done; for p in "${pids[@]}"; do wait "$p"; done
if command -v clang >/dev/null && command -v wasm-ld >/dev/null; then
  clang --target=wasm32 -O3 -msimd128 -mbulk-memory -nostdlib -Wl,--no-entry -Wl,--import-memory -Wl,--export=__heap_base -Wl,-z,stack-size=16384 -o "$B/sort.wasm" src/sort.c
  node -e 'const fs=require("fs");const b=fs.readFileSync(process.argv[1]).toString("base64");const f="viewer/gs.js";let s=fs.readFileSync(f,"utf8");const t=s.replace(/const SORT_WASM=\x27[^\x27]*\x27/,"const SORT_WASM=\x27"+b+"\x27");if(t!==s)fs.writeFileSync(f,t);' "$B/sort.wasm"
fi
echo "== 2/5 ガウスを育てる"
cd "$B/parts"; ../arch & a=$!; ../plants & b=$!; wait $a $b
../face & a=$!; ../body & b=$!; ../hair & c=$!; wait $a $b $c; ../dress
PARTS="iron.gs floor.gs floorbase.gs curbs.gs glass.gs outside.gs shafts.gs bed.gs hydrangea.gs tall.gs arch.gs twig.gs extra.gs face.gs body.gs dress.gs hair.gs"
echo "== 3/5 光を焼き込む"
if [ "$MODE" = draft ]; then Q="--rays 16 --sun 6 --bounce 2 --dens .5"; else Q="--rays 48 --sun 16 --bounce 3 --dens 1"; fi
../bake ../scene.gsp $Q --lite ../lite.gsp .30 $PARTS
cd "$ROOT"
echo "== 4/5 梱包"
node tools/pack.mjs "$B/scene.gsp" dist/index.html; node tools/pack.mjs "$B/lite.gsp" dist/lite.html
echo "== 5/5 できあがり"; ls -la dist
