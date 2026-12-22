#!/bin/bash
# 本番素材をまとめて焼く： render_all.sh <python> <出力フォルダ> <幅>
PY=$1; O=$2; W=${3:-2600}; D=$(cd "$(dirname "$0")"; pwd); mkdir -p "$O/sp"
for l in irr_day irr_fire irr_lamp; do $PY $D/scene.py $l 384 64 $O/$l.exr; done
$PY $D/scene.py mask 1300 16 $O/mask.exr
$PY $D/sprites.py tops 192 96 $O/sp
$PY $D/sprites.py chick 224 64 $O/sp
$PY $D/scene.py day $W 96 $O/day.exr
$PY $D/scene.py fire $W 80 $O/fire.exr
$PY $D/scene.py lamp $W 80 $O/lamp.exr
echo ALLDONE
