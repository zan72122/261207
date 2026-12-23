#!/bin/bash
# a full-detail preview with everything in it: takes the same queue as the audit renders, so that two big worlds never share the memory
cd "$(dirname "$0")/.."; exec flock -w 1500 build/render.lock timeout ${T:-170} ${BIN:-build_dev/palace} --detail ${DET:-1} "$@"
