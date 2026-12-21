#!/usr/bin/env bash
# 資産の焼き直し一式（C++ビルド時ツール → 造形・GI/AO → 梱包）。独立なものは並列に走らせる
set -euo pipefail; cd "$(dirname "$0")/.."; mkdir -p build/raw assets
CXX="clang++ -O3 -march=native -ffast-math -pthread -std=c++17"
$CXX native/hall.cpp -o build/hall & $CXX native/sculpt.cpp -o build/sculpt & $CXX native/ao.cpp -o build/ao & wait
./tools/wasm.sh
build/hall 56; python3 tools/pack_hall.py
build/sculpt 1.12; python3 tools/pack_sculpt.py
python3 tools/princess_skin.py | tail -1; python3 tools/hair.py | tail -1; python3 tools/dress.py | tail -1; python3 tools/ao_princess.py | tail -1; python3 tools/pack_princess.py
