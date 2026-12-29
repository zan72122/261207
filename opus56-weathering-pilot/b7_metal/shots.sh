#!/bin/bash
# shots.sh before|after [枚数の間引き(標本数)] — 原版の配布物 / After の配布物を、同じ画角・同じ時刻(t=.9)・同じ標本の並びで撮る（1600×1200）
set -euo pipefail; cd "$(dirname "$0")"; W=$1; N=${2:-12}; F=dist/index.html; [ $W = before ] && F=cache/w2_demoscene_clocktower/dist/index.html
mkdir -p shots work; node -e "
const c=JSON.parse(require('fs').readFileSync('tools/cams.json')),only=(process.argv[2]||'').split(',').filter(Boolean);
console.log(JSON.stringify(Object.entries(c).filter(([k])=>!only.length||only.some(o=>k.startsWith(o))).map(([k,v])=>({out:'shots/'+process.argv[1]+'_'+k+'.png',...(Array.isArray(v)?{cam:v}:{v}),w:1600,h:1200,q:.5}))))" $W "${3:-}" > work/shots_$W.json
node tools/run.mjs $F --jobs=work/shots_$W.json --n=$N --raw=1
