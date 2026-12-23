#!/bin/bash
# 前後比較の一覧画像：bash tools/evidence.sh <改修版の撮影フォルダ> <出力フォルダ>  上段＝原作（_tmp/base2）、下段＝改修版。同じ場面・同じコマ番号
cd "$(dirname "$0")/.."; N=$1; O=$2; mkdir -p $O; T=$(mktemp -d)
mk(){ s=$1; shift; w=${W:-400}; a=(); for v in _tmp/base2 $N; do for f in "$@"; do a+=("$v/$s/frames/f$(printf %04d $f).jpg"); done; done; timeout 50 montage "${a[@]}" -tile "$#"x2 -geometry ${w}x+3+3 -background '#222' -quality 80 $O/$s.jpg; }
mk s01 6 16 28 42 56 & mk s02 5 7 9 12 25 & mk s03 8 15 26 32 45 & mk s04 7 15 30 38 45 & wait
mk s05 8 14 20 26 40 & mk s06 8 14 22 32 45 & mk s07 8 20 40 60 85 & mk s08 3 10 17 30 70 & wait
W=240 mk s10 4 12 20 28 40 55 & mk s11 5 10 30 45 65 & mk s12 5 10 18 26 40 & mk s09 8 16 25 40 60 & wait; rm -rf $T; ls -la $O | awk '{print $5,$9}'
