#!/bin/sh
# run_all.sh B1_COPY TOOLS WORK_DIR NODE_MODULES — the whole way from the rules in world/ to dist/ (about 4 minutes on 4 cores). NOENV=1 leaves out the six pictures for reflections
#   B1_COPY: the patched B1 source, built (see README.md); TOOLS: folder with the tools bake and pack
set -e; W=$(cd "$(dirname "$0")/.." && pwd); B=$1; T=$2; D=$3; N=$4; mkdir -p $D $B/out; rm -f $D/done
for f in $W/convert/keep/*.gz; do n=$(basename $f .gz); [ -f $D/$n ] || gzip -dc $f > $D/$n; done; for f in kit.glb princess.glb emb.webp caustic.webp; do [ -f $D/$f ] || cp $W/dist/$f $D/$f; done
cd $W; python3 convert/floor.py $D > $D/floor.log
(cd $B && RAYS=${RAYS:-30e6} K=${K:-.0005} W2_DUSK=1 W2_ROOT=$W/world W2_LITE=$D build/palace --noprincess) > $D/lite.log 2>&1
$T/bake $D ${RAYS_PER_CORNER:-128} 3 > $D/bake.log 2>&1; $T/pack $D $D/world.glb > $D/pack.log 2>&1
P="0,1.7,-.6"; [ -n "$NOENV" ] || (cd $B && W2_DUSK=1 W2_ROOT=$W/world W2_LAYOUT=$D W2_NOCLAM=1 build/palace --noprincess --cam "$P,0,1.7,-1.6,90" --cam "$P,0,1.7,.4,90" --cam "$P,1,1.7,-.6,90" --cam "$P,-1,1.7,-.6,90" --cam "$P,.00001,2.7,-.6,90" --cam "$P,.00001,.7,-.6,90" --res 384,384 --spp 24 --time 9 --out out/dusk) > $D/env.log 2>&1
python3 -I convert/images.py $D $B/out/dusk > $D/img.log; python3 tools/tri.py $D > $D/tri.log; sh build.sh $D $N | tee $D/build.log; echo done > $D/done
