# PROGRESS — キラキラ ほうせき ほり（手法探索 第6ラウンド：ボロノイ破砕）

- 作業ブランチ：`claude/jolly-carson-kbte1q`／作業フォルダ：`opus56-methodtest6/voronoi_game/`
- 締切：2026-12-30 22:00 JST。PR は作らない

## 記録（JST）
- 15:47 開始。過去ラウンドのブランチを読み、流儀（`window.__game`、`semantics.json`、独立した監査役、OKLCH）を確認
- 15:55 WORLDVIEW.md を実装より先に作成
- 16:02 破砕の計算（`src/core/voronoi.js`）が動作。破片の体積の合計と元の岩の差は 3.3×10⁻⁷（100通り、破片4,625個）
- 16:05 描画の土台（影・HDR・にじみ・岩の中のしま模様）が動作
- 16:10 **所有者の決定によりサブエージェント15体を同時に使う**。取り決めを `CONTRACT.md` に作成。世界観の適合判断・統合・品質確認は本体が行う

## サブエージェントの分担（第1陣：制作と実測。2026-12-30 16:12 起動）
| # | 担当 | 成果物 | 検収 |
|---|---|---|---|
| 1 | 音（合成音・静かな音楽・連鎖の音階） | `src/game/audio.js` | |
| 2 | 住人のシマエナガ（形・羽毛・動き） | `src/gfx/bird.js` | |
| 3 | 門とボロノイのステンドグラス、道に落ちる色の光 | `src/gfx/gate.js` | |
| 4 | ボロノイのモザイクの道 | `src/gfx/path.js` | |
| 5 | 段階1 ひだまりの谷（地形・草・花） | `src/gfx/stage1.js` | |
| 6 | 段階2 みずべの谷（水・滝・水中の光） | `src/gfx/stage2.js` | |
| 7 | 段階3 ひかりのほらあな（壁・水晶・光の柱） | `src/gfx/stage3.js` | |
| 8 | 宝石（カットと、中を通る光の計算） | `src/gfx/gems.js` | |
| 9 | 金のつち・粉・きらめき・軌跡 | `src/gfx/fx.js`・`src/gfx/hammer.js` | |
| 10 | 空・雲・遠い山 | `src/gfx/sky.js` | |
| 11 | 岩の質感3種・晶洞の水晶・ひびの光 | `src/gfx/minerals.js`・`textures.js` | |
| 12 | 実測1：破片数ごとの生成・転送・フレーム時間、iPad で開く計測ページ | `bench/q1/`・`docs/method_q1.md` | |
| 13 | 実測2：事前計算とその場計算の比較、裏方スレッド | `src/worker.js`・`bench/q2/`・`docs/method_q2.md` | |
| 14 | 実測3：衝突計算の省き方と転がりの質、物理の安定 | `src/core/physics.js`・`bench/q3/`・`docs/method_q3.md` | |
| 15 | 意味マップの道具と、自動で遊ぶ試験 | `tools/semantics.mjs`・`tools/play.mjs`・`SEMANTIC_MAP.md` | |
