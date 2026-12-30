#!/bin/bash
# 描く時間の前後比較：1つずつ順番に（同時に動かすと時間が狂う）、前後を交互に測る。結果は out/gpu_*_run<回>*.json
cd "$(dirname "$0")"; for r in 1 2; do for s in 0 2 4 5 9; do for w in before after; do timeout 170 node gpu.mjs $w 2 $s 5 - "" _run$r >> out/t/gpuall.txt 2>&1; done; done; done
for s in 0 2 4 9; do for w in before after; do timeout 170 node gpu.mjs $w 2 $s 5 pass "" _final >> out/t/gpuall.txt 2>&1; done; done; echo おわり >> out/t/gpuall.txt
