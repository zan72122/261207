#!/usr/bin/env bash
# 本番8画角。1画角ずつ別の起動にして、途中で止まっても出来た分は残る。 bash render/final.sh [spp=96] [画角...]
cd "$(dirname "$0")/.."; source env.sh; S=${1:-96}; shift; mkdir -p shots
for n in ${@:-full nohero princess face mid far aerial material}; do
  timeout 7200 $W2_VENV/bin/python -m render.shoot $n scale=1 spp=$S q=1.4 haze=1 dof=1 threads=4 out=cache/final 2>&1 | grep -E "準備|Error|材質なし" && cp cache/final/$n.png shots/$n.png
done
