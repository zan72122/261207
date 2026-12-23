#!/bin/bash
# 複数案を並列検証（同時3本の順番待ちは slot.sh）。使い方: verify_all.sh <出力フォルダ> <名前=html>...
D=$(cd "$(dirname "$0")" && pwd); O=$1; shift; mkdir -p "$O"
for it in "$@"; do n=${it%%=*}; f=${it#*=}; ( "$D/verify" "$f" "$O/$n" > "$O/$n.txt" 2>&1; echo "$n: $(tail -1 "$O/$n.txt")  $(grep '^NG' "$O/$n.txt" | cut -c1-160 | tr '\n' ' ')" ) & done; wait
