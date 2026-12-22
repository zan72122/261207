#!/usr/bin/env bash
# Final frames, CPU only. Usage: scripts/render_finals.sh [shot ...]   (no argument: all of them)
set -euo pipefail
cd "$(dirname "$0")/.."
B=./build/crystalcave; mkdir -p wip shots cache
cmake --build build -j >/dev/null  # finals always use the current sources ...
# ... and geometry built from exactly these shape sources, never a stale look-dev cache (light, material and camera files do not change geometry)
K=cache/final_$(cat src/{core,geom,world,human,cloth,bodysdf,dressdata,dragon}.h src/{geom,crystalgeo,cave,dragon,human,princess,dress,ornaments,hair}.cpp data/face_shape.txt | sha256sum | cut -c1-12)
run(){ # name shot scale spp
  $B --cache "$K" --shot "$2" --detail 1 --scale "$3" --spp "$4" --photons "${PH:-20000000}" --photonr .006 --out "wip/final_$1" > "wip/final_$1.log" && cp "wip/final_$1.png" "shots/$1.png"; }
want(){ [ $# -eq 1 ] && return 0; local n=$1; shift; for a in "$@"; do [ "$a" = "$n" ] && return 0; done; return 1; }
want full     "$@" && run 01_full      full     1.2  "${SPP:-48}"
want pair     "$@" && run 02_pair      pair     1.1  "${SPP:-48}"
want face     "$@" && run 03_face      face     1    "${SPP:-64}"
want princess "$@" && run 04_princess  princess 1    "${SPP:-48}"
want candy    "$@" && run 05_candy     candy    1.1  "${SPP:-48}"
want crystal  "$@" && run 06_crystal   crystal  1    "${SPP:-48}"
want dragon   "$@" && run 07_dragon    dragon   1    "${SPP:-48}"
true
