#!/bin/bash
# ablation.sh — 6層を1つずつ切って描き、全部入りとの差を測る（検証用の広場だけの版。画角6つ。3つずつ2組）
set -euo pipefail; cd "$(dirname "$0")"; mkdir -p work/abl
for G in 0 3;do for g in 0 1 2;do python3 - $((G+g)) <<'P'
import json,sys
g=int(sys.argv[1]);c=json.load(open('tools/cams.json'));Y=[(63,'all'),(62,'a'),(61,'b'),(59,'c'),(55,'d'),(47,'e'),(31,'f'),(0,'none')];K=['03_numerals','04_bell','06_lamp','01_front','05_spire','07_weak_east_shade'][g]
json.dump([dict(out=f'work/abl/{K}_{n}.png',cam=c[K],on=1,y=y) for y,n in Y],open(f'work/abl{g}.json','w'))
P
node tools/run.mjs work/plaza.html "--d=3" --jobs=work/abl$((G+g)).json --n=3 --w=640 --h=480 > work/abl/log$((G+g)).txt 2>&1 & done; wait; done; python3 tools/ablation.py | tee data/ablation.txt
