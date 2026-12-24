#!/bin/sh
# 区画の下見：tools/preview.sh <区画id[,id]> '<撮影JSON>' → .tmp/<区画id>/ に PNG。軽い設定（草花30%・花びら少・空は低解像）
# 描画は CPU 4コアを全部使うので、鍵で1本ずつ順番に走らせる（待ち時間を含めない制限時間 LIMIT 秒）
cd "$(dirname "$0")/.."; Z="$1"; D="$PWD/.tmp/$(echo "$Z" | tr ',' '_')"; mkdir -p "$D"
ZONES="$Z" node tools/bundle.mjs "$D/index.html" >/dev/null || exit 1
exec 9>.tmp/gpu.lock; flock -w 540 9 || { echo "描画の順番待ちが長すぎます。少し後で再試行"; exit 2; }
L=${LIMIT:-80}; LIMIT=$L timeout $((L + 10)) node tools/shot.cjs "$D" "{\"html\":\"$D/index.html\",\"w\":${W:-960},\"h\":${H:-540},\"dens\":${DENS:-0.3},\"petals\":${PET:-3000},\"princess\":${PR:-0},\"sky\":${SKY:-0}}" "$2"
