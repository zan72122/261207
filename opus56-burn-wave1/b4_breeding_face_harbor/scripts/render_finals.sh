#!/usr/bin/env bash
# Delivery renders: the eight views of one and the same scene -> shots/. Usage: scripts/render_finals.sh [SPP] [SECONDS_PER_VIEW] [view ...]
set -uo pipefail
cd "$(dirname "$0")/.."; spp=${1:-128}; tl=${2:-900}; shift $(( $# > 2 ? 2 : $# )); views=(${@:-full nohero princess face mid far aerial material}); mkdir -p shots wip/final
export FACE="${FACE:-params/face_final.txt}"; [ -s "$FACE" ] || { echo "no face file: $FACE"; exit 1; }; echo "face: $(head -1 "$FACE")"
n=0; for v in full nohero princess face mid far aerial material; do n=$((n+1)); for q in "${views[@]}"; do [ "$q" = "$v" ] || continue
  o=wip/final/0${n}_$v; timeout $((tl+400)) ./build_final/harbor --shot $v --spp "$spp" --scale 1 --time "$tl" --out "$o" ${EXTRA:-} > "$o.log" 2>&1 && cp "$o.png" "shots/0${n}_$v.png"; tail -1 "$o.log"; done; done
python3 scripts/audit_colors.py shots/0*.png | tee critique/color_audit.txt
