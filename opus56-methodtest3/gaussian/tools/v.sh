#!/bin/bash
# 焼き込み済み t.gsp を撮って横に並べる： v.sh 画角,画角 幅x高 [追加設定JSON]
W=${GSW:-$(cd "$(dirname "$0")/.." && pwd)/build}; cd "$(dirname "$0")/.."; timeout 100 node tools/shot.mjs ${SC:-$W/t.gsp} $W/t_ $1 $2 "${3:-{\}}" 2>&1 | grep -v Driver
python3 - "$1" "$2" "$W" <<'P'
import sys
from PIL import Image
n=sys.argv[1].split(',');w,h=map(int,sys.argv[2].split('x'));W=sys.argv[3]
o=Image.new('RGB',(w*len(n),h))
for i,k in enumerate(n): o.paste(Image.open(f'{W}/t_{k}.png'),(w*i,0))
o.save(W+'/t.jpg',quality=88)
P
