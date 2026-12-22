#!/bin/sh
# 短い出力でビルド
zig build "$@" 2>&1 | grep -E "error:|\.bin:|panic|note:" | sort -u | head -${ZBL:-30}
