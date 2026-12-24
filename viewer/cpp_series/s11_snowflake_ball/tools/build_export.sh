#!/usr/bin/env bash
# usage: build_export.sh <path to s11_snowflake_ball sources (read only)> <work dir>
set -euo pipefail
T=$(cd "$(dirname "$0")" && pwd); SRC=$(cd "$1" && pwd); mkdir -p "$2"; W=$(cd "$2" && pwd)
sed 's/^int main(/int original_main(/' "$SRC/src/main.cpp" > "$W/main_nomain.inc"
F="-std=c++20 -O3 -march=native -ffast-math -fno-finite-math-only -DNDEBUG -I$W -I$SRC/src -DHAVE_OIDN -I$SRC/third_party/oidn/include"
mkdir -p "$W/obj"
for f in "$SRC"/src/*.cpp; do n=$(basename "$f" .cpp); [[ $n == main || $n == render || $n == post || $n == gown ]] && continue
  [[ -f "$W/obj/$n.o" ]] || echo "g++ $F -c $f -o $W/obj/$n.o"; done | xargs -r -P4 -I{} sh -c '{}'
g++ $F "$T/export_scene.cpp" "$W"/obj/*.o -lembree4 -ltbb -lz -lmeshoptimizer "$SRC/third_party/oidn/lib/libOpenImageDenoise.so" -Wl,-rpath,"$SRC/third_party/oidn/lib" -o "$W/export"
