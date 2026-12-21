#!/usr/bin/env bash
# 批評に渡す10枚を撮る: ./tools/review_shots.sh shots/r2   （台本は毎回同じ。3本を並列に撮る）
set -e; cd "$(dirname "$0")/.."; o=$1; mkdir -p "$o"; T=$(mktemp -d); H='{"w":1194,"h":834,"aa":4,"timeout":60000,"steps":['
FACE="const a=__game.dev.G.actor,y=a.yaw"
echo "$H"'{"adv":1},{"shot":"'$o'/01_start.jpg"},{"js":"__game.touch('"'unicorn'"')"},{"adv":7},{"shot":"'$o'/02_melting.jpg"},{"adv":26},{"shot":"'$o'/03_island.jpg"},{"js":"{const a=__game.dev.G.actor;a.path.length=0;a.x=1.42;a.z=1.55;a.at=`a`;a.place()}"},{"adv":0.4},{"cam":[[0.5,0.55,-1.2],[0.1,0.1,-3.2],38]},{"shot":"'$o'/04_flowers_close.jpg"}]}' > $T/1.json
echo "$H"'{"js":"__game.touch('"'princess'"')"},{"adv":1.7},{"shot":"'$o'/05_greet.jpg"},{"adv":4},{"js":"const a=__game.dev.G.actor;a.lookT.set(1.9,1.4,6);a.lookHold=99;a.smileT=.6"},{"adv":1},{"js":"'$FACE'+.75;__game.dev.cam([a.x+Math.sin(y)*1.5,1.49,a.z+Math.cos(y)*1.5],[a.x,1.44,a.z],15)"},{"shot":"'$o'/06_face_34.jpg"},{"js":"'$FACE';__game.dev.cam([a.x+Math.sin(y)*1.5,1.47,a.z+Math.cos(y)*1.5],[a.x,1.44,a.z],15)"},{"shot":"'$o'/07_face_front.jpg"}]}' > $T/2.json
echo "$H"'{"js":"__game.touch('"'swan'"');__game.touch('"'lily'"')"},{"adv":6},{"cam":[[-1.6,1.35,1.6],[-2.6,0.75,-1.45],34]},{"shot":"'$o'/08_swan_melt.jpg"},{"js":"__game.dev.cam()"},{"adv":54},{"shot":"'$o'/09_60s.jpg"},{"adv":40},{"js":"__game.touch(.3,.9);__game.touch(.6,.88);__game.touch(.75,.93)"},{"adv":4},{"shot":"'$o'/10_100s.jpg"}]}' > $T/3.json
for i in 1 2 3; do node tools/shoot.mjs $T/$i.json & done; wait; rm -r "$T"
