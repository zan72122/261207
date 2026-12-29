#!/usr/bin/env bash
# まっさらな複製から dist/ までを作り直す。
#   ./build.sh quick   粗い版（粒間 5 cm）で端から端まで。4 コアで 15〜20 分
#   ./build.sh full    納品と同じ細かさ（粒間 2 cm、約 110 万粒）。4 コアで 3 時間前後
#   ./build.sh dist    計算ずみの work/ から dist/ だけを束ね直す（1 分）
#   ./build.sh stills  dist/ をブラウザで開いて納品画と比較画を撮る
# 要るもの: g++（C++20・OpenMP。AVX-512 が無ければ AVX2 で動く）、python3、node 18 以上。stills だけ playwright＋Chromium
# 済んだ段は work/ に印（.ok）が残り、次からは飛ばす。やり直すときは印か work/ を消す
set -euo pipefail; cd "$(dirname "$0")"; MODE=${1:-quick}; Q=$MODE; W=${WORK:-work}/$([ "$MODE" = quick ] && echo quick || echo full); B=${WORK:-work}/bin; PR=${WORK:-work}/princess; mkdir -p "$W" "$B"
export OMP_NUM_THREADS=${OMP_NUM_THREADS:-$(nproc)}
# 待っている糸を回し続けない。他の仕事と CPU を分け合うと、これが無いだけで 8 倍遅くなる（実測）
export OMP_WAIT_POLICY=passive GOMP_SPINCOUNT=1000
say(){ printf '\n== %s（%s）\n' "$1" "$(date +%H:%M:%S)"; }
step(){ local n=$1; shift; if [ -f "$W/$n.ok" ]; then echo "済み: $n"; return; fi; say "$n"; "$@"; touch "$W/$n.ok"; }
M=third_party/meshoptimizer; MO="$M/simplifier.cpp $M/vertexcodec.cpp $M/indexcodec.cpp $M/vcacheoptimizer.cpp $M/vfetchoptimizer.cpp $M/allocator.cpp $M/indexgenerator.cpp"
CC="g++ -O3 -march=native -ffast-math -fopenmp -std=c++20 -w"
compile(){ $CC src/validate.cpp -o "$B/validate" & $CC src/sim.cpp -o "$B/sim" & $CC src/sim_hand.cpp -o "$B/sim_hand" & wait; $CC src/surface.cpp $MO -o "$B/surface" & $CC src/build_scene.cpp $MO -o "$B/build_scene" & $CC src/drop.cpp -o "$B/drop" & wait; }
if [ "$MODE" = quick ]; then DX0=.05; DX=.05; T0=8; T1=0; SPLIT=; GRID=375; N=70; BL=14; ERR=.003; QS=0; HDX=.006; HT=.9; HN=44; HB=8; HE=.0003
else DX0=.04; DX=.02; T0=8; T1=2.6; SPLIT=split; GRID=200; N=70; BL=14; ERR=.0030; QS=1; HDX=.004; HT=1.0; HN=44; HB=8; HE=.00018; fi
princess(){ [ -f "$PR/V.ok" ] && return; PRINCESS_WORK="$PWD/$PR" bash geo/princess/make.sh; touch "$PR/V.ok"; }
scene(){ "$B/build_scene" "$W/scene" "$PR" q=$QS; }
waterA(){ "$B/sim" $DX0 $T0 "$W/A0"; if [ -n "$SPLIT" ]; then "$B/sim" $DX $T1 "$W/A" resume="$W/A0/state.bin" split; else mkdir -p "$W/A"; cp "$W/A0/state.bin" "$W/A0"/wall_* "$W/A/"; fi; "$B/sim" $DX 99 "$W/A" resume="$W/A/state.bin" rec=$((N+BL+2)) phase=14; }
surfA(){ "$B/surface" "$W/A" "$W/wA" "$(ls "$W"/A/wall_*.bin | head -1)" N=$N B=$BL cell=.75 err=$ERR; node tools/parts.mjs "$W/A" "$W/wA" "$W/wA/parts" every=$([ "$MODE" = quick ] && echo 1 || echo 12) step=2; }
waterB(){ "$B/sim_hand" $HDX $HT "$W/B" "$PR/hand_col.msh"; "$B/sim_hand" $HDX 99 "$W/B" "$PR/hand_col.msh" resume="$W/B/state.bin" rec=$((HN+HB+2)) fps=30; }
surfB(){ "$B/surface" "$W/B" "$W/wB" "$W/B/wall_25.bin" N=$HN B=$HB cell=.6 err=$HE mg=.012; }
bundle(){ say "束ねる"; node tools/dist.mjs "$W/scene" "$W/wA" dist "$W/wB"; }
if [ "$MODE" = dist ]; then bundle; exit; fi
if [ "$MODE" = stills ]; then bash tools/stills.sh; exit; fi
step compile compile; step validate "$B/validate"; step princess princess; step scene scene; step waterA waterA; step surfA surfA; step waterB waterB; step surfB surfB; bundle; say "できあがり dist/index.html"
