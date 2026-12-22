#!/usr/bin/env bash
# Final frames (CPU only, 4 cores: roughly 15-35 min each). Usage: scripts/render_finals.sh [shot ...]
# Geometry is rebuilt from exactly the current sources: the cache folder is named after their hash.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p wip shots cache
[ -f build/CMakeCache.txt ] || cmake -S . -B build -DCMAKE_BUILD_TYPE=Release >/dev/null
cmake --build build -j4 >/dev/null
K=cache/final_$(cat src/* data/face.txt | sha256sum | cut -c1-12); mkdir -p "$K"
run(){ # file shot scale spp
  ./build/rainbowfalls --cache "$K" --shot "$2" --detail 1 --scale "$3" --spp "$4" --adaptive .05 --photons 24000000 --photonr .007 --out "wip/final_$1" > "wip/final_$1.log" 2>&1
  cp "wip/final_$1.png" "shots/$1.png"; tail -1 "wip/final_$1.log"; }
want(){ local n=$1; shift; [ $# -eq 0 ] && return 0; for a in "$@"; do [ "$a" = "$n" ] && return 0; done; return 1; }
if want full     "$@"; then run 01_full     full     1.3334 48;  fi  # 2560x1440
if want princess "$@"; then run 02_princess princess 1.2    56; fi  # 1440x1800
if want portrait "$@"; then run 03_portrait portrait 1.2    56; fi  # 1440x1800
if want hands    "$@"; then run 04_hands    hands    1      56; fi  # 1800x1200
if want falls    "$@"; then run 05_falls    falls    1      32;  fi
if want pool     "$@"; then run 06_pool     pool     1      48;  fi
if want leap     "$@"; then run 07_leap     leap     1      48; fi
if want eyes     "$@"; then run 08_eyes     eyes     1      48; fi
python3 scripts/audit_colors.py
