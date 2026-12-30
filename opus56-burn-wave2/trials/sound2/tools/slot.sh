#!/bin/bash
# ブラウザを使う作業の順番待ち。同時に3つまで。時間を測る時は --alone で1つだけにする
# 例: tools/slot.sh node tools/shot.mjs ...   /   tools/slot.sh --alone node measure/cost.mjs
D=/tmp/claude-0/s/034418429988/scratchpad/slots; mkdir -p $D
if [ "$1" = "--alone" ]; then shift; exec 7>$D/1 8>$D/2 9>$D/3; flock 7; flock 8; flock 9; "$@"; exit $?; fi
while :; do for i in 1 2 3; do exec 9>$D/$i; if flock -n 9; then "$@"; exit $?; fi; exec 9>&-; done; sleep 0.5; done
