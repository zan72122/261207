#!/bin/bash
# 監査用の素材づくり（1案）。使い方: kit.sh <game.htmlのあるフォルダ>  → film.mp4・film1..n.jpg（約1.5秒おきの一覧）・静止画
D=$(cd "$(dirname "$0")" && pwd); K=$1
"$D/film" "$K/game.html" "$K/film.mp4" 90 960x640 > "$K/film.txt" 2>&1
rm -f "$K"/film_*.jpg; timeout 40 ffmpeg -loglevel error -y -i "$K/film.mp4" -vf "fps=2/3,scale=480:-2,tile=4x4:padding=6:color=0x334455" -q:v 4 "$K/film_%d.jpg"
"$D/play" "$K/game.html" "$K" '[{"adv":1.5},{"shot":"open_wide"},{"auto":6},{"adv":0.6},{"shot":"after6_wide"}]' 1180x820 1.5 > "$K/still.txt" 2>&1
"$D/play" "$K/game.html" "$K" '[{"adv":1.5},{"shot":"open_tall"},{"auto":10},{"adv":0.6},{"shot":"after10_tall"}]' 390x844 2 >> "$K/still.txt" 2>&1
echo "$(basename "$K"): $(cat "$K/film.txt" | tail -1 | cut -c1-160) $(ls "$K" | tr '\n' ' ')"
