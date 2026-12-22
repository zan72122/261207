#!/usr/bin/env bash
# Final frames (CPU only; roughly 5-15 min each on 4 cores). Usage: scripts/render_finals.sh [shot ...]
set -euo pipefail
cd "$(dirname "$0")/.."
B=./build/aurora_sleigh; mkdir -p wip shots cache
[ -d build ] || cmake -B build -DCMAKE_BUILD_TYPE=Release >/dev/null
cmake --build build -j4 >/dev/null  # finals always use the current sources ...
K=cache/final_$(cat src/* | sha256sum | cut -c1-12); mkdir -p "$K"  # ... and geometry built from exactly these sources
run(){ # name shot scale spp
  $B --cache "$K" --shot "$2" --detail 1 --scale "$3" --spp "$4" --out "wip/final_$1" > "wip/final_$1.log" && cp "wip/final_$1.png" "shots/$1.png" && echo "$1 done"; }
want(){ [ $# -eq 1 ] && return 0; local n=$1; shift; for a in "$@"; do [ "$a" = "$n" ] && return 0; done; return 1; }
want full     "$@" && run 01_full      full     1.3334 64
want princess "$@" && run 02_princess  princess 1      72
want portrait "$@" && run 03_portrait  portrait 1      80
want sleigh   "$@" && run 04_sleigh    sleigh   1.2    56
want fox      "$@" && run 05_foxes     fox      1.2    56
want lantern  "$@" && run 06_lantern   lantern  1.1    96
want ice      "$@" && run 07_ice       ice      1      96
want eyes     "$@" && run 08_eyes      eyes     1      64
true
