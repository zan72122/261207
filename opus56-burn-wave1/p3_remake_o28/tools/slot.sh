#!/bin/bash
# 同時に動く描画プロセスを4つまでに抑える順番待ち
while :; do for i in 0 1 2 3; do exec 9>"/tmp/p3slot$i"; if flock -n 9; then "$@"; r=$?; flock -u 9; exit $r; fi; done; sleep .4; done
