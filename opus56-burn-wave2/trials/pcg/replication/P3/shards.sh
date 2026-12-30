#!/bin/sh
# run.mjs が読むだけの分(rows/)を作り直す。1行が1回の実行で、どれも60秒以内。
cd "$(dirname "$0")"; mkdir -p rows; R="nice -n 10 node shard.mjs"
for s in 7x6 8x7 9x7 9x7+; do for m in a b; do $R $s $m 600 557003 0 600; done; done
$R 9x8 b 600 557003 0 600; for f in 0 200 400; do $R 9x8 a 600 557003 $f $((f+200)); done
# TRIAL.md の「盤面を大きくしたとき」と同じ盤面 (7種×400)
for q in 4242 5151 6060 7373 8484 9595 10101; do for s in 7x6 8x7; do for m in a b; do $R $s $m 400 $q 0 400; done; done; done
# 大きい盤面の種ちがい
for q in 557004 557005; do $R 9x7 a 600 $q 0 600; $R 9x7 b 600 $q 0 600; $R 9x8 b 600 $q 0 600; for f in 0 200 400; do $R 9x8 a 600 $q $f $((f+200)); done; done
nice -n 10 node time.mjs 9x8 100 3
