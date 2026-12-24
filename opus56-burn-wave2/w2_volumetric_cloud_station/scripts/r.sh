#!/bin/bash
# 背景実行ラッパ: scripts/r.sh <logname> <args...>  （timeout 必須）
L=out/log_$1.txt; shift; mkdir -p out; ( time timeout ${TMO:-600} ${BIN:-build/station} "$@" ) > $L 2>&1; echo "exit $?" >> $L
