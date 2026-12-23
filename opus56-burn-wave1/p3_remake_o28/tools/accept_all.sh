#!/bin/bash
# 合格検査を2組ずつ並行：bash tools/accept_all.sh <html> <出力先>
export LC_ALL=C.UTF-8; cd "$(dirname "$0")/.."; f=$1; o=$2; mkdir -p $o
timeout 170 node tools/accept.cjs --file $f --only G1,G3,G5,G7 --out $o/a > $o/a.txt 2>&1 & timeout 170 node tools/accept.cjs --file $f --only G2,G4,G6,G8 --out $o/b > $o/b.txt 2>&1 & wait
grep -hv '^合格' $o/a.txt $o/b.txt | sort -k2,2 -s > $o/all.txt; cat $o/all.txt; echo "合格 $(grep -c '^○' $o/all.txt) / $(grep -c '^[○×]' $o/all.txt)"
