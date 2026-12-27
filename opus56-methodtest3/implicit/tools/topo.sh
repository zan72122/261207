#!/bin/bash
# 全部品の位相検査：開いた辺（箱の面の上／内側）・3枚以上が共有する辺・つながりの数。tools/topo.sh [部品,...] [倍率]
cd "$(dirname "$0")/../core"; P=(); [ -n "$1" ] && P=(--only "$1"); CHK=1 ./target/release/implicit mesh "${P[@]}" --q ${2:-1} --seq 2>&1 | grep -A2 -E "^CHK .* (raw|simplified):" | python3 -c '
import sys,re
c=None
for l in sys.stdin:
    m=re.match(r"CHK (\S+) (\S+): tris (\d+) open (\d+) nonmanifold (\d+) comps (\d+)",l)
    if m: c=m.groups(); continue
    m=re.search(r"box-face (\d+) inside (\d+)",l)
    if m and c: print(f"{c[0]:26s} {c[1]:10s} tris {int(c[2]):>8} 開いた辺 箱の面 {m[1]:>5} 内側 {m[2]:>5} 非多様体 {c[4]:>5} 塊 {c[5]:>6}"); c=None
'
