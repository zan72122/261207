#!/usr/bin/env bash
# 顔確認: 正面・斜め2方向・横  face.sh <出力>
S=${TMPD:-/tmp/claude-0/s/126737408863/scratchpad}; X=.2; Z=1.4
timeout 110 node tools/shoot.mjs - '{"w":600,"h":720,"aa":4,"steps":[{"cam":[[0.2,1.47,2.65],[0.2,1.43,1.44],24]},{"shot":"'$S'/f1.png"},{"cam":[[0.93,1.49,2.35],[0.2,1.43,1.44],24]},{"shot":"'$S'/f2.png"},{"cam":[[-0.70,1.49,2.25],[0.2,1.43,1.44],24]},{"shot":"'$S'/f3.png"}]}' && python3 tools/crop.py $1 3 $S/f1.png $S/f2.png $S/f3.png
