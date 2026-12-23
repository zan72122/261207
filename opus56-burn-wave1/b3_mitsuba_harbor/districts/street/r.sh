#!/bin/bash
# 描画待ち行列込みの補助: r.sh 出力名 [render.py の引数...]
cd "$(dirname "$0")/../..";n=$1;shift
timeout 1000 /opt/mi3/bin/python render/render.py --only street --spp 12 --exp 1.0 --res 960x540 --out wip/street/$n.png "$@" 2>&1 | grep -v Warn | tail -3
