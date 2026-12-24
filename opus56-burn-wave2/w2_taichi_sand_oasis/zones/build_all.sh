#!/bin/bash
# 全区画を同じ種から組み直す（地形の後、描画の前に実行）。約2分
cd "$(dirname "$0")/.."; source env.sh; mkdir -p cache/build
ls zones | grep '^z[0-9]' | xargs -P ${1:-3} -I{} sh -c 'timeout 400 $W2_VENV/bin/python -m zones.{}.build > cache/build/{}.log 2>&1 && echo "{} ok" || echo "{} 失敗"'
$W2_VENV/bin/python -m core.semantics; $W2_VENV/bin/python -m core.check_sem; $W2_VENV/bin/python -m core.check_place | grep -v "足元"; $W2_VENV/bin/python -m core.quota
