#!/bin/bash
# 使い方：slot.sh <上限秒> <命令…>   画面を描く命令の順番待ち（この機械で同時に4本まで）。待ち時間は上限秒に数えない
L=$1; shift; D=/tmp/claude-0/s/424984452208/scratchpad/w/slots; mkdir -p $D; T0=$SECONDS
while :; do for i in 1 2 3 4; do exec 9>$D/$i; if flock -n 9; then W=$((SECONDS-T0)); timeout $L "$@" 9>&-; R=$?; echo "[slot] 待ち ${W}秒 実行 $((SECONDS-T0-W))秒 終了 $R"; exit $R; fi; done; sleep 0.$((RANDOM%8+2)); done
