#!/bin/bash
# 近づいて見る：顔の笑み・腕に重ねた絹・床の絹・鳩
cd "$(dirname "$0")/.."; node tools/page.mjs build/dev.html --dev >/dev/null
node tools/look.mjs build/s/ ${1:-960x700} "[['n0',{e:[-.05,1.60,.78],t:[-.3,1.52,-.2],fov:34},'pose({x:-.3,z:-.2,yaw:.45});RG.joy=3;for(let i=0;i<24;i++)step(1/30)'],['n1',{e:[1.1,1.5,2.2],t:[-.35,.90,-.2],fov:42},'for(const i of [0,2,5]){PL.arm.push(i);SK.take(SK.s[i],PL.arm.length-1);}for(let i=0;i<70;i++){PL.idle=0;RG.goal=null;RG.yaw=.45;RG.face=null;step(1/30);}'],['n2',{e:[2.0,1.4,.4],t:[-.35,.95,-.2],fov:36}],['n3','{e:v3.add(BD.b[0].p,[.55,.42,.7]),t:v3.add(BD.b[0].p,[0,.08,0]),fov:40}']]" && python3 tools/sheet.py build/s/n.png 2 build/s/n{0,1,2,3}.png
