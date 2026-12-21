#!/usr/bin/env bash
# 髪・ドレス → AO → 梱包（素体 skin.pkl は princess_skin.py が作る）
set -e; cd "$(dirname "$0")/.."; python3 tools/hair.py | tail -2; python3 tools/dress.py >/dev/null; python3 tools/ao_princess.py | tail -1; python3 tools/pack_princess.py; ./build.sh
