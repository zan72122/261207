#!/bin/bash
# Work on one sector in isolation:  scripts/sector.sh R1_west [palace options]
#   compiles sectors/R1_west/*.cpp into a plug-in when it changed, loads the engine + grammar/ + R0_world + that sector only.
#   Renders queue on one lock (4 cores are shared by everybody); --check runs without the lock.
cd "$(dirname "$0")/.."; S=$1; shift; D=sectors/$S; mkdir -p build wip/$S; PL=()
if ls $D/*.cpp >/dev/null 2>&1; then SO=build/plug_$S.so; new=0; for f in $D/*.cpp $D/*.h src/grammar/asset.h src/amplify/shapes.h; do [ -e "$f" ] && [ "$f" -nt $SO ] && new=1; done
  if [ $new = 1 ]; then rm -f build/plug_$S.*.o; for f in $D/*.cpp; do timeout 170 g++ -std=c++20 -O2 -march=native -ffast-math -fno-finite-math-only -fPIC -Isrc -Isrc/grammar -Isrc/amplify -Isrc/core -c "$f" -o build/plug_$S.$(basename "$f" .cpp).o || exit 3; done; g++ -shared build/plug_$S.*.o -o $SO.tmp && mv $SO.tmp $SO || exit 3; fi; PL=(--plug $SO); fi
case " $* " in *" --check "*) exec timeout 100 build/palace_base --only $S "${PL[@]}" "$@";; esac
exec flock -w 900 build/render.lock timeout ${T:-85} build/palace_base --only $S "${PL[@]}" --detail ${DET:-.6} "$@"
