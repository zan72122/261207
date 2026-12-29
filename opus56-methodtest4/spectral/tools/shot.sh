#!/bin/bash
# 試し描き: shot.sh scene cam spp out [render追加引数... -- post追加引数...]
R="$(cd "$(dirname "$0")/.." && pwd)"; cd "$R"; sc=$1; cam=$2; spp=$3; out=$4; shift 4; ra=(); pa=(); m=0; for a in "$@"; do if [ "$a" = "--" ]; then m=1; elif [ $m = 0 ]; then ra+=("$a"); else pa+=("$a"); fi; done
build/spectral --scene scene/$sc.txt --cam $cam --spp $spp --out out/$out.raw "${ra[@]}" 2>&1 | grep -E "完了|警告|Embree|無し" ; python tools/post.py out/$out.png out/$out.raw "${pa[@]}"
