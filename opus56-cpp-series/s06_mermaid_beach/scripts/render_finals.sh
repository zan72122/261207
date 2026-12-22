#!/usr/bin/env bash
# Final frames (CPU only). Usage: scripts/render_finals.sh [shot ...]   e.g.  scripts/render_finals.sh full portrait
set -euo pipefail
cd "$(dirname "$0")/.."
B=./build/mermaid; mkdir -p wip shots cache
cmake --build build -j >/dev/null  # finals always use the current sources ...
K=cache/final_$(cat src/* | sha256sum | cut -c1-12)  # ... and geometry built from exactly these sources, never a stale look-dev cache
run(){ # name shot scale spp   (DRAFT=1: a third of the samples, kept in wip/ only)
  if [ -n "${DRAFT:-}" ]; then $B --cache "$K" --shot "$2" --detail 1 --scale "$3" --spp $(($4/3)) --out "wip/draft_$1"; return; fi
  $B --cache "$K" --shot "$2" --detail 1 --scale "$3" --spp "$4" --out "wip/final_$1" && cp "wip/final_$1.png" "shots/$1.png"; }
want(){ [ $# -eq 1 ] && return 0; local n=$1; shift; for a in "$@"; do [ "$a" = "$n" ] && return 0; done; return 1; }
want full     "$@" && run 01_full      full     1.3334 72
want princess "$@" && run 02_princess  princess 1.2    80
want portrait "$@" && run 03_portrait  portrait 1      96
want scales   "$@" && run 04_scales    scales   1.2    72
want foam     "$@" && run 05_foam      foam     1.2    80
want fluke    "$@" && run 06_fluke     fluke    1.2    64
true
