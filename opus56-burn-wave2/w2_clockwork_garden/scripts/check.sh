#!/usr/bin/env bash
# Mechanism + semantics check without rendering: scripts/check.sh ZONES   (e.g. 3 or 1,2,3) -> clearance report, clashes, number of semantic entries
set -uo pipefail
cd "$(dirname "$0")/.."; z=${1:-auto}; mkdir -p wip
timeout 90 ./build/garden --no-hero --no-render --threads 2 --zones "$z" --verify "wip/gears_$z.csv" --sem "wip/sem_$z.json" 2>&1 | grep -v "^spp"
