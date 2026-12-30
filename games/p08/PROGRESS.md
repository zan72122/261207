> **【優先度判定 2026-12-30 16:32 JST】判定：完了見込み（17:00 JST ごろまでに最終コミット）。**
> 根拠：本番ページは起動し、部品は住人の模型を除いて納品済み、意味マップの件数照合は一致118・不一致0、実測の道具は通っている。
> 残り：住人の取り込み → 通し試験と S0/S1 の修正 → 本計測と METHOD.md → 静止画6枚以上 → 公開用ビルド → 最終コミット。
> 新しい作業・拡充・サブエージェントの追加はしない。16:50 の時点で通し試験が通っていなければ「見切り中断」に切り替え、再開手順をここに書く。

# PROGRESS — p08『月夜の港町と姫』

締切 2026-12-30 22:00 JST。時刻は JST。

- 15:48 着手。リポジトリと既存作（opus56-icepalace の TECH.md、c84〜c90）を確認
- 15:52 WORLDVIEW.md を先に確定。方式を決定：地形と建物は Python で生成 → 自作 C++ レイトレーサで月・空・灯りを別々の層に焼き込み → Three.js（自作シェーダ）で合成
- 16:00 テクスチャ12種と町の生成器（tools/geo.py, gen_world.py）ができた。静的 59万三角形・灯り257・窓465
- 16:02 所有者の決定を受領：サブエージェント15体を同時に使い、残りの作業を通して維持する。先に共通契約 docs/CONTRACT.md を固めてから起動する
- 16:08 共通契約 docs/CONTRACT.md・遊びの正本 docs/DESIGN.md・共有シェーダ・撮影ツールを確定し、サブエージェント15体を同時に起動

## サブエージェントの担当と成果物（第1波）
検収は本体が行う。「検収」欄は取り込んだ時刻。

| # | 担当 | 成果物 | 検収 |
|---|---|---|---|
| 1 | 焼き込みレイトレーサ | tools/bake.cpp, tools/pack_world.py, tools/bake_all.sh, assets/world.bin, lmA, lmB | 16:36 |
| 2 | 町の実行時描画（濡れた石・窓の内側・綱の灯り） | src/world.js | 16:36 |
| 3 | 動的影の仕組み（混成／全動的／なし） | src/shadows.js | 16:21 |
| 4 | 海・月の道・水面の映り | src/water.js | 16:36 |
| 5 | 空・月・雲とポスト処理 | src/sky.js, src/post.js, tools/gen_sky.py, assets/sky_*.jpg | 16:19 |
| 6 | 姫の造形とお礼の飾り7種 | tools/gen_princess.py, assets/princess.bin | 16:36 |
| 7 | 住人10人の造形 | tools/gen_residents.py, assets/residents.bin | 16:38 |
| 8 | 人の動き・肌・髪・布の描画 | src/character.js | 16:38 |
| 9 | ねこ3匹・かもめ6羽 | tools/gen_animals.py, assets/animals.bin, src/animals.js | 16:36 |
| 10 | 船・はね橋・戸・時計・レンズ | tools/gen_boats.py, assets/boats.bin, src/boats.js | 16:38 |
| 11 | 届けもの・しずく・灯籠・吹き出し | tools/gen_items.py, assets/items.bin, src/items.js | 16:36 |
| 12 | 遊びの進行・意味マップ・照合試験 | src/game.js, src/story.js, semantic_map.json, SEMANTIC_MAP.md, tools/check_map.mjs, tools/test_game.mjs | 16:38（照合118件一致） |
| 13 | 歩ける面・カメラ・指の操作 | tools/gen_nav.py, assets/nav.bin, src/nav.js, src/camera.js, src/input.js | 16:36 |
| 14 | 曲（舟歌6/8・6声部）・効果音・環境音 | src/audio.js | 16:38（組み込みのみ。耳では未確認） |
| 15 | 実測の道具と METHOD.md | tools/bench*.mjs, bench.html, src/bench.js, METHOD.md, bench/ | |

## 第2波（空いた枠に順に割り当て）
| # | 担当 | 成果物 | 検収 |
|---|---|---|---|
| 16 | iPad Safari 適合の点検と負荷の見積り | docs/IPAD.md, tools/lint_gl.mjs | 16:33（指摘4件を採用） |
| 17 | 本番ページの通しプレイ試験（素直な子・気ままな子・あわてる子） | tools/playthrough.mjs, docs/PLAYTEST.md | |

本体の担当：世界観の判断、町の造形（gen_world.py）、統合（engine.js, main.js, hud.js, index.html）、検収、最終の品質確認。

- 16:14 島の灯台守の戸口の地面を直し、町の造形を固定
- 16:19 空とポスト処理を検収（月・雲・水平線・灯りのにじみを目で確認）。第2波の割り当てを開始
- 16:21 動的影を検収（影の位置の一致率 0.95 以上、二重の暗さなし、町全体の全動的描画でしみなし）
- 16:24 町の細部を直し（時計塔の屋根裏、岬の波打ち際、もやい環、薄い壁）、町の造形を確定。最終の焼き込みは 16:30（2.75億光線）
- 16:32 所有者の指示を受領：30分以内に終えられるかを判定し、拡充を止める。判定は「完了見込み」。以後サブエージェントは追加しない。各担当には今ある形での納品を依頼した
- 16:33 iPad Safari の点検で出た S0 リスク1件（flat 変数）と S1 3件（再読込の繰り返し、手のひら判定、NaN の止め方）を直した
- 16:35 全部品が揃った最初の版を組み立て。本番ページが起動し、題名・段階1〜4の画面を目で確認
- 16:38 意味マップの照合を本番ページで実行：一致118・不一致0。静止画9枚を shots/ に保存
