#!/usr/bin/env bash
# Final frames (CPU only). Usage: scripts/render_finals.sh [shot ...]
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p wip shots cache
cmake -S . -B build -G Ninja >/dev/null && cmake --build build >/dev/null  # finals always use the current sources ...
H=$(cat src/* | sha256sum | cut -c1-12); K=cache/final_$H                  # ... and geometry built from exactly these sources
B=wip/gemhouse_$H; cp build/gemhouse "$B"                                  # a private copy: look-dev may go on while finals render
run(){ # name shot scale spp
  "$B" --cache "$K" --shot "$2" --detail 1 --scale "$3" --spp "$4" --photons 30000000 --photonr "${5:-.005}" --hairkeep "${6:-.30}" --out "wip/final_$1" && cp "wip/final_$1.png" "shots/$1.png"; }
want(){ [ $# -eq 1 ] && return 0; local n=$1; shift; for a in "$@"; do [ "$a" = "$n" ] && return 0; done; return 1; }
want full     "$@" && run 01_full      full     1.3334 40 .005 .14
want princess "$@" && run 02_princess  princess 1.2    44 .005 .18
want portrait "$@" && run 03_portrait  portrait 1      56
want basket   "$@" && run 04_basket    basket   1.2    40 .003
want drift    "$@" && run 05_drift     drift    1.2    40 .003
want cloche   "$@" && run 06_cloche    cloche   1.2    40 .003
want eyes     "$@" && run 07_eyes      eyes     1      40
true
