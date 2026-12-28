#!/bin/bash
# job.sh NAME MODE LAYERS "px py pz ax ay az fov w h spp ex" — 常駐している pilot に描画を1枚頼む
Q="$(cd "$(dirname "$0")/.." && pwd)/work/q"; rm -f "$Q/$1.done" "$Q/$1.png"; echo "$2 $3 $4" > "$Q/$1.tmpjob" && mv "$Q/$1.tmpjob" "$Q/$1.job"
