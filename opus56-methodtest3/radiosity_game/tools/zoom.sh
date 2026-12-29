#!/bin/bash
# 近づいて見る：絹の縁・窓の光・噴水・鳩
cd "$(dirname "$0")/.."; node tools/page.mjs build/dev.html --dev >/dev/null
ALL='[[0,3],[4,6],[2,1],[6,0],[5,2],[1,4],[3,7],[7,5]]'
node tools/look.mjs build/s/ ${1:-960x700} "[['z0',{e:[-1.2,1.9,-2.2],t:[-4.9,2.6,-1.4],fov:52},'hangAll($ALL);pose({x:.6,z:-1.2,yaw:2.4});W.compose(30)'],['z1',{e:[-3.2,1.5,2.4],t:[-4.95,1.5,1.2],fov:46}],['z2',{e:[.2,1.7,3.4],t:[2.2,.8,.6],fov:50}],['z3',{e:[.2,3.4,4.3],t:[.4,.6,-1.6],fov:62}]]" && python3 tools/sheet.py build/s/z.png 2 build/s/z{0,1,2,3}.png
