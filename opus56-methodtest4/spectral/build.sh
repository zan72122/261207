#!/usr/bin/env bash
# プリズムと宝石の小部屋とプリンセス — 一括ビルド
#   ./build.sh            : コンパイル → シーン生成 → 低画質で全カット → dist-quick/ (十数分)
#   ./build.sh full       : 納品画質(4コアで約5時間半)。塊ごとに保存し、中断しても続きから再開する
#   ./build.sh verify     : 検証(プリズム解析解・薄膜・炉試験・色票・肌色) 約1分
#   ./build.sh viewer     : dist/ のビューワーだけ作り直す
set -euo pipefail; cd "$(dirname "$0")"; mode=${1:-quick}
PY=${PYTHON:-python3}
need(){ command -v "$1" >/dev/null || { echo "必要: $1"; exit 1; }; }
need g++; "$PY" -c 'import numpy,scipy,cv2,PIL' 2>/dev/null || { echo "必要: pip install -r requirements.txt"; exit 1; }
[ -f /usr/include/embree4/rtcore.h ] || [ -n "${EMBREE:-}" ] || { echo "必要: apt-get install libembree-dev libtbb-dev"; exit 1; }
INC=${EMBREE:+-I$EMBREE/include}; LIB=${EMBREE:+-L$EMBREE/lib -Wl,-rpath,$EMBREE/lib}
compile(){ mkdir -p build out; if [ ! -x build/spectral ] || [ -n "$(find src -newer build/spectral)" ]; then echo "== コンパイル"; g++ -std=c++20 -O3 -march=x86-64-v3 -mfma -fno-math-errno -fno-trapping-math -w ${INC:-} -o build/spectral src/render.cpp ${LIB:-} -lembree4 -lpthread; fi; }
scene(){ echo "== シーン生成"; "$PY" scene/build.py hi "$1" | tail -1; }
case $mode in
 quick) compile; scene 40000; "$PY" tools/final.py render --q 0.1 --scale 0.4 --dir out/quick; for m in rgb nodisp; do "$PY" tools/final.py render prism wall dia film oil gems --mode $m --q 0.12 --scale 0.4 --dir out/quick; done; "$PY" tools/final.py post --dir out/quick; "$PY" tools/viewer.py --src out/quick --out dist-quick;;
 full) compile; scene 110000; "$PY" tools/final.py render; "$PY" tools/final.py render --mode rgb; "$PY" tools/final.py render prism wall dia gems --mode nodisp; "$PY" tools/final.py post; "$PY" tools/viewer.py --src out/final --out dist;;
 verify) compile; "$PY" tools/verify.py;;
 viewer) "$PY" tools/viewer.py --src out/final --out dist;;
 *) sed -n 2,7p "$0"; exit 1;;
esac
echo "== 完了 ($mode)"
