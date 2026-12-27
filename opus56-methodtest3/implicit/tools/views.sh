#!/bin/bash
# 全視点をまとめて撮る：tools/views.sh 接頭辞 [視点 ...]（既定は全部）
cd "$(dirname "$0")/.."; P=$1; shift; V=${@:-hero princess face fountain berry hem cafe town}; Q=${QX:-&t=1.0&shot=1&dpr=1&sm=4096}; W=${VW:-1280}; H=${VH:-800}
printf '%s\n' $V | xargs -P 2 -I{} node tools/shot.mjs out/${P}_{}.png "?view={}$Q" $W $H 2>&1 | grep -v 'GPU stall'
