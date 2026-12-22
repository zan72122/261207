#!/bin/sh
# 使い方: npm i three esbuild を実行したフォルダを第1引数に渡す → ../index.html を作る
set -e
SRC=$(cd "$(dirname "$0")" && pwd); NM=${1:?node_modules folder}
NODE_PATH="$NM/node_modules" "$NM/node_modules/.bin/esbuild" "$SRC/three-entry.js" --bundle --minify --format=iife --global-name=THREE --target=safari15 --legal-comments=none --outfile="$NM/three.iife.js"
node - "$SRC" "$NM/three.iife.js" <<'J'
const fs=require('fs'),[,,src,lib]=process.argv;
const three=fs.readFileSync(lib,'utf8').trim().replace(/<\/script/gi,'<\\/script');
const game=['1-core','2-garden','3-hourglass','4-life','5-sound','6-main'].map(f=>fs.readFileSync(`${src}/${f}.js`,'utf8')).join('\n');
const out=fs.readFileSync(`${src}/template.html`,'utf8').replace('/*@@THREE@@*/',()=>three).replace('/*@@GAME@@*/',()=>game).trimEnd();
fs.writeFileSync(`${src}/../index.html`,out); console.log('index.html',(out.length/1024|0)+'KB');
J
