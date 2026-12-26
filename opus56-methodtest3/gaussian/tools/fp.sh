#!/bin/bash
# 顔の下見：fp.sh 画角,画角 [幅x高] 部品...
W=${GSW:-$(cd "$(dirname "$0")/.." && pwd)/build}; cd "$(dirname "$0")/.."; V=$1; S=$2; shift 2; (cd $W/parts; ../bake ../t.gsp ${BK:---rays 16 --sun 4 --bounce 1 --dens .5} --stat "$@" | grep -E "書き|無い|壊|回目|日向") ; timeout 110 node tools/shot.mjs $W/t.gsp $W/t_ $V $S 2>&1 | grep -v Driver
python3 - "$V" "$S" "$W" <<'P'
import sys
from PIL import Image
n=sys.argv[1].split(',');w,h=map(int,sys.argv[2].split('x'));W=sys.argv[3]
o=Image.new('RGB',(w*len(n),h))
for i,k in enumerate(n): o.paste(Image.open(f'{W}/t_{k}.png'),(w*i,0))
o.save(W+'/t.jpg',quality=88)
P
