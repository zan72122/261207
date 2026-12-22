#!/bin/bash
# ビルドが通ったときだけ次へ進む
o=$(timeout 115 zig build "$@" 2>&1); r=$?
echo "$o" | grep -E "error:" | sort -u | head -8
exit $r
