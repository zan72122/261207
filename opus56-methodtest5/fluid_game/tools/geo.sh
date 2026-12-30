#!/bin/bash
# geo.sh spp : still life + princess + animals -> baked light -> $O/data/world.* , amb.bin , level.*
set -e; cd "$(dirname "$0")/.."; SPP=${1:-48}; F=../fluid; O=${OUT:-dist}; mkdir -p work/bin $O/data; O=${OUT:-dist}
[ work/bin/bake -nt $F/sim/bake.cpp ] || g++ -O3 -march=native -ffast-math -fopenmp -std=c++17 $F/sim/bake.cpp -o work/bin/bake
START=1 tools/leveltest.sh > work/start.log  # the water that stands in the spring when the game begins
python tools/pack_level.py work $O/data; python model/build_game.py work > work/geo.log; [ -f model/actors.py ] && python model/actors.py work >> work/geo.log
python tools/bake.py work/geo work/bin/bake $SPP 2 $O/data; node tools/packgeo.mjs work/geo $O/data
