#!/bin/bash
# audit render for the evaluators: scripts/audit.sh <out> [palace options]  (never shows the princess, no fog, no blur)
cd "$(dirname "$0")/.."; out=$1; shift; mkdir -p "$(dirname "$out")"
exec flock -w 1500 build/render.lock timeout ${T:-170} build/palace --detail 1 --noprincess --out "$out" "$@"
