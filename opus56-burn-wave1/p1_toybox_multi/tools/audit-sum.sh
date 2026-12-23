#!/bin/bash
# audit-all.sh の結果を1部屋1行にまとめる:  bash tools/audit-sum.sh 出力先
for i in "$1"/*.txt; do n=$(basename $i .txt); echo "$n 触り方 $(grep -cE '^  OK' $i)/12 | $(grep -cE '^(合格)' $i)合格 | $(grep -E '^(OK|NG) .. [0-9]+秒ぶん' $i | sed -E 's/推移\[[^]]*\]//' | cut -c1-62) | 雑 $(grep -oE '"sp":[0-9]+' $i | head -1) | 思い出 $(grep '思い出' $i | cut -c1-2) | 塗り $(grep 塗り残し $i | cut -c1-2) | $(grep 'お手本の連続' $i | grep -oE '^..|間隔最長[0-9]+秒|最大[0-9]+回・[0-9]+秒|お手本なし最長[0-9.]+秒' | tr '\n' ' ') | $(grep コマ描いた $i | cut -c1-150)"; grep -E '^(NG|  NG|  注意|不合格)|時間切れ|Error' $i | cut -c1-240; done
