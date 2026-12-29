#!/bin/bash
# quick rebuild of the viewer only
cd "$(dirname "$0")/.."; npx esbuild web/src/main.js --bundle --format=esm --minify --target=safari16 --outfile=${OUT:-dist}/app.js --log-level=warning && cp web/index.html ${OUT:-dist}/
