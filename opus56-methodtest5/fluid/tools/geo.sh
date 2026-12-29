#!/bin/bash
# geo.sh workdir settled.ck spp : meshes -> baked ambient light -> ${OUT:-dist}/data/world.*
set -e; cd "$(dirname "$0")/.."; W=$1; CK=$2; SPP=${3:-64}; B=${BIN:-work/bin}
python model/build_world.py $W $CK > $W/geo.log; python tools/bake.py $W/geo $B/bake $SPP 2; node tools/packgeo.mjs $W/geo ${OUT:-dist}/data
