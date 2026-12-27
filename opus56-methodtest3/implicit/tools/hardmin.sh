#!/bin/bash
# 比較用：同じ式の smin を min に差し替えて抽出する。tools/hardmin.sh 倍率 光線数 部品,... → out/hard
cd "$(dirname "$0")/../core" && cargo build --release --features hardmin --target-dir target/hard 2>&1 | grep -E '^error' -A8
mkdir -p ../out/hard; CACHE=../out/cache_hard ./target/hard/release/implicit build --only "$3" --q $1 --rays $2 --out ../out/hard 2>&1 | grep -E "pack|total|panick"; cd .. && node tools/assemble.mjs out/hard out/hard
