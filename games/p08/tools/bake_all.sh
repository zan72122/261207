#!/bin/bash
# tools/bake_all.sh <workdir> [--fast] : world.pkl -> light bake -> assets/world.bin(.gz), lmA.jpg, lmB.jpg, bake.json
set -e
W=$1; shift; H=$(cd "$(dirname "$0")" && pwd); PY=$W/venv/bin/python; B=$W/dev/bake; mkdir -p $B
T=${THREADS:-3}
g++ -O3 -march=native -ffast-math -std=c++17 -pthread -o $B/bake $H/bake.cpp
nice -n 10 $PY $H/pack_world.py prep $W
nice -n 10 $B/bake $B --threads $T "$@" --preview
nice -n 10 $PY $H/pack_world.py pack $W ${OUT:+--out $OUT}
nice -n 10 $PY $H/pack_world.py view $W
