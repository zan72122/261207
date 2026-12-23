#!/bin/bash
# 解剖の証人（MakeHuman/MPFB2 の基準人体・CC0）と OIDN を取得する。描画や造形の主体ではなく、寸法の出所として使う。
set -e; cd "$(dirname "$0")"; mkdir -p witness/dl
pip download --no-deps -d witness/dl anny==0.6.2 >/dev/null
(cd witness && python3 -I -c "
import zipfile,glob
z=zipfile.ZipFile(glob.glob('dl/anny-*.whl')[0])
for n in z.namelist():
    if n.startswith(('anny/data/mpfb2/targets/','anny/data/mpfb2/3dobjs','anny/data/mpfb2/rigs/standard','anny/data/mpfb2/mesh_metadata','anny/data/mpfb2/LICENSE','anny/data/mpfb2/textures','anny/data/faceunits01')) and '_images' not in n: z.extract(n,'.')
")
rm -rf witness/dl; pip install numpy scipy numba pillow pyoidn==2.5.1.0 >/dev/null; ls witness/anny/data
