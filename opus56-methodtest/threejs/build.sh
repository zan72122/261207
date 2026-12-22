#!/bin/sh
cd "$(dirname "$0")" && mkdir -p dist && npx esbuild src/main.js --bundle --format=iife --outfile=dist/bundle.js --log-level=warning --supported:dynamic-import=false "$@"
