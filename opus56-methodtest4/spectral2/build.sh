#!/usr/bin/env bash
# オパールと真珠の宝物庫とプリンセス — 一括ビルド(隣の ../spectral/ = 第1題材のソースをそのまま使う)
#   ./build.sh            : コンパイル → シーン生成 → 低画質で全カット → dist-quick/
#   ./build.sh full       : 納品画質。塊ごとに保存し、中断しても続きから再開する
#   ./build.sh verify     : 検証(多層膜の別解法・文献値・BSDF の相反性と白い炉) 結果は out/verify.txt
#   ./build.sh viewer     : dist/ のビューワーだけ作り直す
set -euo pipefail; cd "$(dirname "$0")"; mode=${1:-quick}; PY=${PYTHON:-python3}
need(){ command -v "$1" >/dev/null || { echo "必要: $1"; exit 1; }; }
need g++; need patch; [ -d ../spectral/src ] || { echo "必要: 隣のフォルダ ../spectral(第1題材)"; exit 1; }
"$PY" -c 'import numpy,scipy,cv2,PIL' 2>/dev/null || { echo "必要: pip install -r requirements.txt"; exit 1; }
[ -f /usr/include/embree4/rtcore.h ] || [ -n "${EMBREE:-}" ] || { echo "必要: apt-get install libembree-dev libtbb-dev"; exit 1; }
INC=${EMBREE:+-I$EMBREE/include}; LIB=${EMBREE:+-L$EMBREE/lib -Wl,-rpath,$EMBREE/lib}; F="-std=c++20 -O3 -march=x86-64-v3 -mfma -w ${INC:-}"; L="${LIB:-} -lembree4 -lpthread"
compile(){ mkdir -p build out; if [ ! -x build/spectral2 ] || [ -n "$(find ../spectral/src src tools/*.cpp -newer build/spectral2)" ]; then echo "== コンパイル(第1題材のソースに差分 src/theme2.patch と src/struct_color.h を足す)"; rm -rf build/src; cp -r ../spectral/src build/src; (cd build/src && patch -s -p2 < ../../src/theme2.patch); cp src/struct_color.h build/src/
  g++ $F -o build/contact tools/contact.cpp $L; g++ $F -o build/dump_tab tools/dump_tab.cpp $L; g++ $F -o build/test_bsdf tools/test_bsdf.cpp $L; g++ $F -fno-math-errno -fno-trapping-math -o build/spectral2 build/src/render.cpp $L; fi; }
scene(){ echo "== シーン生成"; "$PY" scene/build.py lo "$1" | tail -1; }
RGB="main hand egg tray pearls shell"
finish(){ rm -rf dist out/chk; "$PY" tools/viewer.py --src out/final --out dist; mkdir -p out/chk; cp out/final/*_spec.png out/chk/; rm -f out/chk/orb*
  { echo; echo "== 納品画の影の範囲の色(tools/check_shadow.py)"; for c in main chest dress shell tray hand pearls; do echo -n "$c "; "$PY" tools/check_shadow.py out/chk/${c}_spec.png out/final/$c.ct; done
    echo; echo "== 納品画の色の約束(../spectral/tools/check_color.py)"; "$PY" ../spectral/tools/check_color.py out/chk; } >> dist/verify.txt; }
case $mode in
 quick) compile; ./build/dump_tab; scene 40000; "$PY" tools/final.py render --q 0.08 --scale 0.4 --dir out/quick; "$PY" tools/final.py render $RGB --mode rgb --q 0.12 --scale 0.4 --dir out/quick; "$PY" tools/final.py post --dir out/quick; "$PY" tools/viewer.py --src out/quick --out dist-quick;;
 full) compile; ./build/dump_tab; scene 90000; "$PY" tools/final.py render; "$PY" tools/final.py render $RGB --mode rgb; "$PY" tools/orbit.py render --spp 40; "$PY" tools/final.py post; P3=1 "$PY" tools/final.py post; "$PY" tools/orbit.py post; finish;;
 verify) compile; ./build/dump_tab; { "$PY" tools/check_struct.py out .055 140; ./build/test_bsdf; } | tee out/verify.txt;;
 viewer) [ -f out/t_opal.bin ] || { compile; ./build/dump_tab; }; finish;;
 *) sed -n 2,7p "$0"; exit 1;;
esac
echo "== 完了 ($mode)"
