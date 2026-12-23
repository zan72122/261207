#!/usr/bin/env bash
# 再現手順: ./build_all.sh  → build/*.pkl を生成。描画は render/shoot.py と render/develop.py
set -e; cd "$(dirname "$0")"; mkdir -p build cache shots wip
PY=${PY:-/opt/mi3/bin/python}
if [ ! -x "$PY" ]; then python3 -m venv /opt/mi3; /opt/mi3/bin/pip install mitsuba==3.10.0 pyoidn==2.5.1.0 numpy scipy opencv-python-headless scikit-image mapbox_earcut matplotlib numba; fi
"$PY" districts/mountains/relief.py; "$PY" districts/mountains/sky.py   # 地形と空(他の区画も読む)
# 順番に意味がある: mountains は他区画の家を避けて木を置き、princess は street の路面の高さを読む
for d in street town harbor farshore mountains princess; do echo "== $d"; "$PY" districts/$d/build.py $([ $d = harbor ] && echo all); done
"$PY" districts/mountains/overlap.py
"$PY" -m core.snowfall
