#!/bin/bash
# 本描画：全画角を 16 粒ずつ順繰りに積み上げる。 ./render_all.sh <主要画角の巡回数> <その他の巡回数>
# 途中で止めても続きから再開できる（目標の粒数に達した画角は飛ばす。場面を変えたときは out/acc_* を消してから）
cd "$(dirname "$0")"; mkdir -p out shots
MAIN=("bust 1600 1800" "wide 2400 1500" "face 1500 1600"); SUB=("touch 1600 1460" "bloom 1800 1290" "lhand 1100 1350" "eye 1500 1080" "stitch 1300 1120" "dress 1400 1575" "emb 1200 1200")
one() { local n=0 f="out/acc_$1.json"; [ -f "$f" ] && n=$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['n'])" "$f"); [ "$n" -ge $((r * 16)) ] || python3 forge/final.py add "$@" 16 1; }
for r in $(seq 1 ${1:-3}); do
  for v in "${MAIN[@]}"; do one $v || exit 1; done
  [ $r -le ${2:-2} ] && for v in "${SUB[@]}"; do one $v || exit 1; done
done
echo ALLDONE
