#!/bin/sh
# 試作版を play/ に組み立てる。 three と esbuild は node_modules か $DEPS から読む
set -e; cd "$(dirname "$0")/.."
DEPS="${DEPS:-./node_modules}"
node tools/pack.mjs >/dev/null
NODE_PATH="$DEPS" "$DEPS/.bin/esbuild" src/game/main.js --bundle --minify --format=iife --target=safari15 --legal-comments=eof --outfile=play/game.js --log-level=warning
wc -c play/*
