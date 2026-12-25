#!/bin/sh
# build_tools.sh B1_COPY MESHOPT OUT — the two stand-alone tools (light bake, packer)
D=$(cd "$(dirname "$0")" && pwd); for t in bake pack; do [ -f $D/$t.cpp ] && g++ -std=c++20 -O2 -march=native -ffast-math -fno-finite-math-only -I$1/src/core -I$D -I$2/src $D/$t.cpp -o $3/$t -lembree4 -ltbb $2/build/libmeshoptimizer.a || exit 1; done; echo built
