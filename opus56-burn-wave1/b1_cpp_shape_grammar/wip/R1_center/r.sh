#!/bin/bash
# render with the hall:  r.sh out options...
cd /home/user/261207/opus56-burn-wave1/b1_cpp_shape_grammar; o=$1; shift
scripts/sector.sh R1_center --check >/dev/null || exit 1
flock -w 900 build/render.lock timeout 85 build/palace_base --only ${ONLY:-R1_center,R0_hall} --plug build/plug_R1_center.so --detail ${DET:-.6} --out wip/R1_center/$o "$@" | tail -1
