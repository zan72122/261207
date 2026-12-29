#!/bin/bash
# 光の分解を焼き直して梱包する：tools/bake.sh [rays] [final]
set -e;cd "$(dirname "$0")/.."
DENS=25 python3 -W ignore forge/scene.py main > build/scene.log 2>&1
./core/rad build/main build/main/bake stage=slots in=build/main rays=${1:-192} final=${2:-144} fvert=${2:-144} fpoint=256 sunspp=48 > build/bake.log 2>&1
python3 forge/pack.py main build/world.bin | tail -1
