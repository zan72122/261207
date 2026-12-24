#!/bin/bash
# wip/R2_west/tools/cross.sh SECTOR [out.txt] : counts the pairs of furniture (and furniture against rocks and plants) that pass more than 2 cm through each other.
#   CROSS_MM=20 depth in millimetres; CROSS_EXTRA='regex=kind;...' names more shapes (PREFAB/asset|args) as furniture; waits for build/render.lock; rebuild with build.sh after an engine change
cd "$(dirname "$0")/../../.."; S=$1; OUT=${2:-wip/R2_west/tools/cross_$S.txt}; P=(); [ -f build/plug_$S.so ] && P=(--plug build/plug_$S.so)
[ $S = R2_west ] && export CROSS_EXTRA="${CROSS_EXTRA:-box\|d=0\.4\|h=11\.95=rail;box\|d=0\.42\|h=11\.95=rail;HShop.*/nautilus=sign;StallSmall/w2_beam=table/chair}"
R=(flock -w 1500 build/render.lock); [ -n "$NOLOCK" ] && R=()
CROSS=$OUT "${R[@]}" timeout ${T:-280} wip/R2_west/tools/cross --only $S "${P[@]}" --check > ${OUT%.txt}.log 2>&1; r=$?; sed -n '/^cross:/,$p' ${OUT%.txt}.log; [ $r = 0 ] || { echo "exit $r"; tail -3 ${OUT%.txt}.log; }
