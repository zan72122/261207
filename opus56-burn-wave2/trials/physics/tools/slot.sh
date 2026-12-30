#!/bin/bash
# CPU 4コアを大人数で分け合うための順番待ち。重い処理は必ず `tools/slot.sh <コマンド>` で包む（同時3本まで）。
# 時間計測は `QUIET=1 tools/slot.sh <コマンド>`（4本分すべてを取り、他が止まっている間だけ走る。全員を待たせるので乱発しない）。
D=/tmp/ballpool-slots; mkdir -p $D
if [ -n "$QUIET" ]; then exec 7>$D/q 3>$D/3 4>$D/0 5>$D/1 6>$D/2; flock 7; flock 3; flock 4; flock 5; flock 6; "$@" 3>&- 4>&- 5>&- 6>&- 7>&-; exit $?; fi
exec 7>$D/q; flock -s 7; flock -u 7
while :; do for n in 0 1 2; do exec 8>$D/$n; if flock -n 8; then "$@" 8>&- 7>&-; exit $?; fi; done; sleep 0.3; done
