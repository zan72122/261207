#!/bin/bash
# 元の作品を work/ に写し(元は変更しない)、形状を焼き直して GLB を作る。
# 必要: Zig 0.17.1、Python (numpy, scipy, pillow, meshoptimizer)。使い方: ZIG=/path/to/zig ./build.sh
set -e
here=$(cd "$(dirname "$0")" && pwd); ZIG=${ZIG:-zig}; W=$here/../work
rm -rf "$W/src_zig"; mkdir -p "$W/src_zig"
cp -r "$here/../../../opus56-methodtest2/zig/." "$W/src_zig/"
cd "$W/src_zig"
"$ZIG" build                                  # 形状 (zig-out/bake/*.bin)
cp "$here/bake_main.zig" src/main.zig
"$ZIG" build render                           # 焼き込み器
./zig-out/bin/icepalace dump 2> "$W/inst.txt"
python3 "$here/export.py" prep "$W"
./zig-out/bin/icepalace bake "$W/rays.bin" "$W/rad.bin" ${SPP:-48}
./zig-out/bin/icepalace bake "$W/rays_tex.bin" "$W/rad_tex.bin" ${SPP:-48}
python3 "$here/export.py" write "$W"
