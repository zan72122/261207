#!/usr/bin/env bash
# final pictures: render_finals.sh [spp multiplier in percent, default 100] [shots...]
set -e
cd "$(dirname "$0")/.."; K=${1:-100}; shift || true; S=("$@"); [ ${#S[@]} = 0 ] && S=(full prin face jar scope)
mkdir -p wip shots
for v in "${S[@]}"; do
  case $v in
    full)  a="--scale 1.3334 --spp 120"; o=01_full;;
    prin)  a="--scale 1.2 --spp 170"; o=02_princess;;
    face)  a="--scale 1 --spp 220"; o=03_face;;
    jar)   a="--scale 1.2 --spp 170 --photons 12e6 --photonr .003"; o=04_star_jar;;
    scope) a="--scale 1.2 --spp 140"; o=05_telescope;;
  esac
  n=$(echo "$a" | sed -E 's/.*--spp ([0-9]+).*/\1/'); a=$(echo "$a" | sed -E "s/--spp [0-9]+/--spp $((n*K/100))/")
  t0=$(date +%s); ./build/starobs --shot $v --detail 1 $a --out wip/final_$v > wip/final_$v.log 2>&1
  cp wip/final_$v.png shots/$o.png; echo "$v $(( $(date +%s)-t0 ))s $a"
done
