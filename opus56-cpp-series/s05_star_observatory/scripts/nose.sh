#!/usr/bin/env bash
# lower face from the front, three quarter and profile -> wip/v.png
cd "$(dirname "$0")/.."; for h in head0 headF headL; do ./build/starobs --shot $h --parts face --detail 1 --scale 1.4 --crop .30 .42 .72 .86 --spp ${1:-8} --out wip/n_$h 2>&1 | grep -E "NaN|error"; done; python3 scripts/sheet.py wip/v.png 1950 wip/n_head0.png wip/n_headF.png wip/n_headL.png
