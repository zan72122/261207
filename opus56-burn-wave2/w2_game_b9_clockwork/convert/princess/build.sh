#!/bin/bash
# 姫の素材を元作品から作り直す。使い方: build.sh 元作品のフォルダ 作業フォルダ node_modules [OIDN_ROOT]
# 元作品は読むだけ。写しに最小の変更（patch_hero.py）を当て、pexport で書き出し、pack.mjs と tex.py で dist/assets/princess へ詰める
set -e
H=$(cd "$(dirname "$0")" && pwd); O=$(cd "$1" && pwd); mkdir -p "$2"; T=$(cd "$2" && pwd); NM=$(cd "$3" && pwd); export B9_CONVERT=$(dirname "$H")
if [ ! -d "$T/tree" ]; then
  cp -r "$O" "$T/tree"; rm -rf "$T/tree/build"; python3 "$H/patch_hero.py" "$T/tree"; cat "$H/pexport.cmake" >> "$T/tree/CMakeLists.txt"
  cmake -S "$T/tree" -B "$T/tree/build" -DCMAKE_BUILD_TYPE=Release ${4:+-DOIDN_ROOT="$4"}
fi
nice -n 10 cmake --build "$T/tree/build" -j2 --target pexport
(cd "$T/tree" && nice -n 10 ./build/pexport "$T/out" --threads 2 --detail 0.7 --tex 1)
D="$H/../../dist/assets/princess"; mkdir -p "$D"; node "$H/pack.mjs" "$T/out" "$D" "$NM"; python3 -I "$H/tex.py" "$T/out" "$D"
