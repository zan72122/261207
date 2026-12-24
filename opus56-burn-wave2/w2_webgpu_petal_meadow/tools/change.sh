#!/bin/sh
# 変化の表現を同じ画角で時間順に撮る： sh tools/change.sh deposit | wind
#   deposit : 窪みに花びらが溜まる過程（経過 2・20・60・140 秒）   wind : 弱風と強風で帯・草・花の揺れを比べる
cd "$(dirname "$0")/.."; mkdir -p shots/change; [ "${1:-deposit}" = deposit ] && D0=',"drift0":0' # 溜まる過程は、何も積もっていない所から始める
 W=${W:-960} H=${H:-540}; O="{\"html\":\"$PWD/dist/index.html\",\"w\":$W,\"h\":$H,\"dens\":${DENS:-0.5},\"petals\":${PET:-160000},\"princess\":1,\"sky\":${SKY:-0}$D0}"
case ${1:-deposit} in
  deposit) J='[{"cam":"mid","sim":2,"dt":0.2,"out":"deposit_002s.png","stats":1},{"cam":"mid","sim":18,"dt":0.4,"out":"deposit_020s.png","stats":1},{"cam":"mid","sim":40,"dt":0.5,"out":"deposit_060s.png","stats":1},{"cam":"mid","sim":80,"dt":0.5,"out":"deposit_140s.png","stats":1}]';;
  weak) J='[{"cam":"wide","windFixed":1.6,"sim":25,"dt":0.25,"out":"wind_weak.png","stats":1},{"cam":"detail","out":"wind_weak_near.png"}]';;
  strong) J='[{"cam":"wide","windFixed":10.5,"sim":25,"dt":0.25,"out":"wind_strong.png","stats":1},{"cam":"detail","out":"wind_strong_near.png"}]';;
esac
( flock 9; LIMIT=${LIMIT:-170} timeout 175 node tools/shot.cjs shots/change "$O" "$J" ) 9>.tmp/gpu.lock 2>&1 | cut -c1-1200 | tee shots/change/$1.log
