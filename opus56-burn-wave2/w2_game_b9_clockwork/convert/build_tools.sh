#!/bin/sh
# usage: build_tools.sh TREE OUTDIR — pack と geomstat を組む
set -e; H=$(cd "$(dirname "$0")" && pwd); T=$1; O=$2; mkdir -p "$O"
TP="$H/third_party"; M="$TP/simplifier.cpp $TP/allocator.cpp $TP/vertexcodec.cpp $TP/indexcodec.cpp $TP/indexgenerator.cpp $TP/vcacheoptimizer.cpp $TP/vfetchoptimizer.cpp"
g++ -O2 -std=c++20 -march=native -I"$T/src" -I"$TP" -I"$H" -o "$O/pack" "$H/pack.cpp" $M
g++ -O2 -std=c++20 -march=native -I"$T/src" -I"$H" -o "$O/geomstat" "$H/geomstat.cpp"
