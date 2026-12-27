#!/bin/bash
# 4視点（cam= の値）を並べて撮る：[PAGE=フォルダ] tools/quad.sh 出力.png cam1 cam2 cam3 cam4
cd "$(dirname "$0")/.."; O=$1; Q="&t=${T:-1.0}&shot=${N:-4}&dpr=1&sm=4096$X"; rm -f out/q_[1-4].png
(node tools/shot.mjs out/q_1.png "?cam=$2$Q" 900 700 out/q_2.png "?cam=$3$Q" 900 700 & node tools/shot.mjs out/q_3.png "?cam=$4$Q" 900 700 out/q_4.png "?cam=$5$Q" 900 700; wait) 2>&1 | grep -iE "error|warn" | cut -c1-200; python3 tools/sheet.py $O 2 900 out/q_1.png out/q_2.png out/q_3.png out/q_4.png
