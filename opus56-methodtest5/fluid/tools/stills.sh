#!/bin/bash
# stills.sh scratchDir : renders the delivery pictures (2560x1708) from dist/ into shots/
set -e; cd "$(dirname "$0")/.."; S=$1; mkdir -p $S shots
P=("01_wide|wide|2.0|sph" "02_side|side|1.0|sph" "03_princess|princess|1.0|sph" "04_face|face|1.0|sph" "05_fall|fall|2.0|sph" "06_wheel|wheel|2.0|sph" "07_water|water|2.6|sph" "08_feet|feet|1.7|sph")
for i in 0 2 4 6; do DPR=2 DSF=2 node tools/shot.mjs $S 1280x854 "${P[@]:$i:2}" | grep " ms"; done
python - "$S" <<'P'
import sys,glob,os
from PIL import Image
for f in sorted(glob.glob(sys.argv[1]+'/0*.png')):
    im=Image.open(f).convert('RGB'); o='shots/'+os.path.basename(f)[:-4]+'.jpg'; im.save(o,quality=90,subsampling=0); print(o,im.size,os.path.getsize(o))
P
