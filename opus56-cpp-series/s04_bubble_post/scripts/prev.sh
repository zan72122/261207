#!/usr/bin/env bash
# look-dev preview: scripts/prev.sh <out> <shot> <parts> <scale> <spp> [extra args]
cd "$(dirname "$0")/.."; mkdir -p wip cache/dev cache/d1; o=$1; s=$2; p=$3; sc=$4; n=$5; shift 5
./build/bubblepost --cache cache/dev --detail ${DET:-.5} --shot $s --parts $p --scale $sc --spp $n --out wip/$o "$@" 2>&1 | grep -vE "^(spp|landmarks)" | tail -${TL:-6}
