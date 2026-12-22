#!/usr/bin/env bash
# Quick full-detail pass of every shot (same geometry cache as the finals, few samples) for a last inspection.
set -euo pipefail
cd "$(dirname "$0")/.."; cmake --build build -j >/dev/null; K=cache/final_$(cat src/* | sha256sum | cut -c1-12)
for s in "$@"; do ./build/puddle --cache "$K" --shot "$s" --detail 1 --scale .7 --spp 6 --photons 2000000 --photonr .012 --out "wip/look_$s" >/dev/null && echo "look $s"; done
