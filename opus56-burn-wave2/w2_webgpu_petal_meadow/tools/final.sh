#!/bin/sh
# 納品8点の撮影と検査。1点ずつ別々に開き、同じ手順（同じ seed・同じ計算ステップ数）で同じ瞬間の場面を再現して撮る
#   sh tools/final.sh [画角名 ...]    既定は8点すべて。W H SIM DT PET を環境変数で変更可
cd "$(dirname "$0")/.."; mkdir -p shots .tmp/final; [ -f dist/index.html ] || ./build.sh
W=${W:-1600} H=${H:-900} SIM=${SIM:-60} DT=${DT:-0.4}
for s in ${@:-wide empty princess face mid far top detail}; do
  case $s in wide) n=1_wide;; empty) n=2_empty;; princess) n=3_princess;; face) n=4_face;; mid) n=5_mid;; far) n=6_far;; top) n=7_top;; detail) n=8_detail;; *) n=x_$s;; esac
  ( flock 9; LIMIT=${LIMIT:-170} timeout 175 node tools/shot.cjs shots "{\"html\":\"$PWD/dist/index.html\",\"w\":$W,\"h\":$H,\"q\":\"high\"${PET:+,\"petals\":$PET}}" "[{\"cam\":\"$s\",\"sim\":$SIM,\"dt\":$DT,\"out\":\"$n.png\",\"stats\":1,\"measure\":1}]" > .tmp/final/$n.log 2>&1 ) 9>.tmp/gpu.lock
  echo "== $n"; cut -c1-1500 .tmp/final/$n.log
done
node tools/metrics.mjs && python3 tools/pixcheck.py shots/[1-8]_*.png | tee shots/pixcheck.txt
