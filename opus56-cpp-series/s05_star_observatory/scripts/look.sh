#!/usr/bin/env bash
# side-by-side: looks at 3/4 head + eye macro in one image
cd "$(dirname "$0")/.."; t=$1; P=${P:-face}
./build/starobs --shot ${V1:-headF} --parts $P --detail 1 --scale ${S1:-.85} --spp ${N:-10} --out wip/a_$t >wip/a_$t.log 2>&1
./build/starobs --shot ${V2:-eyeZ} --parts $P --detail 1 --scale ${S2:-.8} --spp ${N:-10} --out wip/b_$t >wip/b_$t.log 2>&1
python3 scripts/sheet.py wip/v.png 2000 wip/a_$t.png wip/b_$t.png
