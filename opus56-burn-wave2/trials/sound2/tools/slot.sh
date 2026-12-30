#!/bin/bash
# ブラウザを使う作業の順番待ち。同時に6つまで。時間を測る時は --alone で1つだけにする
# 例: tools/slot.sh node tools/shot.mjs ...   /   tools/slot.sh --alone node measure/cost.mjs
D=/tmp/claude-0/s/034418429988/scratchpad/slots; mkdir -p $D; N="1 2 3 4 5 6"
if [ "$1" = "--alone" ]; then
  shift; exec 20>$D/gate; flock 20
  # 全部が空く瞬間を待つ。60秒待ってもだめなら、空いた所から順に押さえる
  for ((w = 0; w < 200; w++)); do
    ok=1; for i in $N; do eval "exec 3$i>$D/$i"; flock -n 3$i || { ok=0; break; }; done
    [ $ok = 1 ] && { "$@"; exit $?; }
    for i in $N; do eval "exec 3$i>&-"; done; sleep 0.3
  done
  for i in $N; do eval "exec 3$i>$D/$i"; flock 3$i; done; "$@"; exit $?
fi
while :; do for i in $N; do exec 9>$D/$i; if flock -n 9; then "$@"; exit $?; fi; exec 9>&-; done; sleep 0.4; done
