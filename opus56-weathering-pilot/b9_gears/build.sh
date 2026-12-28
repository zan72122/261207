#!/bin/bash
# build.sh — 依存の用意 → B9 の取り出し（固定コミット）→ コンパイル → 焼き込み → dist/ の作成
#   ./build.sh            : 3D ビューワーと静止画比較ページまで（shots/ は既存の PNG を使う）
#   ./build.sh shots      : shots/ の Before／After も描き直す（4コアで約60分）
#   RES=2048 ./build.sh   : 小さく試す
set -euo pipefail
cd "$(dirname "$0")"; H=$PWD; RES=${RES:-4096}; REV=d24b8736fb7b6b07ce4f7c5d7c5a404ce5b5aae8; SRC=opus56-burn-wave2/w2_clockwork_garden
mkdir -p cache third_party work/run/cache dist/data
echo "== 依存"
need=(); for p in ninja-build cmake libembree-dev libtbb-dev zlib1g-dev nlohmann-json3-dev; do dpkg -s "$p" >/dev/null 2>&1 || need+=("$p"); done
if [ ${#need[@]} -gt 0 ]; then S=""; [ "$(id -u)" = 0 ] || S=sudo; $S apt-get update -qq; $S apt-get install -y -qq "${need[@]}"; fi
if [ ! -e third_party/oidn/lib/libOpenImageDenoise.so ]; then curl -fsSL -o third_party/oidn.tgz https://github.com/RenderKit/oidn/releases/download/v2.3.3/oidn-2.3.3.x86_64.linux.tar.gz; mkdir -p third_party/oidn; tar xzf third_party/oidn.tgz -C third_party/oidn --strip-components=1; rm third_party/oidn.tgz; fi
if [ ! -x third_party/esbuild ]; then T=$(mktemp -d); (cd "$T"; npm pack three@0.188.0 @esbuild/linux-x64@0.25.0 --silent >/dev/null; mkdir t e; tar xzf three-*.tgz -C t; tar xzf esbuild-*.tgz -C e); mkdir -p third_party/node_modules; rm -rf third_party/node_modules/three; cp -r "$T/t/package" third_party/node_modules/three; cp "$T/e/package/bin/esbuild" third_party/esbuild; rm -rf "$T"; fi
python3 -c "import numpy,PIL.features as f;assert f.check('avif')" 2>/dev/null || pip install -q numpy 'pillow>=11.3'
echo "== B9 の取り出し（$REV。原版は読むだけ）"
if [ ! -e cache/b9/src/main.cpp ]; then
  mkdir -p cache/b9; G="$(git rev-parse --show-toplevel)"
  if ! GIT_NO_LAZY_FETCH=1 git -C "$G" cat-file -e "$REV:$SRC" 2>/dev/null; then  # 手元に無ければ、別フォルダへ必要な分だけ取る（作業中のリポジトリには触れない）
    [ -d cache/b9repo ] || git clone -q --filter=blob:none --no-checkout --single-branch --branch claude/kind-ride-fl794g "$(git remote get-url origin)" cache/b9repo; G=$H/cache/b9repo; fi
  git -C "$G" archive "$REV" "$SRC" | tar x -C cache/b9 --strip-components=2; fi
echo "== コンパイル"
cmake -G Ninja -S . -B build >/dev/null; ninja -C build | tail -1
for l in zones data; do ln -sfn "$H/cache/b9/$l" work/run/$l; done; ln -sfn "$H/build" work/run/build
echo "== 形状の一致・焼き込み・書き出し（$RES²）"
(cd work/run && ./build/pilot --res "$RES" --check ../../data/geometry_check.txt --save-sets ../../cache/sets_$RES.bin --tex ../tex --viewer ../viewer) > work/bake.log 2>&1 || { tail -5 work/bake.log; echo "焼き込みに失敗しました（work/bake.log）"; exit 1; }
grep -E "^set |written" work/bake.log; tail -1 data/geometry_check.txt; tail -1 data/geometry_check.txt | grep -q "不一致 0" || { echo "形状が Before と一致しません"; exit 1; }
if [ "${1:-}" = shots ]; then scripts/shots.sh "$RES"; fi
echo "== dist/"
NODE_PATH=third_party/node_modules third_party/esbuild viewer/main.js --bundle --minify --legal-comments=eof --format=iife --outfile=dist/viewer.js --log-level=warning
cp viewer/index.html dist/index.html; python3 scripts/pack_viewer.py work/viewer work/tex dist/data 2048; python3 scripts/make_compare.py
du -sh dist; echo "完了：dist/index.html をブラウザで開いてください（サーバー不要）"
