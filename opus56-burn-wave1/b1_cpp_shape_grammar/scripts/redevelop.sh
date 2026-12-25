#!/bin/bash
# develops the eight delivery views again from the light saved by render_final.sh (wip/final/*.raw), without rendering. Usage: scripts/redevelop.sh ; DST=shots
# knobs (environment): SHT amount of blue-violet added to shadows, SHC share of their own colour taken out, SH0 SH1 lightness range, CON SAT CT CS SHK tone and saturation
cd "$(dirname "$0")/.."; DST=${DST:-shots}; mkdir -p $DST; bad=0
for p in full:01_full princess:03_princess face:04_face mid:05_mid far:06_far aerial:07_aerial material:08_material np:02_no_princess; do s=${p%%:*}; b=wip/final/f_$s; v=$s; [ $s = np ] && b=wip/final/np && v=full
  [ -f $b.raw ] || { echo "MISSING $b.raw"; bad=1; continue; }
  timeout 120 build/palace --post --shot $v --out $b && cp $b.png $DST/${p##*:}.png || bad=1; done
python3 scripts/audit_colors.py $DST/*.png || bad=1
exit $bad
