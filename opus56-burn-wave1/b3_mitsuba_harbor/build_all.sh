#!/usr/bin/env bash
# 再現手順: ./build_all.sh  → build/*.pkl を生成。描画は render/shoot.py と render/develop.py
set -e; cd "$(dirname "$0")"; mkdir -p build cache shots wip/{street,town,harbor,farshore,mountains,princess}
PY=${PY:-/opt/mi3/bin/python}
if [ ! -x "$PY" ]; then python3 -m venv /opt/mi3; /opt/mi3/bin/pip install mitsuba==3.10.0 pyoidn==2.5.1.0 numpy scipy opencv-python-headless scikit-image mapbox_earcut matplotlib numba; fi
# 山の地形: 浸食は並列計算で実行ごとに結果が少し違う(平均1.4m)ため、監査した地形を同梱して使う。RELIEF=1 で作り直すと似た別の山になる
if [ "${RELIEF:-0}" = 1 ]; then "$PY" districts/mountains/relief.py; else cp districts/mountains/relief_baked.npz build/mountains_h.npz; fi
"$PY" districts/mountains/sky.py   # 空の画像を計算
# 順番に意味がある: mountains は他区画の家を避けて木を置き、princess は street の路面の高さを読む
for d in street town harbor farshore mountains princess; do echo "== $d"; "$PY" districts/$d/build.py $([ $d = harbor ] && echo all); done
"$PY" districts/mountains/overlap.py
"$PY" -m core.snowfall
