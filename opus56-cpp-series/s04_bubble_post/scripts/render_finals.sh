#!/usr/bin/env bash
# Final frames (CPU only, 4 cores). Usage: scripts/render_finals.sh [full princess portrait letter post face]
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p wip shots cache; Q=${Q:-1}; OUT=${OUT:-shots}; mkdir -p "$OUT"  # Q scales the sample counts (Q=.35 for a draft)
cmake --build build -j >/dev/null  # finals always use the current sources ...
K=cache/final_$(cat src/* | sha256sum | cut -c1-12)  # ... and geometry built from exactly these sources, never a stale look-dev cache
mkdir -p "$K"; cp build/bubblepost "$K/bubblepost"; B="$K/bubblepost"  # a private copy, so the sources can be edited while this runs
run(){ # file shot scale spp
  $B --cache "$K" --shot "$2" --parts all --detail 1 --scale "$3" --spp "$(python3 -c "print(max(4,round($4*$Q)))")" --out "wip/final_$1" && cp "wip/final_$1.png" "$OUT/$1.png"; }
want(){ [ $# -eq 1 ] && return 0; local n=$1; shift; for a in "$@"; do [ "$a" = "$n" ] && return 0; done; return 1; }
want full     "$@" && run 01_full      full     1.3334 64
want princess "$@" && run 02_princess  princess 1      64
want portrait "$@" && run 03_portrait  portrait 1      96
want letter   "$@" && run 04_letter    letter   1      72
want post     "$@" && run 05_postwoman post     1      48
want face     "$@" && run 06_face      face     1      72
true
