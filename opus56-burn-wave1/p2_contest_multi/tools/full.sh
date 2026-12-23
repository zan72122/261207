#!/bin/bash
# 合格判定一式（verify・stress・kid・loops×2）。使い方: full.sh <出力フォルダ> <名前=html>...  名前ごとに並列2本まで
D=$(cd "$(dirname "$0")" && pwd); O=$1; shift; mkdir -p "$O"; export D O
for it in "$@"; do n=${it%%=*}; f=${it#*=}; mkdir -p "$O/$n"; for t in "verify verify" "stress stress" "kid kid" "loopsA loops 縦,2周目" "loopsB loops 3周目,横長"; do echo "$n $f $t"; done; done | xargs -P 2 -L 1 bash -c 'n=$0; f=$1; k=$2; t=$3; a=$4; "$D/$t" "$f" "$O/$n/$k" $a > "$O/$n/$k.txt" 2>&1; echo "$n $k: $(tail -1 "$O/$n/$k.txt" | cut -c1-120)"'
