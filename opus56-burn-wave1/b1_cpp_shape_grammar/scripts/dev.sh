#!/bin/bash
# integrator's preview: scripts/dev.sh [palace options]   (dev build; shares the render lock)
cd "$(dirname "$0")/.."; exec flock -w 900 build/render.lock timeout ${T:-85} ${BIN:-build_dev/palace_base} --detail ${DET:-.6} "$@"
