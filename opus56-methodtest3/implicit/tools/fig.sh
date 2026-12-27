#!/bin/bash
# 姫だけの下見（粗い格子・別キャッシュ）：tools/fig.sh 倍率 光線数 部品,... → out/fig
cd "$(dirname "$0")/../core" && cargo build --release 2>&1 | grep -E '^error' -A8; mkdir -p ../out/fig; CACHE=../out/cache_fig ./target/release/implicit build --only "$3" --q $1 --rays $2 --out ../out/fig 2>&1 | grep -E "pack|total|panick"; cd .. && node tools/assemble.mjs out/fig out/fig
