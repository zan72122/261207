#!/bin/bash
# audit render for the evaluators: scripts/audit.sh <out> [palace options]  (frozen world; never shows the princess, no fog, no blur)
cd "$(dirname "$0")/.."; R=$PWD; mkdir -p "$(dirname "$1")"; out=$(realpath "$(dirname "$1")")/$(basename "$1"); shift; cd build/audit/now
exec flock -w 1500 "$R/build/render.lock" timeout ${T:-170} ./palace --detail 1 --noprincess --out "$out" "$@"
