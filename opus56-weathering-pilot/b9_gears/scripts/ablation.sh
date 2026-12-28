#!/bin/bash
# ablation.sh [RES] [SPP] — 6層から1層ずつ外して描き、どの層が効いているかを測る素材を作る（区画2だけの軽い場面）
#   左：大歯車の歯と鋲（真鍮・ほうろう・赤銅・青鋼）  右：軸受と軸（塗装・青鋼）
cd "$(dirname "$0")/.."; H=$PWD; RES=${1:-4096}; SPP=${2:-32}; Q=$H/work/qa; mkdir -p "$Q" shots; rm -f "$Q"/*
i=0; for k in all:127 a:126 b:125 c:123 d:119 e:111 f:95; do n=${k%:*}; L=${k#*:}; echo "1 $L -8.2 2.2 -24.2 -9.2 2.5 -28 20 900 720 $SPP 1.3" > "$Q/${i}_${n}_L.job"; echo "1 $L -5.6 1.3 -29.6 -7.6 .1 -31 22 900 720 $SPP 1.3" > "$Q/${i}_${n}_R.job"; i=$((i+1)); done
(cd work/run; ./build/pilot --res "$RES" --serve ../qa > ../ablation.log 2>&1 &)
while ls "$Q"/*.job >/dev/null 2>&1; do sleep 2; done; touch "$Q/stop"
python3 - <<'P'
import glob
from PIL import Image
for l in sorted(glob.glob('work/qa/*_L.png')):
    a=Image.open(l).convert('RGB');b=Image.open(l[:-5]+'R.png').convert('RGB');o=Image.new('RGB',(a.width+b.width,a.height));o.paste(a,(0,0));o.paste(b,(a.width,0));o.save('shots/ablation_'+l.split('_')[-2]+'.png')
P
ls -la shots/ablation_*
