#!/bin/zsh
# plain (non-Blender) run with Blender's bundled Python: geometry growth only
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
export PYTHONPATH="$ROOT/scripts:$ROOT/ext/pylib" NUMBA_CACHE_DIR="$ROOT/cache/coral/numba"
exec nice -n 5 /Applications/Blender.app/Contents/Resources/5.1/python/bin/python3.13 "$@"
