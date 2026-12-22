#!/bin/bash
# 本描画：全画角を spp ずつ順繰りに積み上げる。 ./render_all.sh <spp> <回数>。途中で止めても続きから再開できる
cd "$(dirname "$0")"
for r in $(seq 1 ${2:-1}); do
  for v in "bust 1600 1800" "wide 2400 1500" "face 1500 1600" "touch 1600 1460" "bloom 1800 1290" "emb 1400 1400" "dress 1400 1575"; do python3 forge/final.py add $v ${1:-16} 1 || exit 1; done
done
