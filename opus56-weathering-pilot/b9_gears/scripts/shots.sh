#!/bin/bash
# MODES=1 scripts/shots.sh … とすると After だけを描き直す
# shots.sh [RES] [SPP] — 検収用の比較画像。B9 の庭全体（6区画＋地形）を組み立て、同じプロセスの中で材質だけを切り替えて撮る
cd "$(dirname "$0")/.."; H=$PWD; RES=${1:-4096}; SPP=${2:-32}; Q=$H/work/qs; mkdir -p "$Q" shots; rm -f "$Q"/*
# 名前  カメラ位置  注視点  縦画角  幅 高さ
cat > work/shots.txt <<'T'
01_front     -13 4.4 -12  -13.2 3.2 -28  48  2000 1400
02_material  -8.6 3.1 -16.5  -11.5 2.6 -28  29  2000 1600
03_closeup   -8.2 2.2 -24.2  -9.2 2.5 -28  20  2000 1600
04_bevel     -7.2 1.6 -22.5  -8.6 1.2 -28.3  26  2000 1600
05_bearing   -5.6 1.3 -29.6  -7.6 .1 -31  22  2000 1600
06_weakest_rear  -7.6 1 -39  -7.6 0 -32.4  38  2000 1400
07_hub       -11.6 4.4 -22  -13.2 4.2 -28  24  2000 1600
T
while read -r n a; do [ -n "$n" ] || continue; for m in ${MODES:-0 1}; do t=$([ $m = 0 ] && echo before || echo after); echo "$m 127 $a $SPP 1.3" > "$Q/${n}_$t.job"; done; done < work/shots.txt
(cd work/run; ./build/pilot --full --res "$RES" --load-sets ../../cache/sets_$RES.bin --serve ../qs > ../shots.log 2>&1 &)
while ls "$Q"/*.job >/dev/null 2>&1; do sleep 2; done; touch "$Q/stop"
for f in "$Q"/*.png; do b=$(basename "$f" .png); t=${b##*_}; cp "$f" "shots/${t}_${b%_*}.png"; done; ls -la shots
