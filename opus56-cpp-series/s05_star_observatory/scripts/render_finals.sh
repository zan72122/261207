#!/usr/bin/env bash
# final pictures: render_finals.sh [samples in percent, default 100] [size in percent, default 100] [shots...]
# previews (size or samples below 100) go to wip/ only; shots/ is written only by full-quality runs
set -e
cd "$(dirname "$0")/.."; K=${1:-100}; Z=${2:-100}; shift || true; shift || true; S=("$@"); [ ${#S[@]} = 0 ] && S=(full prin face jar sugar scope)
mkdir -p wip shots
for v in "${S[@]}"; do ph=""
  case $v in
    full)  s=1.3334; n=128; o=01_full;;
    prin)  s=1.2; n=160; o=02_princess;;
    face)  s=1; n=192; o=03_face;;
    jar)   s=1.2; n=160; o=04_catching_the_star; ph="--photons 12e6 --photonr .003";;
    sugar) s=1.2; n=160; o=05_star_sugar; ph="--photons 12e6 --photonr .003";;
    scope) s=1.2; n=128; o=06_telescope;;
    *) echo "unknown shot $v"; exit 1;;
  esac
  a="--scale $(awk "BEGIN{print $s*$Z/100}") --spp $((n*K/100)) $ph"; t0=$(date +%s)
  ./build/starobs --shot $v --detail 1 $a --out wip/final_$v > wip/final_$v.log 2>&1
  [ $K -ge 100 ] && [ $Z -ge 100 ] && cp wip/final_$v.png shots/$o.png; echo "$v $(( $(date +%s)-t0 ))s $a"
done
