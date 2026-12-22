#!/usr/bin/env bash
# Final frames (CPU only; roughly 5-15 min each on 4 cores). Usage: scripts/render_finals.sh [shot ...]
set -euo pipefail
cd "$(dirname "$0")/.."
B=./build/aurora_sleigh; mkdir -p wip shots cache
[ -d build ] || cmake -B build -DCMAKE_BUILD_TYPE=Release >/dev/null
cmake --build build -j4 >/dev/null  # finals always use the current sources ...
K=cache/final_$(cat src/* | sha256sum | cut -c1-12); mkdir -p "$K"  # ... and geometry built from exactly these sources
run(){ # name shot scale spp [extra options]
  $B --cache "$K" --shot "$2" --detail 1 --scale "$3" --spp "$4" --out "wip/final_$1" "${@:5}" > "wip/final_$1.log" && cp "wip/final_$1.png" "shots/$1.png" && echo "$1 done"; }
want(){ [ $# -eq 1 ] && return 0; local n=$1; shift; for a in "$@"; do [ "$a" = "$n" ] && return 0; done; return 1; }
want full     "$@" && run 01_full      full     1.3334 40
want princess "$@" && run 02_princess  princess 1 36
want portrait "$@" && run 03_portrait  portrait 1 40
want sleigh   "$@" && run 04_sleigh    sleigh   1.2 30
want fox      "$@" && run 05_foxes     fox      1.2 30
want lantern  "$@" && run 06_lantern   lantern  1.1 56
want ice      "$@" && run 07_ice       ice      1 48
want eyes     "$@" && run 08_eyes      eyes     1.43 40 --crop .15 .17 .85 .84
true
