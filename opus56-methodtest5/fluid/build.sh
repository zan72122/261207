#!/bin/bash
# build.sh          : rebuild dist/ from a clean clone (geometry, cloth, baked light, textures, viewer). The solver result
#                     (dist/data/water.*, drops.*, threads.*, veil.*, tracks.*) and the settled particle state (cache/settled.ck.xz) are kept from the repository.
# build.sh --sim    : additionally recompute the water itself: coarse run to steady state, refinement, fine run, surfaces (hours)
# build.sh --quick  : like --sim with a very coarse particle size, only to prove that the whole chain works (minutes)
# needs: bash, g++ (AVX2 or AVX-512 host), python >=3.11 with venv, node >= 20, network for pip/npm. Results go to dist/ (or $OUT)
set -euo pipefail; cd "$(dirname "$0")"; MODE=${1:-}; export W=${WORK:-$PWD/work}; export BIN=$W/bin; OUT=${OUT:-dist}; T0=$SECONDS
say(){ echo "[$((SECONDS-T0))s] $*"; }; mkdir -p "$W" "$BIN" "$OUT/data"
say "1/6 tools"; [ -d node_modules/three ] || npm ci --no-audit --no-fund --loglevel=error
if [ -z "${PYENV:-}" ]; then [ -x "$W/venv/bin/python" ] || { python3 -m venv "$W/venv"; "$W/venv/bin/pip" install -q -r requirements.txt; }; . "$W/venv/bin/activate"; else . "$PYENV/bin/activate"; fi
for s in sph sdfgen surf bake; do [ "$BIN/$s" -nt sim/$s.cpp ] || g++ -O3 -march=native -ffast-math -fopenmp sim/$s.cpp -o "$BIN/$s"; done
export PYTHONPATH=$PWD/model
say "2/6 princess: pose, legs for the collision field, cloth"; python model/legs.py "$W" > "$W/legs.log"; python model/world.py "$W" > "$W/world.log"; python model/princess_pack.py "$W" > "$W/princess.log" 2>&1
if [ "$MODE" = --sim ] || [ "$MODE" = --quick ]; then . sim/preset.sh; [ "$MODE" = --quick ] && . sim/preset_quick.sh
  say "3/6 water, coarse run to steady state d=$DC"; tools/runsim.sh "$W" "$W/coarse" $DC $HC tend=$TC rec=999,999 $AIR > "$W/coarse.log" 2>&1; cp "$W/coarse/ck.bin" "$W/settled.ck"
  say "    fine run d=$DF"; tools/runsim.sh "$W" "$W/fine" $DF $HF refine=$W/settled.ck,$DC tend=$TF rec=$R0,$TF fps=$FPS $FINE $AIR > "$W/fine.log" 2>&1
  say "    surfaces, drops, tracks"; OUT=$OUT tools/water.sh "$W" "$W/fine" "$W/sdf_$HF.sdf" $DF $G $N $M $FPS $ERR $RATIO $DROPS
else say "3/6 water: kept from the repository"; xz -dkc cache/settled.ck.xz > "$W/settled.ck"; [ "$OUT" = dist ] || cp dist/data/{water,drops,threads,tracks,veil}.* "$OUT/data/"; fi
say "4/6 textures"; python model/textures.py "$OUT/data/detail.webp" > /dev/null
say "5/6 geometry, plants, path-traced ambient light"; OUT=$OUT tools/geo.sh "$W" "$W/settled.ck" ${SPP:-96}
say "6/6 viewer"; OUT=$OUT tools/dev.sh; du -sh "$OUT"; say done
