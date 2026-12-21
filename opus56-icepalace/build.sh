#!/usr/bin/env bash
# 使い方: ./build.sh          … dist/index.html を生成（assets/ は焼き込み済みを使用）
#         ./build.sh assets   … C++/Python で assets/ を焼き直してから生成
set -euo pipefail; cd "$(dirname "$0")"
[ -d node_modules/three ] || npm ci --silent
if [ "${1:-}" = assets ]; then ./tools/bake_all.sh; fi
node tools/bundle.mjs
