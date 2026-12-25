#!/usr/bin/env bash
# 町の変換を最初から通す(約4分)。各段は WORK に途中結果を残すので、途中からも走らせられる: ./run_world.sh cull bake pack
cd "$(dirname "$0")"; PY=${PY:-/opt/mi3/bin/python}; A=${*:-structs mats reduce ground cull lights bake pack}
for s in $A; do echo "== $s"; timeout 400 $PY $s.py || exit 1; done
