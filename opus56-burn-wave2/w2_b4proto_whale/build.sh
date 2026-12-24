#!/bin/sh
# build.sh — GAME: the folder w2_game_b4_harbor (only read), NM: node_modules with three 0.188, esbuild, meshoptimizer, WORK: a scratch folder
set -e; cd "$(dirname "$0")"; : "${GAME:?}" "${NM:?}" "${WORK:?}"; mkdir -p "$WORK" dist
node tools/whale_mesh.mjs "$NM" "$WORK/whale.bin" 22000 & node tools/town_data.mjs "$GAME/dist" "$WORK/town.json" "$NM" & wait
node tools/build.mjs "$NM" "$GAME/dist" "$WORK" dist/index.html
