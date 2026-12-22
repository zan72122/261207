#!/usr/bin/env bash
# preview at full geometry detail (own cache, slow the first time): p1.sh out shot parts scale spp [args]
cd "$(dirname "$0")/.."; mkdir -p wip cache/dev cache/d1; o=$1; s=$2; p=$3; sc=$4; n=$5; shift 5
./build/bubblepost --cache cache/d1 --detail 1 ${TLIM:+--time $TLIM} --shot $s --parts $p --scale $sc --spp $n --out wip/$o "$@" 2>&1 | grep -E "done|error|build" | tail -4
