#!/bin/bash
# 顔だけを見る：ふだん・ほほえみ・驚き・横顔
cd "$(dirname "$0")/.."; node tools/page.mjs build/dev.html --dev >/dev/null
F='const h=RG.hd=RG.P[RG.id.head];'; P='pose({x:-.3,z:-.2,yaw:.45});for(let i=0;i<30;i++){PL.idle=0;RG.goal=null;RG.yaw=.45;RG.face=null;RG.blinkT=3;step(1/30);}'
node tools/look.mjs build/s/ ${1:-700x700} "[['f0',{e:[.0,1.56,.62],t:[-.28,1.50,-.14],fov:26},'$P'],['f1',{e:[.0,1.56,.62],t:[-.28,1.50,-.14],fov:26},'RG.joy=9;for(let i=0;i<20;i++){PL.idle=0;RG.yaw=.45;RG.blinkT=3;step(1/30);}'],['f2',{e:[-.12,1.50,.30],t:[-.27,1.475,-.12],fov:26}],['f3',{e:[.62,1.54,-.35],t:[-.26,1.50,-.10],fov:26}]]" && python3 tools/sheet.py build/s/f.png 2 build/s/f{0,1,2,3}.png
