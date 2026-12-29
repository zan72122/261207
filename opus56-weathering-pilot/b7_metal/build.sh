#!/bin/bash
# build.sh — 原版（コミット 830d213a）を取り出し、金属のウェザリングだけを差し込んで dist/index.html を組む。原版のフォルダには書き込まない
set -euo pipefail; cd "$(dirname "$0")"
REF=830d213ade7d5a92b03506a561a6dc04a4fcea29; SRC=opus56-burn-wave2/w2_demoscene_clocktower; O=cache/w2_demoscene_clocktower
if [ ! -d $O/src ]; then
  git cat-file -e $REF 2>/dev/null || git fetch --depth 1 origin claude/intelligent-dijkstra-ol0ts3
  mkdir -p cache; (cd "$(git rev-parse --show-toplevel)" && git archive $REF $SRC/src $SRC/tools $SRC/dist $SRC/package.json) | tar x -C cache --strip-components=1
fi
[ -d $O/node_modules ] || (cd $O && npm install --no-audit --no-fund --silent)
# 原版の再現: 同じ手順で組んだ物が、原版の配布物と1バイトも違わないこと
(cd $O && node tools/build.mjs --out=../orig_rebuild.html >/dev/null); cmp cache/orig_rebuild.html $O/dist/index.html && echo "原版の再ビルド: 1バイトも違わない"
node tools/prepare.mjs
mkdir -p dist data; node work/tree/tools/build.mjs --out="$PWD/dist/index.html"
node work/tree/tools/build.mjs --dev --zones= --out="$PWD/work/plaza.html"        # 検証用（広場だけ・層の切り替えつき）
node tools/capacity.mjs | tee data/capacity.txt
node tools/viewer.mjs
