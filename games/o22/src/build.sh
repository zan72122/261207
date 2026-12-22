#!/bin/sh
# 使い方: TOOL=<three と esbuild を入れた node_modules の親> sh build.sh
set -e
cd "$(dirname "$0")"
TOOL="${TOOL:-/tmp/o22-tool}"
[ -d "$TOOL/node_modules/three" ] || { mkdir -p "$TOOL"; (cd "$TOOL" && npm init -y >/dev/null && npm i three@0.188.0 esbuild); }
NODE_PATH="$TOOL/node_modules" "$TOOL/node_modules/.bin/esbuild" main.js --bundle --minify --format=iife --target=safari15 --charset=utf8 --legal-comments=inline --outfile="$TOOL/bundle.js" --log-level=warning
node -e '
const fs=require("fs");let js=fs.readFileSync(process.argv[1],"utf8").replace(/<\/script/gi,"<\\/script");
const t=fs.readFileSync("shell.html","utf8");
fs.writeFileSync("../index.html",t.split("/*BUNDLE*/").join(js));
console.log("index.html",fs.statSync("../index.html").size);' "$TOOL/bundle.js"
