#!/bin/bash
# 焼き付け一式。 bake_all.sh [地形spp] [世界spp] [プローブspp]
set -e; cd "$(dirname "$0")"; W=${P04_WORK:-/tmp/claude-0/s/536156171213/scratchpad/work}
date +%T; python3 scene.py > $W/scene.log; tail -3 $W/scene.log; python3 atlas.py ${4:-36} | tail -2; python3 bake.py pack
python3 - <<P
import sys; sys.path.insert(0,'.'); from scene import ground,O,FLOOR; import numpy as np
S=320;g=(np.arange(S)+.5)*64/S-32;X,Z=np.meshgrid(g,g);H=ground(X,Z);d=np.hypot(X-O[0],Z-O[1]);H=np.where(d<6.6,FLOOR,H);np.maximum(H,-.02*0+H).astype(np.float32).tofile('$W/base.f32')
P
B="$W/bake $W/scene.bin $W/b"
time $B walk 320 32 $W/base.f32; $B pts 96; time $B probe ${3:-1024}; time $B lm 1 ${1:-64} 1024; time $B lm 2 ${2:-48} 2048
# 室内は暗くて粒が残りやすいので、そこだけ光線を増やして焼き足す（post.py が b_in_lm2 を取り込む）
python3 -c "import post,numpy as np; post.inner(2048).astype(np.uint8).tofile('$W/inner.u8')"; time $B lm 2 ${5:-192} 2048 $W/inner.u8
python3 post.py lm geo env; date +%T
