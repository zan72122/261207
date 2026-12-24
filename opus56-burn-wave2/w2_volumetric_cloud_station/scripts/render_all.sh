#!/bin/bash
# 納品8画角の本番描画。使い方: scripts/render_all.sh [spp=64] [threads=4] [seed=1] [scale=1]
# 1画角ずつ別プロセスで描く（途中で止めても済んだ分は残る）。各画角に timeout を付ける。
SPP=${1:-64}; TH=${2:-4}; SEED=${3:-1}; SC=${4:-1}; mkdir -p shots out
for c in 01_wide 02_wide_noprincess 03_princess 04_face 05_mid_train 06_far_tele 07_overhead 08_cloudlight; do
  timeout 7200 build/station --threads $TH --seed $SEED --cam $c --spp $SPP --scale $SC --haze --out out/final > out/final_$c.log 2>&1 && cp out/final/$c.png shots/$c.png
  tail -n 1 out/final_$c.log
done
build/station --seed $SEED --semantics semantics.json --stats | tee out/stats.txt
python3 scripts/check_semantics.py semantics.json semantics.json.ids.txt
python3 scripts/count_pixels.py shots/*.png
