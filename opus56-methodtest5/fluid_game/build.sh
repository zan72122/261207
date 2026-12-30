#!/bin/bash
# build.sh        : rebuild dist/ from a clean clone: solver (WebAssembly), valley, princess, animals, baked light, textures, page. ../fluid must be next to this folder
# build.sh --page : only the page and the semantic map (seconds)
# build.sh --test : after the build, play the game by itself in headless Chromium and check the semantic map (minutes; needs Playwright)
# needs: bash, clang++ with wasm32 target and wasm-ld, g++ (AVX2), python >= 3.11 with venv, node >= 20, network for pip/npm. the result goes to dist/ (or $OUT)
set -euo pipefail; cd "$(dirname "$0")"; MODE=${1:-}; W=$PWD/work; OUT=${OUT:-dist}; T0=$SECONDS; say(){ echo "[$((SECONDS-T0))s] $*"; }; mkdir -p "$W" "$OUT/data"
say "1/5 tools"; [ -d node_modules/three ] || npm ci --no-audit --no-fund --loglevel=error
if [ "$MODE" != --page ]; then
  if [ -z "${PYENV:-}" ]; then [ -x "$W/venv/bin/python" ] || { python3 -m venv "$W/venv"; "$W/venv/bin/pip" install -q -r requirements.txt; }; . "$W/venv/bin/activate"; else . "$PYENV/bin/activate"; fi
  say "2/5 solver"; tools/wasm.sh "$OUT/data/water.wasm" > /dev/null
  say "3/5 textures"; PYTHONPATH=../fluid/model python ../fluid/model/textures.py "$OUT/data/detail.webp" > /dev/null
  say "4/5 valley, figures, baked light"; OUT=$OUT tools/geo.sh "${SPP:-32}" | tail -1
fi
say "5/5 page and semantic map"; OUT=$OUT tools/dev.sh; node tools/semantic_doc.mjs; du -sh "$OUT"
if [ "$MODE" = --test ]; then node tools/check_map.mjs; node tools/robust.mjs; node tools/play.mjs work/play; fi
say done
