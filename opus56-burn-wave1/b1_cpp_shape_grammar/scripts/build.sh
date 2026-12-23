#!/bin/sh
# usage: scripts/build.sh   (whole program into build/palace)
cd "$(dirname "$0")/.." && cmake -S . -B ${B:-build} -G Ninja -DCMAKE_BUILD_TYPE=Release >build.log 2>&1 && timeout "${T:-600}" ninja -C ${B:-build} >>build.log 2>&1; r=$?; grep -E "error|undefined|FAILED" build.log | head -20; [ $r = 0 ] && echo "build ok"; exit $r
