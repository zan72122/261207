#!/usr/bin/env bash
# front + 3/4 head previews -> wip/<name>.png ; usage: headsheet.sh name [parts] [spp] [scale]
cd "$(dirname "$0")/.."; mkdir -p wip; n=$1; p=${2:-body}; s=${3:-12}; sc=${4:-.6}
TL=9 timeout 100 scripts/prev.sh _f headF $p $sc $s --bloom 0 | grep -E "face|done"; timeout 100 scripts/prev.sh _q head34 $p $sc $s --bloom 0 >/dev/null; python3 scripts/sheet.py wip/$n.png 760 wip/_f.png wip/_q.png
