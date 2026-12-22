#!/usr/bin/env bash
# Final stills (CPU only). Usage: scripts/render_finals.sh [quality 0..1] [output dir] [shot ...]
#   scripts/render_finals.sh                    all seven frames at full quality into shots/
#   scripts/render_finals.sh .25 wip/first      quick pass
#   scripts/render_finals.sh 1 shots face hands selected frames
cd "$(dirname "$0")/.." || exit 1
M=${1:-1}; D=${2:-shots}; shift; shift; W="${*:-full bust face hands foot floor furn}"; mkdir -p "$D" wip cache
K=cache/final_$(cat src/* | sha256sum | cut -c1-12); mkdir -p "$K"  # geometry built from exactly these sources, never a stale look-dev cache
r(){ # name shot scale spp photons radius
  [[ " $W " == *" $2 "* ]] || return 0
  local n p; n=$(awk "BEGIN{print int($4*$M+.5)}"); p=$(awk "BEGIN{print int($5*$M)}")
  ./build/glassshoes --cache "$K" --shot "$2" --parts all --detail 1 --scale "$3" --spp "$n" --photons "$p" --photonr "$6" --out "wip/final_$1" 2>&1 | grep -E "done|stored" && cp "wip/final_$1.png" "$D/$1.png"; }
r 01_full        full  1.3334 96 160000000 .0020
r 02_princess    bust  1.25    96  80000000 .0024
r 03_face        face  1.3    128  60000000 .0024
r 04_shoe_held   hands 1.5     96  80000000 .0018
r 05_shoe_worn   foot  1.3     96 160000000 .0009
r 06_shoes_floor floor 1.1     96 160000000 .0010
r 07_furnace     furn  1.4     64  20000000 .0020
