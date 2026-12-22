#!/usr/bin/env bash
# Final frames (CPU only, 4 cores). Usage: scripts/render_finals.sh [full princess portrait letter post]
set -euo pipefail
cd "$(dirname "$0")/.."
B=./build/bubblepost; mkdir -p wip shots cache
cmake --build build -j >/dev/null  # finals always use the current sources ...
K=cache/final_$(cat src/* | sha256sum | cut -c1-12)  # ... and geometry built from exactly these sources, never a stale look-dev cache
mkdir -p "$K"
run(){ # file shot scale spp
  $B --cache "$K" --shot "$2" --parts all --detail 1 --scale "$3" --spp "$4" --out "wip/final_$1" && cp "wip/final_$1.png" "shots/$1.png"; }
want(){ [ $# -eq 1 ] && return 0; local n=$1; shift; for a in "$@"; do [ "$a" = "$n" ] && return 0; done; return 1; }
want full     "$@" && run 01_full      full     1.3334 64
want princess "$@" && run 02_princess  princess 1      64
want portrait "$@" && run 03_portrait  portrait 1      96
want letter   "$@" && run 04_letter    letter   1      96
want post     "$@" && run 05_postwoman post     1      48
true
