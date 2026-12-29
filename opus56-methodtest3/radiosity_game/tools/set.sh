#!/bin/bash
# いつもの見比べ：tools/set.sh <組の名> → build/s/<組>.png
cd "$(dirname "$0")/.."; node tools/page.mjs build/dev.html --dev >/dev/null
ALL='[[0,3],[4,6],[2,1],[6,0],[5,2],[1,4],[3,7],[7,5]]'
case $1 in
 a) V="[['a0',{},'for(let i=0;i<60;i++)step(1/30)'],['a1',{e:[4.2,3.2,4.0],t:[-1.6,1.9,-1.6],fov:62},'hangAll([[0,1],[4,5]]);W.compose(30)'],['a2',{e:[4.2,3.2,4.0],t:[-1.6,1.9,-1.6],fov:62},'hangAll($ALL);W.compose(30)'],['a3',{e:[-3.4,1.7,-3.2],t:[2.6,1.5,2.6],fov:62}]]";;
 h) V="[['p0',{e:[1.2,1.5,2.4],t:[-.3,1.0,-.2],fov:42},'SK.s.forEach(c=>c.hide=1);pose({x:-.3,z:-.2,yaw:.45})'],['p1',{e:[-.05,1.58,.75],t:[-.3,1.50,-.2],fov:32}],['p2',{e:[-1.9,1.6,-1.9],t:[-.3,1.1,-.2],fov:46}],['p3',{e:[-.05,1.15,.72],t:[-.3,1.08,-.2],fov:46}]]";;
esac
node tools/look.mjs build/s/ ${2:-960x720} "$V" && python3 tools/sheet.py build/s/$1.png 2 $(echo "$V" | grep -o "\['[a-z0-9]*'" | sed "s/\['\(.*\)'/build\/s\/\1.png/")
