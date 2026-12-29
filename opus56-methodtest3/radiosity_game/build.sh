#!/usr/bin/env bash
# 白い中庭と色とりどりの絹：生成 → 光の分解を焼く → dist/（index.html・game.js・data/*.bin。外部の読み込み無し）
#   必要なもの：python3（numpy, scipy, Pillow）、node 18 以上、g++ と Embree 4（libembree-dev, libtbb-dev）
#   Embree が無い時は、焼き上がりの assets/world.bin をそのまま使って梱包だけ行う
#   姫の骨つきメッシュ assets/princess.bin は生成済みを同梱。作り直すとき： ANNY=<anny の data フォルダー> tools/her.sh
#   ./build.sh          変わった所だけ作り直す（4 コアで約 2 分）
#   ./build.sh clean    最初から
set -euo pipefail
cd "$(dirname "$0")"; [ "${1:-}" = clean ] && rm -rf build core/rad
mkdir -p build/s
newer(){ local o="$1"; shift; [ ! -e "$o" ] && return 0; for i in "$@"; do [ "$i" -nt "$o" ] && return 0; done; return 1; }
if newer core/rad core/rad.cpp core/slots.h; then echo "・焼く道具を組む"; bash core/build.sh 2>build/cc.log || { echo "  焼く道具を組めない（理由は build/cc.log）。同梱の assets/world.bin を使う"; rm -f core/rad; }; fi
if [ -x core/rad ]; then
  if newer build/main/scene.bin forge/*.py; then echo "・中庭を生成"; DENS=25 python3 -W ignore forge/scene.py main > build/scene.log 2>&1; fi
  if newer build/world.bin build/main/scene.bin core/rad forge/pack.py; then echo "・八つの開口ごとに光を焼く"; ./core/rad build/main build/main/bake stage=slots in=build/main rays=${RAYS:-384} final=${FINAL:-400} fvert=${FINAL:-400} fpoint=512 sunspp=64 > build/bake.log 2>&1; echo "・梱包"; python3 -W ignore forge/pack.py main build/world.bin | tail -1; fi
  cmp -s build/world.bin assets/world.bin || cp build/world.bin assets/world.bin; cp build/main/sem.json assets/courtyard.json
fi
if newer assets/vine.bin forge/vine.py; then echo "・象嵌の下絵を描く"; python3 -W ignore forge/vine.py assets/vine.bin; fi
echo "・意味マップ"; node tools/semantics.mjs
echo "・まとめる"; mkdir -p dist; node tools/page.mjs dist/index.html
echo "できあがり：dist/（フォルダーごと http で配る。例： python3 -m http.server -d dist）"
