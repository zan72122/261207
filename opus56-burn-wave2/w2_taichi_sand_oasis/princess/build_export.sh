#!/usr/bin/env bash
# 人物の書き出し器を作る。B4 の人物コードは同じリポジトリの枝から取る（要 libembree-dev libtbb-dev zlib1g-dev nlohmann-json3-dev）
set -euo pipefail
source "$(dirname "$0")/../env.sh"
B4="${B4_DIR:-/tmp/claude-0/s/033024070295/scratchpad/b4/opus56-burn-wave1/b4_breeding_face_harbor}"  # git worktree of origin/claude/amazing-dijkstra-z2qf7y
O="$W2_CACHE/pbuild"; mkdir -p "$O"; cd "$O"
F="-std=c++20 -O3 -march=native -ffast-math -fno-finite-math-only -DNDEBUG -I$B4/src"
for f in geom human face hair ornaments jewels; do [ -f $f.o ] && [ $f.o -nt "$B4/src/$f.cpp" ] || echo "$B4/src/$f.cpp $f.o"; done > todo
[ -f export.o ] && [ export.o -nt "$W2_ROOT/princess/export.cpp" ] || echo "$W2_ROOT/princess/export.cpp export.o" >> todo
[ -s todo ] && xargs -P 4 -L 1 bash -c 'g++ '"$F"' -c "$0" -o "$1"' < todo
g++ *.o -lembree4 -ltbb -lz -o pexport
ln -sfn "$B4/data" data; ln -sfn "$B4/params" params
