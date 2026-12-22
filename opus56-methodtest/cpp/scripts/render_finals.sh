#!/usr/bin/env bash
# Final frames (CPU only; about 30-60 min each on 4 cores). Usage: scripts/render_finals.sh [shot ...]
set -euo pipefail
cd "$(dirname "$0")/.."
B=./build/icepalace; mkdir -p wip shots
run(){ # name shot scale spp
  $B --shot "$2" --detail 1 --scale "$3" --spp "$4" --photons 30000000 --photonr .006 --out "wip/final_$1" && cp "wip/final_$1.png" "shots/$1.png"; }
want(){ [ $# -eq 1 ] && return 0; local n=$1; shift; for a in "$@"; do [ "$a" = "$n" ] && return 0; done; return 1; }
want full     "$@" && run 01_full      full     1.3334 72
want princess "$@" && run 02_princess  princess 1.2    80
want portrait "$@" && run 03_portrait  portrait 1      96
want touch    "$@" && run 04_touch     touch    1      64
want melt     "$@" && run 05_melt      melt     1.2    64
want eyes     "$@" && run 06_eyes      eyes     1      80
true
