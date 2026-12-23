#!/bin/bash
# ブラウザを使う処理を同時3本までに絞る（4コアのマシンを過負荷にしない）。使い方: slot.sh <秒> <コマンド...>
T=$1; shift
L=${P2_LOCKDIR:-/tmp/p2_slots}; mkdir -p "$L"
while :; do
  for i in 1 2 3; do
    exec 9>"$L/s$i"
    if flock -n 9; then timeout -k 5 "$T" "$@"; exit $?; fi
    exec 9>&-
  done
  sleep 0.4
done
