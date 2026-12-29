#!/usr/bin/env bash
# 姫の形を全部作る。まっさらな複製から、これ一本で work/princess/ へ書き出す（4 コアで 5〜8 分）。
# 要るもの: g++（OpenMP）、python3、ネット（PyPI から numpy/scipy/pillow と CC0 の素体）。出力先は PRINCESS_WORK で変えられる。
set -euo pipefail; cd "$(dirname "$0")"
export PRINCESS_WORK=${PRINCESS_WORK:-$(cd ../.. && pwd)/work/princess}; mkdir -p "$PRINCESS_WORK"/{cache,bin,dl}
PRINCESS_WORK=$(cd "$PRINCESS_WORK" && pwd); export OMP_NUM_THREADS=${OMP_NUM_THREADS:-2}
python3 -c 'import numpy,scipy,PIL' 2>/dev/null || python3 -m pip install -q numpy scipy pillow || python3 -m pip install -q --break-system-packages numpy scipy pillow
D=$PRINCESS_WORK/dl
if [ ! -d "$D/body/anny/data/mpfb2/targets" ]; then # 素体と形のねらい（MakeHuman, CC0）
  rm -rf "$D/whl"; mkdir -p "$D/whl" "$D/body"; python3 -m pip download -q --no-deps --only-binary :all: -d "$D/whl" anny==0.6.2
  python3 -I - "$D/whl" "$D/body" <<'P'
import sys,glob,zipfile
z=zipfile.ZipFile(glob.glob(sys.argv[1]+'/anny-*.whl')[0]); n=[x for x in z.namelist() if x.startswith('anny/data/') and '..' not in x]; z.extractall(sys.argv[2],n); print('素体',len(n),'個')
P
fi
./make_bin.sh; "$PRINCESS_WORK/bin/rockgrid" "$PRINCESS_WORK/cache/rock.bin"
N="nice -n 10 python3"
$N body.py          # 姿勢・肌・目・手の当たり
$N cloth.py         # 裾・胴衣・帯・袖
$N dress.py         # 布の網とレース、隠れた肌を捨てる
$N hair.py          # 髪・眉・睫毛
$N adorn.py         # 宝冠・刺繍・花
ls -l "$PRINCESS_WORK"/*.msh "$PRINCESS_WORK"/*.crv | awk '{print $5,$9}'
