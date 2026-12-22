#!/usr/bin/env bash
# Final frames (CPU only; about 20-60 min each on 4 cores). Usage: scripts/render_finals.sh [name ...]   e.g. scripts/render_finals.sh full portrait
set -euo pipefail
cd "$(dirname "$0")/.."
B=./build/snowball; mkdir -p wip shots cache
cmake --build build -j >/dev/null
SPP="${SPP:-1}" # quality multiplier
run(){ # file shot scale spp
  $B --shot "$2" --detail 1 --scale "$3" --spp "$(python3 -c "print(max(4,int($4*$SPP)))")" --adaptive "${ADAPT:-0.012}" --photons 30000000 --photonr .008 --out "wip/final_$1" && cp "wip/final_$1.png" "shots/$1.png"; }
want(){ [ $# -eq 1 ] && return 0; local n=$1; shift; for a in "$@"; do [ "$a" = "$n" ] && return 0; done; return 1; }
want portrait "$@" && run 03_portrait  portrait 1      144
want princess "$@" && run 02_princess  princess 1.3    96
want full     "$@" && run 01_full      full     1.3334 96
want crystal  "$@" && run 04_crystal   crystal  1.2    128
want floor    "$@" && run 05_floor     floor    1.2    96
want eyes     "$@" && run 06_eyes      eyes     1      96
want poster   "$@" && run 07_poster    poster   1      96
true
