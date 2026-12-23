#!/bin/bash
# 全室を同じ検査にかけ直す（部屋ごとに並列4つ）:  bash tools/audit-all.sh 出力先 [部屋番号 …]
cd "$(dirname "$0")/.." || exit 1; O=$1; shift; mkdir -p "$O"; IDS=${*:-01 02 03 04 05 06 07 08 09 10 11 12 13 14 15 16}
one() { id=$1; O=$2; f=$(ls rooms/room-$id-*.js); { timeout 290 node tools/styles.mjs $id; timeout 290 node tools/check-room.mjs $f | tail -4; timeout 300 node tools/longplay.mjs $id; timeout 280 node tools/noise.mjs $id .5 60 | cut -c1-120; timeout 280 node tools/memo.mjs $id; timeout 280 node tools/wide.mjs $id; timeout 290 node tools/follow.mjs $id 8 9; LIM=560 timeout 1200 node tools/drawplay.mjs $id 6 11; } > "$O/$id.txt" 2>&1; echo "$id 済"; }
export -f one; echo $IDS | tr ' ' '\n' | xargs -P3 -I{} bash -c "one {} '$O'"
