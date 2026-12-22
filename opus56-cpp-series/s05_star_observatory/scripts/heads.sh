#!/usr/bin/env bash
# neutral-light head sheet: heads.sh tag [parts] [scale] [spp] [shots...]
cd "$(dirname "$0")/.."; t=$1; p=${2:-face}; s=${3:-.6}; n=${4:-10}; shift 4 2>/dev/null || shift $#; S=("$@"); [ ${#S[@]} = 0 ] && S=(head0 headF headL)
for v in "${S[@]}"; do ./build/starobs --shot $v --parts $p --detail ${D:-.5} --scale $s --spp $n --out wip/h_${t}_$v >wip/h_${t}_$v.log 2>&1 || tail -3 wip/h_${t}_$v.log; done
python3 scripts/sheet.py wip/h_$t.png 2400 $(for v in "${S[@]}"; do echo wip/h_${t}_$v.png; done)
