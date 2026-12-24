#!/bin/sh
# 監査用の撮影：固定した版（critique/round<N>/build.html の元 = .tmp/audit<N>/index.html）をカメラ固定で撮る
#   sh tools/audit.sh <回> '[{"cam":{...}|"wide","sim":2,"dt":0.4,"out":"A_n1.png"}, ...]'   1回4枚まで
#   環境変数 W H（既定 1280 720） PR=1 で姫あり（既定は姫なし） PET 花びら枚数（既定 60000）
cd "$(dirname "$0")/.."; N=$1; D=.tmp/audit$N; mkdir -p "$D" "critique/round$N"; [ -f "$D/index.html" ] || cp dist/index.html "$D/index.html"
( flock 9; LIMIT=${LIMIT:-230} timeout 240 node tools/shot.cjs "$D" "{\"html\":\"$PWD/$D/index.html\",\"w\":${W:-1280},\"h\":${H:-720},\"q\":\"high\",\"princess\":${PR:-0},\"petals\":${PET:-60000}}" "$2" ) 9>.tmp/gpu.lock
python3 - "$D" "critique/round$N" "$2" <<'P'
import sys, json, os
from PIL import Image
d, o, shots = sys.argv[1:]
for s in json.loads(shots):
    p = os.path.join(d, s['out'])
    if os.path.exists(p): q = os.path.join(o, os.path.splitext(s['out'])[0] + '.jpg'); Image.open(p).convert('RGB').save(q, quality=88); print('->', q)
P
