#!/bin/bash
# geo.sh spp : still life + princess + animals -> baked light -> dist/data/world.* , amb.bin , level.*
set -e; cd "$(dirname "$0")/.."; SPP=${1:-48}; mkdir -p work/bin dist/data; F=../fluid
[ work/bin/bake -nt $F/sim/bake.cpp ] || g++ -O3 -march=native -ffast-math -fopenmp -std=c++17 $F/sim/bake.cpp -o work/bin/bake
python tools/pack_level.py work dist/data; python model/build_game.py work > work/geo.log; [ -f model/actors.py ] && python model/actors.py work >> work/geo.log
python tools/bake.py work/geo work/bin/bake $SPP 2 dist/data; node tools/packgeo.mjs work/geo dist/data
