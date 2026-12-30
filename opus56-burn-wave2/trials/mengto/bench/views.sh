#!/bin/bash
# 見た目の前後比較を全部撮り直す（3つずつ）：動きの中と、静止した10場面
cd "$(dirname "$0")"; T=out/t; : > $T/views.log; D='G.drag(0.02,(i%20<10?0.006:-0.006),0.5,0.5)'
job() { local n=$1; shift; local t0=$SECONDS; timeout 400 "$@" > "$T/$n.txt" 2>&1; echo "$? $((SECONDS-t0))s $n" >> $T/views.log; }
slot() { while [ "$(jobs -rp | wc -l)" -ge 3 ]; do wait -n; done; }
for w in before after; do slot; job m_${w}_real node motion.mjs $w ride 21.3 4 real21 "" "" 2 2732x2048 & for s in 3,4,5 6,7,8,9 0,1,2; do slot; job s_${w}_3_$s node shots.mjs $w $s 3 "" _q3 & done; for s in 0,2 4,8 9; do slot; job s_${w}_0_$s node shots.mjs $w $s 0 "" _q0 & done
for m in "ride 21.05 36 ride21" "ride 13.1 28 ride13" "ride 24.0 28 ride24" "home 1 24 home"; do slot; job m_${w}_${m##* } node motion.mjs $w $m & done; for m in "lamps8 0.6 26 drag8" "lamps 2 24 dragL" "day 5 20 dragD" "arrive 5 20 arr"; do slot; job m_${w}_${m##* } node motion.mjs $w $m "$D" & done; done; wait
rm -f out/motion.json; python3 motion.py ride13 ride21 ride21:ride21_old ride24 real21 drag8 dragL arr dragD home > $T/motion.txt 2>&1; python3 diffall.py > $T/diffall.txt 2>&1; echo 画おわり >> $T/views.log
