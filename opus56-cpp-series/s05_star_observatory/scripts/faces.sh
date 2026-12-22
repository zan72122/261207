#!/usr/bin/env bash
# compare face scripts: faces.sh "shot shot" file1 file2 ...   -> wip/faces.png (rows = files)
cd "$(dirname "$0")/.."; V=$1; shift; L=()
for f in "$@"; do b=$(basename $f .txt); for v in $V; do FACE=$f GAZE=${GAZE-0} ./build/starobs --shot $v --parts ${P:-face} --detail ${D:-.5} --scale ${S:-.6} --spp ${N:-8} --out wip/f_${b}_$v >wip/f_${b}_$v.log 2>&1; L+=(wip/f_${b}_$v.png); done; done
python3 scripts/sheet.py wip/faces.png ${W:-2400} "${L[@]}"
