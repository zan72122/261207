#!/usr/bin/env bash
# One audit photo of the finished scene (no princess, no blur, no haze). Usage:
#   scripts/audit_shot.sh NAME  px py pz  ax ay az  FOV [W H SPP]     -> wip/audit/NAME.png   (x east, y up, z south, metres)
cd "$(dirname "$0")/.."; n=$1; shift; [ $# -ge 7 ] || { echo "need px py pz ax ay az fov"; exit 2; }
[ -e "wip/audit/$n.png" ] && { echo "wip/audit/$n.png already exists - pick another NAME"; exit 2; }
echo "$*" > "wip/audit/.$n.part"; mv "wip/audit/.$n.part" "wip/audit/$n.job"
for i in $(seq 220); do [ -e "wip/audit/$n.png" ] && { echo "wip/audit/$n.png"; exit 0; }; sleep .5; done
echo "still queued ($(ls wip/audit/*.job 2>/dev/null | wc -l) jobs waiting); look for wip/audit/$n.png later, do not resubmit"
