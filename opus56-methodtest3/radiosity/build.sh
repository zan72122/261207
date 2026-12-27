#!/bin/bash
# 全部を最初から作る：./build.sh          下書き：QUICK=1 ./build.sh
# 必要な物：g++（C++17, AVX2 以上）、python3（numpy scipy numba scikit-image pillow）、Embree 4（交差判定だけに使用）
#   Ubuntu: apt-get install -y g++ libembree-dev libtbb-dev && pip install numpy scipy numba scikit-image pillow
set -e; cd "$(dirname "$0")"; mkdir -p build/cache dist; t0=$SECONDS; say() { echo "[$((SECONDS-t0))s] $*"; }
if [ -n "$QUICK" ]; then R="rays=144 final=64 fvert=64 sunspp=16"; Z=1; else R="rays=${RAYS:-576} final=${FINAL:-400} fvert=${FVERT:-256} sunspp=64"; Z=9; fi; export Z
say "核を組む"; bash core/build.sh
say "人体の寸法を取り出す"; bash get_body.sh
if [ -z "$KEEP" ]; then
say "体と顔"; python3 forge/body.py
say "布を落とす"; python3 forge/dress.py drape
say "髪"; python3 forge/hair.py; fi
say "場面"; python3 forge/scene.py main
say "ラジオシティを解いて焼く"; mkdir -p build/main/bake; ./core/rad build/main build/main/bake stage=bake $R | tee build/main/bake/log.txt
say "1つの HTML に詰める"; python3 forge/pack.py main dist/index.html
say "できあがり：dist/index.html"
