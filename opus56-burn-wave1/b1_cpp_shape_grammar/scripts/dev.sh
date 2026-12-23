#!/bin/bash
# integrator's preview: scripts/dev.sh [palace options]   (dev build; runs beside the sector previews at lower priority)
cd "$(dirname "$0")/.."; exec nice -n 5 timeout ${T:-85} ${BIN:-build_dev/palace_base} --detail ${DET:-.6} "$@"
