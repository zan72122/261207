#!/bin/bash
# final delivery: the same world, eight views. Usage: scripts/render_final.sh [spp] [seconds per view] [shot,shot,...]
cd "$(dirname "$0")/.."; SPP=${1:-128}; SEC=${2:-600}; SHOTS=${3:-full,princess,face,mid,far,aerial,material}; mkdir -p shots wip/final
declare -A N=([full]=01_full [princess]=03_princess [face]=04_face [mid]=05_mid [far]=06_far [aerial]=07_aerial [material]=08_material)
W=${W:---water --dof}; LIM=$(( (SEC+90)*8+400 ))
[ "$SHOTS" != "none" ] && flock -w 3000 build/render.lock timeout $LIM build/palace $W --shot "$SHOTS," --spp $SPP --time $SEC --adaptive ${AD:-.012} --out wip/final/f 2>&1 | grep -E "dressed|spp|done|SG:" 
for s in ${SHOTS//,/ }; do [ -f wip/final/f_$s.png ] && cp wip/final/f_$s.png shots/${N[$s]}.png; done
if [ -z "$NONP" ]; then flock -w 3000 build/render.lock timeout $((SEC+500)) build/palace $W --noprincess --shot full --spp $SPP --time $SEC --adaptive ${AD:-.012} --out wip/final/np 2>&1 | grep -E "spp|done"; [ -f wip/final/np.png ] && cp wip/final/np.png shots/02_no_princess.png; fi
python3 scripts/audit_colors.py
