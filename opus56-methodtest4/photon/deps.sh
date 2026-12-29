#!/usr/bin/env bash
# 部品の取得（work/ に置く。リポジトリには入れない）
#  - Embree 4.4.1（Apache-2.0, conda-forge）: 光線と形の交差だけに使う
#  - Open Image Denoise（Apache-2.0, PyPI pyoidn に同梱）: 仕上げの粒均しだけに使う
#  - MakeHuman/MPFB2 基準人体（CC0, PyPI anny 0.6.2 に同梱）: 人体の寸法の出発点
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p work/dl work/embree work/oidn work/body
C=https://conda.anaconda.org/conda-forge/linux-64
get(){ [ -s "work/dl/$1" ] || curl -sfL "$2/$1" -o "work/dl/$1"; }
python3 -c 'import numpy,scipy,numba,PIL' 2>/dev/null || pip install -q numpy scipy numba pillow
python3 -c 'import zstandard' 2>/dev/null || pip install -q zstandard
get embree-4.4.1-ha751380_0.conda $C & get tbb-2022.3.0-hb700be7_2.conda $C & wait
# tbb が要る hwloc は使わない（自前のスレッドで回すため、Embree の構築だけが TBB を使う）
[ -s work/dl/pyoidn.ok ] || { pip download -q --no-deps pyoidn==2.5.1.0 -d work/dl && touch work/dl/pyoidn.ok; } &
[ -s work/dl/anny.ok ] || { pip download -q --no-deps anny==0.6.2 -d work/dl && touch work/dl/anny.ok; } &
wait
python3 - <<'P'
import zipfile,io,tarfile,zstandard,os,glob
def conda(f,out):
    z=zipfile.ZipFile(f)
    for n in z.namelist():
        if n.startswith('pkg-'):
            d=zstandard.ZstdDecompressor().stream_reader(io.BytesIO(z.read(n)))
            tarfile.open(fileobj=io.BytesIO(d.read())).extractall(out,filter='data')
for f in glob.glob('work/dl/*.conda'): conda(f,'work/embree')
z=zipfile.ZipFile(glob.glob('work/dl/pyoidn*.whl')[0]); [z.extract(n,'work/oidn') for n in z.namelist()]
z=zipfile.ZipFile(glob.glob('work/dl/anny*.whl')[0]); [z.extract(n,'work/body') for n in z.namelist() if 'mpfb2' in n or 'faceunits' in n]
P
ls work/embree/lib | head -20
