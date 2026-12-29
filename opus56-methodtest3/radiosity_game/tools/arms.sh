#!/bin/bash
# 腕の絹を、1枚ずつ・3枚・4枚で、正面・横・後ろ・上から見る → build/s/ar.png
cd "$(dirname "$0")/.."; node tools/page.mjs build/dev.html --dev >/dev/null
P='pose({x:-.3,z:-.2,yaw:.45});for(const c of SK.s)if(c.mode==="carry"){c.mode="floor";}PL.arm.length=0;for(const i of LIST){PL.arm.push(i);SK.take(SK.s[i],PL.arm.length-1);}for(let i=0;i<75;i++){PL.idle=0;RG.goal=null;RG.yaw=.45;RG.face=null;step(1/30);}'
F="{e:[.75,1.35,2.05],t:[-.3,.92,-.2],fov:40}"
run(){ node tools/look.mjs build/s/ ${SZ:-480x560} "$1" & }
one(){ echo "['ar$1',$F,'${P/LIST/[$1]}']"; }
run "[$(one 0),$(one 1),$(one 2)]"; run "[$(one 3),$(one 4),$(one 5)]"; run "[$(one 6),$(one 7)]"
run "[['arA',$F,'${P/LIST/[0,2,5]}'],['arB',{e:[2.1,1.35,-.9],t:[-.3,.92,-.2],fov:40}],['arC',{e:[1.45,1.3,.45],t:[-.3,.92,-.2],fov:40}],['arD',{e:[.35,2.5,1.2],t:[-.25,.95,-.1],fov:40}]]"
wait; [ -n "$ZOOM" ] && node tools/look.mjs build/s/ 700x500 "[['arZ',{e:[.25,1.35,.75],t:[-.18,1.08,.08],fov:34},'${P/LIST/[4]}'],['arY',{e:[.25,1.35,.75],t:[-.18,1.08,.08],fov:34},'${P/LIST/[4,1,6]}']]"; python3 tools/sheet.py build/s/ar.png 4 build/s/ar{0,1,2,3,4,5,6,7,A,B,C,D}.png
