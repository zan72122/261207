#!/bin/bash
# final delivery: the same world, eight views. Usage: scripts/render_final.sh [spp] [seconds per view] [shot,shot,...|none]
# env: WORLD=build/audit/now (draw a frozen world instead of the files being edited), W="--water --dof" (finishing passes), BIN, DST=shots, AD=.012 (adaptive threshold), NONP=1 (skip the view without the princess), LOG=f (name of the log)
# in two parts, when one run may not last longer than two hours: NONP=1 LOG=a scripts/render_final.sh 96 1200 full,princess,face,mid ; LOG=b scripts/render_final.sh 96 1200 far,aerial,material
cd "$(dirname "$0")/.."; SPP=${1:-64}; SEC=${2:-600}; SHOTS=${3:-full,princess,face,mid,far,aerial,material}; DST=${DST:-shots}; BIN=$(realpath ${BIN:-${WORLD:-build}/palace}); R=$PWD; WORLD=${WORLD:-.}; mkdir -p $DST wip/final; LOG=${LOG:-f}
declare -A N=([full]=01_full [princess]=03_princess [face]=04_face [mid]=05_mid [far]=06_far [aerial]=07_aerial [material]=08_material)
W=${W---water --dof}; LIM=$(( (SEC+90)*8+800 )); bad=0
if [ "$SHOTS" != none ]; then for s in ${SHOTS//,/ }; do rm -f wip/final/f_$s.png; done
  (cd $WORLD && flock -w 3000 $R/build/render.lock timeout $LIM $BIN $W --shot "$SHOTS," --spp $SPP --time $SEC --adaptive ${AD:-.012} --out $R/wip/final/f) > wip/final/$LOG.log 2>&1 || { echo "render stopped with code $?"; bad=1; }
  grep -E "dressed|spp|done|rror" wip/final/$LOG.log
  for s in ${SHOTS//,/ }; do if [ -f wip/final/f_$s.png ]; then cp wip/final/f_$s.png $DST/${N[$s]}.png; else echo "MISSING $s"; bad=1; fi; done
fi
if [ -z "$NONP" ]; then rm -f wip/final/np.png
  (cd $WORLD && flock -w 3000 $R/build/render.lock timeout $((SEC+800)) $BIN $W --noprincess --shot full --spp $SPP --time $SEC --adaptive ${AD:-.012} --out $R/wip/final/np) > wip/final/np.log 2>&1 || { echo "render stopped with code $?"; bad=1; }
  grep -E "dressed|spp|done|rror" wip/final/np.log
  if [ -f wip/final/np.png ]; then cp wip/final/np.png $DST/02_no_princess.png; else echo "MISSING no_princess"; bad=1; fi
fi
python3 scripts/audit_colors.py $DST/*.png || bad=1
exit $bad
