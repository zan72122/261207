#!/bin/bash
# final stills: scripts/render_finals.sh [spp-multiplier] [output dir] [shot ...]
cd "$(dirname "$0")/.."; M=${1:-1}; D=${2:-shots}; shift 2; W="${*:-full bust face hands foot floor furn}"; mkdir -p "$D"
r(){ # name shot scale spp photons radius
  [[ " $W " == *" $2 "* ]] || return; local n=$(awk "BEGIN{print int($4*$M+.5)}") p=$(awk "BEGIN{print int($5*(($M<1)?$M:1))}")
  ./build/glassshoes --shot $2 --parts all --detail 1 --scale $3 --spp $n --photons $p --photonr $6 --out "$D/$1" 2>&1 | grep -E "done|photon"; }
r 01_full        full  1    128 160000000 .0022
r 02_princess    bust  1.25 128  40000000 .0022
r 03_face        face  1.3  160         0 .002
r 04_shoe_held   hands 1.5  160  40000000 .0016
r 05_shoe_worn   foot  1.3  128 160000000 .0009
r 06_shoes_floor floor 1.1  128 160000000 .0012
r 07_furnace     furn  1.4   96  20000000 .002
