#!/bin/bash
# 形の修正 → 焼き → 描画の一周。 cyc.sh "焼く物体" 出力 幅 spp cams...
o=$1; shift
(time timeout 115 zig build $o) 2>&1 | grep -E "error:|real|tris|strands" | sed 's/.*zig-cache.o.[0-9a-f]*.//' | sort -u
./shot.sh "$@"
