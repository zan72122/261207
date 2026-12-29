#!/bin/bash
# 姫の形を作り直す：ANNY=基準人体の置き場（CC0）
cd "$(dirname "$0")/..";ANNY=${ANNY:-/tmp/claude-0/s/203338049523/scratchpad/anny/x/anny/data} python3 -W ignore princess/make.py assets/princess.bin 2>&1 | tail -1 | cut -c1-120
