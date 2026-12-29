#!/usr/bin/env bash
# まっさらな複製から dist/ を作り直す。必要なもの: Node 20 以上（npm ci が three と esbuild を取得）
set -euo pipefail
cd "$(dirname "$0")"
npm ci --no-audit --no-fund
mkdir -p build dist
node tools/build_deer.mjs            # 鹿の造形（SDF → 三角形 → 骨の重み・毛流れ）
node tools/measure.mjs               # 歩行の実測 → data/gait_measure.json
node tools/bundle.mjs                # dist/index.html, dist/compare.html（1ファイル完結）
