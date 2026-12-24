#!/usr/bin/env bash
# 使い方: bash build_export.sh <作業用ディレクトリ> [spp]
# Ubuntu 24.04: apt-get install cmake g++ libembree-dev libtbb-dev zlib1g-dev nlohmann-json3-dev libmeshoptimizer-dev
#               pip install numpy pillow meshoptimizer
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; repo="$(git -C "$here" rev-parse --show-toplevel)"
work="$(mkdir -p "$1" && cd "$1" && pwd)"; spp="${2:-48}"
git -C "$repo" fetch -q origin claude/eager-bell-oheywc
git -C "$repo" archive FETCH_HEAD opus56-cpp-series/s06_mermaid_beach | tar x -C "$work"
src="$work/opus56-cpp-series/s06_mermaid_beach"
cmake -S "$here" -B "$work/build" -DSRCDIR="$src" >/dev/null
cmake --build "$work/build" -j
(cd "$src" && "$work/build/export_scene" "$work/out" "$spp")
python3 "$here/pack.py" "$work/out" "$here/.."
