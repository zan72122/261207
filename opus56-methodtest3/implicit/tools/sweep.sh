#!/bin/bash
# 解像度と三角形数・時間の実測：1部品ずつ（部品の中だけ並列）順に取り出す。tools/sweep.sh 部品,... 倍率... → out/sweep.txt
cd "$(dirname "$0")/../core"; P=$1; shift; for q in "$@"; do echo "## q=$q"; ./target/release/implicit mesh --only "$P" --q $q --seq --topo 2>&1 | grep 'h=' ; done | tee -a ../out/sweep.txt
