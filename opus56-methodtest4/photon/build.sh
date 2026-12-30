#!/usr/bin/env bash
# 端から端まで作り直す：./build.sh [all|geo|draft|final|exp|dist]
#   draft … 半分の大きさで一周（4コアで約1時間） / final … 納品の大きさ（4コアで約7時間） / dist … 手元の結果だけで dist/ を組む
set -euo pipefail
cd "$(dirname "$0")"; what=${1:-all}
deps(){ [ -f work/embree/lib/libembree4.so.4 ] || bash deps.sh; bash make.sh; mkdir -p work/geo work/cache; }
geo(){ cd geo; for s in water glass arch person cloth hair adorn plants scene test_scene; do echo "== $s"; python3 $s.py; done
  python3 hair.py loose; cd ..; } # 後れ毛は単独で作り直す（納品画と同じ乱数の順になる。続けて作ると毛の本数が変わる）
case $what in
  geo) deps; geo;;
  draft) deps; [ -f work/geo/scene.txt ] || geo; ./shoot.sh .5 16 3 work/half; python3 tools/dist.py work/half;;
  final) deps; [ -f work/geo/scene.txt ] || geo; ./final.sh; python3 tools/dist.py work/out;;
  exp) deps; [ -f work/geo/scene.txt ] || geo; python3 tools/experiments.py; python3 tools/sections.py;;
  dist) python3 tools/dist.py "${2:-work/out}";;
  all) deps; geo; ./final.sh; python3 tools/experiments.py; python3 tools/sections.py; python3 tools/dist.py work/out;;
  *) echo "使い方: ./build.sh [all|geo|draft|final|exp|dist]"; exit 1;;
esac
