#!/bin/sh
# build_tools.sh B1_COPY MESHOPT OUT [names] — the stand-alone tools: light bake, packer, princess, maps (compiled side by side)
D=$(cd "$(dirname "$0")" && pwd); B=$1; M=$2; O=$3; shift 3; mkdir -p "$O"
one() { x=""; [ $1 = princess ] || [ $1 = kitpack ] && x="$B/src/core/geom.cpp"; [ $1 = maps ] && x="$B/src/amplify/caustics.cpp $B/src/core/geom.cpp"
  g++ -std=c++20 -O2 -march=native -ffast-math -fno-finite-math-only -I$B/src/core -I$B/src -I$D -I$M/src $D/$1.cpp $x -o $O/$1 -lembree4 -ltbb $M/build/libmeshoptimizer.a && echo "built $1"; }
for t in ${@:-bake pack princess kitpack maps}; do one $t & done; wait
