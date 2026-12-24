#!/bin/sh
# 納品画角の本番描画: tools/final.sh "<番号 0-7 の列>" [spp] [幅] [高さ] [出力先]
# dist/index.html（納品物そのもの）を開いて撮る。1画角ずつ独立に走り、途中で止めても撮れた分は残る
cd "$(dirname "$0")/.."; N=${2:-96}; W=${3:-1920}; H=${4:-1080}; O=${5:-shots}; mkdir -p "$O"
set -- $1
for v in "$@"; do name=$(echo "1_wide 2_wide_no_princess 3_princess 4_face 5_midground 6_far_telephoto 7_aerial 8_material" | cut -d' ' -f$((v+1)))
  timeout 2400 node tools/shot.mjs --html=dist/index.html --out="$O/$name.png" --v=$v --n=$N --w=$W --h=$H --q=1 --haze=${HAZE:-0} --t=${T:-0.9} || echo "FAILED $name"; done
