#!/bin/bash
# 作り直し：tools/make.sh 倍率 光線数 [作り直す部品,...]（省略時は全部）
cd "$(dirname "$0")/../live" && cargo build --release 2>&1 | grep -E "^error" -A8; cp target/wasm32-unknown-unknown/release/live.wasm ../viewer/live.wasm; cd ../core && cargo build --release 2>&1 | grep -E '^(error|warning: unused)' -A8; R=(); [ -n "$3" ] && R=(--re "$3"); shift 3; ./target/release/implicit build --q ${1:-1} --rays ${2:-64} "${R[@]}" "$@" 2> ../out/build.log; grep -E 'panick|light|total|MB|tris' ../out/build.log; cd .. && node tools/assemble.mjs
