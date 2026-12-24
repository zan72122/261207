#!/bin/bash
# 再現：まっさらな複製から、証人の取得 → Rust 核 → 地形と集光模様 → 姫 → 6区画 → 下見 まで一気に通す。
#   ./build.sh            全部     ./build.sh person|world|check   一部だけ
#   本番の8枚： for v in 1_wide 2_wide_no_princess …; do python3 tools/final.py add $v 32 4; python3 tools/final.py dev $v; done
set -e -o pipefail; cd "$(dirname "$0")"; mkdir -p cache out shots; W=${1:-all}
run() { local n=$1; shift; local t=$(date +%s); if timeout 900 "$@" > "out/build_$n.log" 2>&1; then echo "  ok  $n $(( $(date +%s) - t ))s"; else echo "  失敗 $n（out/build_$n.log）"; tail -3 "out/build_$n.log"; return 1; fi; }
all() { local r=0; for p in "$@"; do wait "$p" || r=1; done; return $r; }
if [ $W = all ]; then
  python3 -c "import numpy, scipy, numba, PIL, pyoidn" 2>/dev/null || run pip pip install numpy scipy numba pillow pyoidn==2.5.1.0
  [ -d witness/anny/data ] || run witness ./get_witness.sh
  run rust bash -c "cd core && cargo build --release"
fi
if [ $W = all ] || [ $W = person ]; then
  run regions python3 forge/regions.py
  run eye python3 forge/eye.py & a=$!; run skin python3 forge/skin.py & b=$!; all $a $b
  run facehair python3 forge/facehair.py & a=$!; (run drape python3 forge/dress.py drape && run sew python3 forge/dress.py sew) & b=$!; run hair python3 forge/hair.py 1.0 & c=$!; run jewel python3 forge/jewel.py & d=$!; all $a $b $c $d
fi
if [ $W = all ] || [ $W = world ]; then
  run terrain python3 world/layout.py
  run caustic python3 -c "import sys; sys.path[:0] = ['.', 'world']; from amp import *; caustic()"
  run swell python3 world/swell.py
  # 海が先（他の区画の生成物は読まず、保存済みの「他区画が使う床と空間の表」occ/touch/solid/seam.npz だけを読む）→ S1・S3・S4・S5 は海底と岩の実物へ光線を撃って載せる → S2 は最後（蛤が埋もれないかを、ほかの全区画の実物で検査する）。
  # 区画の配置を大きく変えた時だけ python3 world/s6_sea/occupy.py solid seam で表を作り直す
  run s6_sea python3 world/s6_sea/gen.py
  ls -d world/s[1345]_*/ | xargs -P 3 -I{} bash -c 't=$(date +%s); d={}; n=$(basename $d); if timeout 900 python3 ${d}gen.py > out/build_$n.log 2>&1; then echo "  ok  $n $(( $(date +%s) - t ))s"; else echo "  失敗 $n"; tail -3 out/build_$n.log; exit 1; fi'
  run s2_corridor python3 world/s2_corridor/gen.py
fi
TSUMUGI_TIMEOUT=300 run preview python3 tools/view.py wide --princess 1 --w 640 --h 400 --spp 4 --threads 4 --out rebuild_wide
python3 - <<'P'
import json, glob
print('区画 | 固有(M) | 配置 | 見かけ(M) | MB'); T = [0, 0, 0, 0]
for f in sorted(glob.glob('cache/s?.json')): s = json.load(open(f))['stats']; v = [s['uniq'] / 1e6, s['inst'], s['shown'] / 1e6, s['mb']]; T = [a + b for a, b in zip(T, v)]; print(s['sector'], '| %.2f | %d | %.0f | %.0f' % tuple(v))
print('計 | %.2f | %d | %.0f | %.0f' % tuple(T))
P
