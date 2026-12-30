#!/bin/bash
# dev.sh : rebuild only the code (game + water worker) into ${OUT:-dist}
set -e; cd "$(dirname "$0")/.."; O=${OUT:-dist}; npx esbuild web/src/main.js --bundle --format=esm --minify --target=safari16 --loader:.json=json --outfile=$O/app.js --log-level=warning; npx esbuild web/src/sim.worker.js --minify --target=safari16 --outfile=$O/sim.worker.js --log-level=warning; cp web/index.html $O/; cp semantic_map.json $O/data/ 2>/dev/null || true
