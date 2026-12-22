#!/bin/sh
# 成果物6枚を描き直す。  使い方: sh shoot.sh [標本数の倍率% 既定100] [01_hall など1枚だけ]
# 途中経過は work/*.npz に残り、止めても同じコマンドで続きから足せる。GPU不要（CPU描画）。
cd "$(dirname "$0")" && sh src/build.sh && mkdir -p shots work
P=${1:-100}
while read n shot size spp; do
  [ -n "$2" ] && [ "$2" != "$n" ] && continue
  python3 render.py $shot --size $size --spp $((spp*P/200*2)) --per 2 --resume work/$n.npz --out shots/$n.png
done <<L
01_hall hall 1920x1080 32
02_princess portrait 1800x1200 30
03_face closeup 1400x1400 32
04_touch unicorn 1800x1350 28
05_melt melt 1800x1200 28
06_swan swan 1200x1500 24
L
