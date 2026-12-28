#!/bin/bash
# serve.sh [RES] — pilot を常駐させる（work/run を作業場所にする）。前のものが居れば先に止める
H="$(cd "$(dirname "$0")/.." && pwd)";Q="$H/work/q";mkdir -p "$Q";if [ -f "$H/work/pid" ]&&kill -0 "$(cat "$H/work/pid")" 2>/dev/null;then touch "$Q/stop";for i in $(seq 60);do kill -0 "$(cat "$H/work/pid")" 2>/dev/null||break;sleep .5;done;fi
rm -f "$Q/stop" "$Q/recompose";cd "$H/work/run";nohup ./build/pilot --res "${1:-4096}" --serve ../q ${2:---tex ../tex} > ../run.log 2>&1 & echo $! > "$H/work/pid"
