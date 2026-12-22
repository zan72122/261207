#!/usr/bin/env bash
# Render the finished stills into shots/. Usage: scripts/render_finals.sh [seconds per shot] [shot ...]
# Geometry is cached per source revision, so a stale mesh can never reach a final.
set -euo pipefail
cd "$(dirname "$0")/.."
T=${1:-600}; shift || true
SHOTS=("$@"); [ ${#SHOTS[@]} -eq 0 ] && SHOTS=(full princess portrait crown palm sweets cake)
declare -A NAME=([full]=01_full [princess]=02_princess [portrait]=03_portrait [crown]=04_melting_crown [palm]=05_syrup_in_palm [sweets]=06_gummy_guard [cake]=07_chocolate_dais)
declare -A PHR=([full]=.014 [princess]=.006 [portrait]=.003 [crown]=.003 [palm]=.0025 [sweets]=.008 [cake]=.010)
cmake -S . -B build -DCMAKE_BUILD_TYPE=Release >/dev/null && cmake --build build -j"$(nproc)" >/dev/null
KEY=$(cat src/* data/face.txt | sha1sum | cut -c1-10); C=cache/final_$KEY; mkdir -p "$C" shots wip/final
find cache -maxdepth 1 -name 'final_*' ! -name "final_$KEY" -exec rm -rf {} +
for s in "${SHOTS[@]}"; do
  ./build/candy --shot "$s" --detail 1 --spp 1024 --time "$T" --photons 1.2e7 --photonr "${PHR[$s]}" --cache "$C" --out "wip/final/$s" > "wip/final/$s.log" 2>&1
  cp "wip/final/$s.png" "shots/${NAME[$s]}.png"; echo "$s: $(tail -1 "wip/final/$s.log")"
done
