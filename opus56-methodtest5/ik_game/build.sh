#!/usr/bin/env bash
# まっさらな複製から dist/（index.html・game.js・assets/）を作り直す。必要なもの: Node 20 以上（npm ci が three・esbuild・sharp を取得）
# dist/ は HTTP で配信して開く（file:// では素材を読めない）。手元で遊ぶ： node tools/serve.cjs 8080
# ./build.sh          … 造形とテクスチャ → 歩行の数値検査 → dist/ へまとめる
# ./build.sh --check  … さらに意味マップの検査・保存の検査・自動プレイを実ブラウザで行う（Playwright が必要）
set -euo pipefail
cd "$(dirname "$0")"
npm ci --no-audit --no-fund
mkdir -p build dist data
# 造形とテクスチャを並べて焼く（どれも互いに頼らない）
pids=(); run() { "$@" & pids+=($!); }
run node tools/bake_deer.mjs        # 鹿（こじかも同じ骨組み）
run node tools/bake_princess.mjs    # ちいさなプリンセス
run node tools/bake_friends.mjs     # うさぎ・ことり
for t in turf soil bed bark rock; do run node tools/bake_tex.mjs "$t"; done   # 草地・道・川底・木の肌・石
for p in "${pids[@]}"; do wait "$p"; done
node tools/walktest.mjs data/walktest.json     # 足のずれ・めり込み・1フレームの計算時間
node tools/bundle.mjs                          # dist/（外への通信なし。合計およそ 6.5 MB）
if [ "${1:-}" = "--check" ]; then
  node tools/meaning_check.cjs                 # 意味マップと実装の一致 → MEANING_MAP.md, data/meaning_check.json
  node tools/kidtest.cjs                       # 子どもの触り方（割り込み・でたらめ・見える物だけ）
  node tools/quality_test.mjs                    # 画質の自動調整（速さの違う端末をまねる）
  node tools/save_check.cjs                    # 保存と再開
  node tools/playtest.cjs .tmp 1500            # 朝から次の朝まで、指の操作だけで一周
fi
