#!/usr/bin/env bash
# usage: run_all.sh <s11_snowflake_ball source dir>   (needs scripts/fetch_deps.sh done there, libmeshoptimizer-dev, numpy, pillow, npm)
set -euo pipefail
T=$(cd "$(dirname "$0")" && pwd); D="$T/.."; SRC=$(cd "$1" && pwd)
"$T/build_export.sh" "$SRC" "$D/work"
(cd "$D/work" && DATA="$SRC/data" ./export)
(cd "$T" && npm install --silent)
python3 "$T/pack.py" "$D/work" "$D/work/raw.glb"
"$T/node_modules/.bin/gltfpack" -i "$D/work/raw.glb" -o "$D/scene.glb" -cc -kn -km -ke -vpf -vc 10
node "$T/validate.mjs"
