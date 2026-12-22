#!/bin/bash
# ローカルBlender（ヘッドレス、Mesa llvmpipe）。使い方: bl.sh script.py [引数...]
# 同居している別の制作を守るため、同時に1本だけ・低優先度・メモリ不足時は自分が先に落ちる設定で動かす
R=/home/hatch/workspace/opus56-vm-nightforest
export LD_LIBRARY_PATH=$R/tmp/egl/usr/lib/x86_64-linux-gnu
export __EGL_VENDOR_LIBRARY_FILENAMES=$R/tmp/egl/usr/share/glvnd/egl_vendor.d/50_mesa.json
export LIBGL_ALWAYS_SOFTWARE=1 PYTHONDONTWRITEBYTECODE=1 OMP_NUM_THREADS=3
S=$1; shift
exec flock $R/tmp/blender.lock nice -n 8 choom -n 900 -- ~/blender-5.2.0/blender -b --factory-startup -t 3 --python-exit-code 9 --python-expr "import sys; sys.path.insert(0, \"$R/scripts\"); sys.dont_write_bytecode = True" -P "$S" -- "$@"
