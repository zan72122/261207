#!/bin/bash
# stills.sh : renders the delivery pictures (2388x1668) from dist/ into shots/ . needs Playwright and pillow
set -e; cd "$(dirname "$0")/.."; mkdir -p work/stills shots; DSF=2 node tools/stills.mjs work/stills ${1:-}
python3 - <<'P'
import glob,os
from PIL import Image
for f in sorted(glob.glob('work/stills/0*.png')):
    im=Image.open(f).convert('RGB'); o='shots/'+os.path.basename(f)[:-4]+'.jpg'; im.save(o,quality=90,subsampling=0); print(o,im.size,os.path.getsize(o))
P
