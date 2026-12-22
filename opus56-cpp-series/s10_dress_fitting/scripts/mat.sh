#!/bin/bash
# material lab: the four gowns seen directly, side by side. usage: scripts/mat.sh out.png [shot] [seconds each] [states]
cd "$(dirname "$0")/.."; out=${1:-wip/mat.png}; shot=${2:-skirtL}; t=${3:-9}; sts=${4:-"0 1 2 3"}; fs=()
for s in $sts; do STATE0=$s ./build/fitting --shot $shot --detail ${DETAIL:-.5} --scale ${SCALE:-.5} --spp 128 --time $t --out wip/_mat$s >/dev/null || exit 1; fs+=(wip/_mat$s.png); done
python3 - "$out" "${fs[@]}" <<'P'
import sys
from PIL import Image
im=[Image.open(f).convert('RGB') for f in sys.argv[2:]]
W=Image.new('RGB',(sum(i.width for i in im),im[0].height));x=0
for i in im: W.paste(i,(x,0));x+=i.width
W.save(sys.argv[1])
P
