#!/usr/bin/env bash
# まっさらな複製から dist/ を作る。 使い方: ./build.sh        全部を計算し直す（4 コアで約 6 分）
#                                        ./build.sh --bake 名前...  一部だけ（flock bird land mill plants perch clouds princess）
# 要る物: node 20+、python3.12+、clang（wasm32 を出せる版。lld 付き）
set -euo pipefail; cd "$(dirname "$0")"; mkdir -p work
PY=${PYTHON:-python3}
$PY - <<'P' || { [ -d .venv ] || python3 -m venv .venv; PY=.venv/bin/python; $PY -m pip -q install -r requirements.txt; }
import numpy,scipy,trimesh,numba,rtree,embreex,PIL
P
[ -d node_modules/three ] || npm ci --no-audit --no-fund
W=(flock bird land mill plants perch clouds princess); if [ "${1:-}" = --bake ]; then shift; W=("$@"); fi
run(){ local t=$SECONDS; case $1 in
  flock) bash tools/wasm.sh;; princess) $PY princess/make.py --cloth --hair;; land) $PY geo/land.py;; *) $PY geo/$1.py;; esac > work/$1.log 2>&1 || { echo "失敗: $1"; tail -20 work/$1.log; return 1; }; echo "$1 $((SECONDS-t)) 秒"; }
for w in "${W[@]}"; do run "$w"; done
node tools/dist.mjs
echo '見る: npx --yes serve dist  または  python3 -m http.server -d dist 8000'
