#!/usr/bin/env bash
# Delivery renders: the eight views of one and the same scene -> shots/. Usage: scripts/render_finals.sh [SPP] [SECONDS_PER_VIEW] [view ...]
# Haze (all views) and the slight lens blur (three close-ups) were switched on only after the background audit had passed (critique/R10_*).
set -uo pipefail
cd "$(dirname "$0")/.."; spp=${1:-96}; tl=${2:-1150}; shift $(( $# > 2 ? 2 : $# )); views=(${@:-full nohero princess face mid far aerial material}); mkdir -p shots wip/final
scripts/unpack_baked.sh
export FACE="${FACE:-params/face_final.txt}"; [ -s "$FACE" ] || { echo "no face file: $FACE"; exit 1; }; echo "face: $(head -1 "$FACE")"
declare -A num=([full]=1 [nohero]=2 [princess]=3 [face]=4 [mid]=5 [far]=6 [aerial]=7 [material]=8)
declare -A lens=([princess]="--dof .0025 3.9" [face]="--dof .0025 1.68" [material]="--dof .0015 1.6")
bin=./build_final/harbor; [ -x $bin ] || bin=./build/harbor # build_final/ only holds a frozen copy of the engine while others keep building; the zones always come from build/zN.so
for v in "${views[@]}"; do o=wip/final/0${num[$v]}_$v
  timeout $((tl+400)) $bin --shot "$v" --spp "$spp" --scale 1 --time "$tl" --haze .5 ${lens[$v]:-} --out "$o" ${EXTRA:-} > "$o.log" 2>&1 && cp "$o.png" "shots/0${num[$v]}_$v.png"
  echo "$v: $(grep '^done' "$o.log") / $(tail -1 "$o.log")"; done
python3 scripts/audit_colors.py shots/0*.png | tee critique/color_audit.txt
