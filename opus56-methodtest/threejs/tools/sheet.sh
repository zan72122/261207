#!/bin/sh
# sheet.sh out.png a.png b.png ... : 横に並べる
o=$1; shift; n=$#; a=""; for f in "$@"; do a="$a -i $f"; done; ffmpeg -loglevel error -y $a -filter_complex "hstack=inputs=$n" $o
