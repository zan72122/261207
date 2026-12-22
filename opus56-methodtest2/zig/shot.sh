#!/bin/bash
# 使い方: shot.sh 出力.png 幅 spp cam1 cam2 ... (並べて1枚に)
O=/tmp/claude-0/s/719048584426/scratchpad/o; out=$1; w=$2; s=$3; shift 3; L=""
for c in "$@"; do rm -f $O/$c.png; timeout ${TMO:-100} ./zig-out/bin/icepalace -c $c -w $w -s $s -o $O/$c.png -raw $O/$c.raw $X 2>&1 | grep -E "render|fault|焼|denoise"; L="$L $O/$c.png"; done
python3 - $O/$out $L <<'P'
import sys
from PIL import Image
ims=[Image.open(f) for f in sys.argv[2:]]
H=max(i.height for i in ims);ims=[i if i.height>H*.8 else i.resize((int(i.width*H/i.height),H)) for i in ims]
o=Image.new('RGB',(sum(i.width for i in ims),max(i.height for i in ims)));x=0
for i in ims:o.paste(i,(x,0));x+=i.width
o.save(sys.argv[1])
P
