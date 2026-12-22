#!/usr/bin/env bash
# Final frames (CPU only; roughly 15-40 min each on 4 cores). Usage: scripts/render_finals.sh [name ...]   names: full princess face hems star petal ice
set -euo pipefail
cd "$(dirname "$0")/.."
B=./build/fitting; mkdir -p wip shots
cmake --build build -j >/dev/null  # finals always use the current sources
run(){ # output shot spp
  echo "== $1"; $B --shot "$2" --detail 1 --scale 1 --spp "$3" --out "wip/final_$1" | tail -1 && cp "wip/final_$1.png" "shots/$1.png"; }
want(){ [ $# -eq 1 ] && return 0; local n=$1; shift; for a in "$@"; do [ "$a" = "$n" ] && return 0; done; return 1; }
want full     "$@" && run 01_full     full     ${SPP:-160}
want princess "$@" && run 02_princess princess ${SPP:-160}
want face     "$@" && run 03_face     face     ${SPP:-144}
want hems     "$@" && run 04_hems     hems     ${SPP:-128}
want star     "$@" && run 05_stardust star     ${SPP:-112}
want petal    "$@" && run 06_petals   petal    ${SPP:-112}
want ice      "$@" && run 07_ice      ice      ${SPP:-112}
python3 scripts/audit_colors.py
