#!/bin/bash
# leveltest.sh [spacing] [rate] : builds the solver natively and plays the valley by script
set -e; cd "$(dirname "$0")/.."; mkdir -p work/lt; python model/level.py work; ${CLANG:-clang++} -O3 -march=native -ffast-math -Wno-unused-result tools/leveltest.cpp -o work/leveltest -lm; work/leveltest work/level.bin work/lt "$@"
