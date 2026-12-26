#!/bin/bash
# 人体の寸法の出所：MakeHuman / MPFB2 の基準人体（CC0）。PyPI の anny==0.6.2 に同梱されている物を取り出す。
set -e; cd "$(dirname "$0")"; W=build/witness; [ -f $W/anny/data/mpfb2/3dobjs/base.obj ] && exit 0
mkdir -p $W/dl; pip download --no-deps -d $W/dl anny==0.6.2 >/dev/null
python3 -I - $W <<'P'
import zipfile, glob, sys
w = sys.argv[1]; z = zipfile.ZipFile(glob.glob(w + '/dl/anny-*.whl')[0]); keep = ['anny/data/mpfb2/' + k for k in ('targets/', '3dobjs', 'rigs/standard', 'mesh_metadata', 'LICENSE', 'textures')] + ['anny/data/faceunits01']
for n in z.namelist():
    if n.startswith(tuple(keep)) and '_images' not in n and '..' not in n: z.extract(n, w)
P
rm -rf $W/dl; echo "基準人体を取り出した: $W"
