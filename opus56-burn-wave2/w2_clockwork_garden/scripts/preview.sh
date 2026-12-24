#!/usr/bin/env bash
# Queued preview render (max 3 at once, 2 threads each, hard 90 s limit). Usage:
#   scripts/preview.sh OUT_NAME [garden options...]      -> wip/OUT_NAME.png
# BIN=./build_dev/garden HERO=--detail\ 1 scripts/preview.sh ... : other engine build / with the princess
# e.g. scripts/preview.sh z3_a --zones 3 --cam  0 12 -20   0 -2 -40   40 1280 720 --scale .7 --spp 12
set -uo pipefail
cd "$(dirname "$0")/.."; out=$1; shift; mkdir -p wip
while :; do for s in 1 2 3; do exec 9>"/tmp/garden_slot_$s"; if flock -n 9; then
  timeout 90 ${BIN:-./build/garden} ${HERO:---no-hero} --threads 2 --time 50 --out "wip/$out" "$@" 9>&- 2>&1 | grep -vE "^spp|env power"; rc=${PIPESTATUS[0]}; rm -f "wip/$out".*raw; exit $rc; fi; done; sleep 1.5; done
