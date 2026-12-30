#!/bin/bash
# 測定と検査を全部かけ直す。画や数の検査は3つずつ、時間の測定は1つずつ単独で。記録は out/t/、まとめは results/
cd "$(dirname "$0")"; T=out/t; mkdir -p $T; : > $T/all.log; D='G.drag(0.02,(i%20<10?0.006:-0.006),0.5,0.5)'
job() { local n=$1; shift; local t0=$SECONDS; timeout 400 "$@" > "$T/$n.txt" 2>&1; echo "$? $((SECONDS-t0))s $n" >> $T/all.log; }
slot() { while [ "$(jobs -rp | wc -l)" -ge 3 ]; do wait -n; done; }
rm -f out/counts_*.json out/load_*.json out/gpu_*_run*.json out/gpu_*_final.json; rm -rf out/motion/*/after_* 
for w in before after; do for s in 0,1,2,3 4,5,6 7,8,9; do slot; job c_${w}_2_$s node counts.mjs $w 2 $s "" _p${s:0:1} & done; for q in 0 4; do for s in 0,2 4,8; do slot; job c_${w}_${q}_$s node counts.mjs $w $q $s "" _p${s:0:1} & done; done; done



wait; ./views.sh
for a in "after" "after port"; do slot; job "taps_${a// /_}" node taps.mjs $a & slot; job "tl_${a// /_}" node touchlook.mjs $a & done; slot; job alloc_after node alloc.mjs after 6 &
cd ../game; T=../bench/out/t; for t in "input.mjs" "input.mjs port" quality.mjs sprites.mjs lut.mjs "lap.mjs" "lap.mjs idle" ride.mjs skirt.mjs color.mjs "reactions.mjs 0 3" "reactions.mjs 1 3" "reactions.mjs 2 3"; do slot; job "test_${t// /_}" node tests/$t & done; wait; cd ../bench; T=out/t; job matrix_after node matrix.mjs after; job matrix_before node matrix.mjs before
echo 数と画と検査おわり >> $T/all.log
for r in 1 2 3; do for w in before after; do job load_${w}_$r node load.mjs $w; cp out/load_$w.json out/load_${w}_$r.json; done; done; rm -f $T/gpuall.txt; ./gpuall.sh; echo 全部おわり >> $T/all.log
