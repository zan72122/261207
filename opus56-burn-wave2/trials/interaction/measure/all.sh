#!/bin/bash
# 測定を全部やり直して RESULTS.md を作る（4本ずつ並べて約8分）
cd "$(dirname "$0")"
{ for s in 1001 1002 1003 1004; do echo "final.mjs $s"; done; for a in dist time restEdge edge together near partner recent flick settle parts jitter0.5 jitter1.5 jitter2; do echo "sweep.mjs $a 1"; done; for s in 1001 1002 1003 1004; do echo "carry.mjs $s"; done; } | xargs -P 4 -I{} bash -c 'node {} > /dev/null || echo "失敗：{}"'
# 時間に敏感なので、1本ずつ
for x in "interrupt.mjs" "real.mjs 0" "real.mjs 1" "same.mjs"; do node $x > /dev/null || echo "失敗：$x"; done
node report.mjs && echo 完了
