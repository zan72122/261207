#!/bin/bash
# 一部の部品だけで組んだ下見ページ out/mini：tools/mini.sh 部品,... 倍率 光線数 [作り直す部品]
cd "$(dirname "$0")/../core" && cargo build --release 2>&1 | grep -E '^error' -A8; mkdir -p ../out/mini; R=(); [ -n "$4" ] && R=(--re "$4"); ./target/release/implicit build --only "$1" --q ${2:-0.7} --rays ${3:-48} "${R[@]}" --out ../out/mini 2> ../out/mini.log; grep -E '^error|panick|light|total|pack' ../out/mini.log; cd .. && node tools/assemble.mjs out/mini out/mini
