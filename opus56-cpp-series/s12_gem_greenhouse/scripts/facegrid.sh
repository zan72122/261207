#!/usr/bin/env bash
# look-dev: render bald head variants side by side. usage: facegrid.sh out.png "FS1" "FS2" ...   (each row: front, 3/4)
set -e; out=$1; shift; i=0; L=()
for v in "$@"; do for s in ${VIEWS:-headF headP}; do FS="$v" ./build/gemhouse --shot $s --parts ${PARTS:-face} --detail 1 --scale ${SC:-.42} --spp ${SPP:-6} --cache cache/lo --out wip/fg_${i}_$s | grep -E "face\[" | head -1 >> wip/fg.log; L+=("wip/fg_${i}_$s.png:.10,.02,.86,.98"); done; i=$((i+1)); done
python3 scripts/sheet.py $out ${COLS:-4} "${L[@]}"
