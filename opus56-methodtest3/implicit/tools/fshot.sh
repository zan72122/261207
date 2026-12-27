#!/bin/bash
# 顔の下見：正面寄り・斜め・横・全身（out/mini）
cd "$(dirname "$0")/.."; export PAGE=${PAGE:-out/mini}; Q="&t=1.0&shot=${N:-6}&dpr=1&sm=4096$X"
(node tools/shot.mjs out/f1.png "?cam=1.795,1.515,.575,-22,0,.62,27$Q" 1000 1000 out/f2.png "?cam=1.795,1.515,.575,-62,2,.62,27$Q" 1000 1000 &
node tools/shot.mjs out/f3.png "?cam=1.795,1.500,.575,28,2,.75,27$Q" 1000 1000 out/f4.png "?cam=1.74,1.25,.6,-14,2,1.9,32$Q" 1000 1000; wait) | grep -v GPU; python3 tools/sheet.py out/f.png 2 1000 out/f1.png out/f2.png out/f3.png out/f4.png
