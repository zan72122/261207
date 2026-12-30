#!/usr/bin/env bash
# まっさらな複製から dist/index.html を作り直す。必要なもの: Node 20 以上（npm ci が three と esbuild を取得）
# ./build.sh          … 造形 → 歩行の数値検査 → 1ファイルにまとめる
# ./build.sh --check  … さらに意味マップの検査・保存の検査・自動プレイを実ブラウザで行う（Playwright が必要）
set -euo pipefail
cd "$(dirname "$0")"
npm ci --no-audit --no-fund
mkdir -p build dist data
node tools/bake_deer.mjs                       # 鹿（こじかも同じ骨組み）
node tools/bake_princess.mjs                   # ちいさなプリンセス
node tools/bake_friends.mjs                    # うさぎ・ことり
node tools/walktest.mjs data/walktest.json     # 足のずれ・めり込み・1フレームの計算時間
node tools/bundle.mjs                          # dist/index.html（1ファイル完結・通信なし）
if [ "${1:-}" = "--check" ]; then
  node tools/meaning_check.cjs                 # 意味マップと実装の一致 → MEANING_MAP.md, data/meaning_check.json
  node tools/save_check.cjs                    # 保存と再開
  node tools/playtest.cjs .tmp 1500            # 朝から次の朝まで、指の操作だけで一周
fi
