# PROGRESS — trials/physics（Matter.js＋Proton 方式の検証、『たまる たまる ボールプール』）

STATUS: IN PROGRESS ／ 締切 2026-12-30 22:00 JST

## 記録
- 15:47 開始。第三者コードは取得も実行もしない方針を確認（設計の知識だけを使い自作。描画も素の WebGL2）
- 16:00 物理エンジン `src/physics.js` 初版。600個が安定して積み上がり、眠りの3方式（なし／Matter式／補強版）を切り替え可能に
- 16:00 起こし漏れ試験 `test/q2.mjs` 初版。Matter式そのままでは「中の物が消える」で300個中 平均72個が宙に残る等を確認（正式値は TRIAL.md）
- 16:05 所有者の決定によりサブエージェント15個の並行体制へ。部品間の約束を `CONTRACT.md` に固定

## 停止規則の運用（6項目）
1. 監査・批評は最大3回 2. S0・S1ゼロの回で終了、合格後の確認修正はしない 3. 最高点が3回連続未更新なら最良世代で凍結 4. 悪化したら最良世代に戻し打ち切り 5. S2以下は既知の制限として記録 6. 停止の判断は実装者の外（批評は制作に関わらない別エージェント、継続／停止は `pdca/judge.mjs` が点数と件数だけから機械的に決める）

## 第1陣（部品制作・15個同時）の担当と成果物
| # | 担当 | 成果物 | 検収 |
|---|---|---|---|
| 1 | 物理の仕上げと問い2の実測（起こし漏れ・深いめり込み） | `src/physics.js` `test/q2.mjs` `results/q2-*.json` `results/q2.md` | |
| 2 | WebGL2 描画の土台（座標系・スプライト束ね・文脈消失） | `src/gl.js` | |
| 3 | 溜まる物の質感と顔（玉・星・ハート・たまご） | `src/bodies.js` | |
| 4 | Proton方式の粒子エンジンと粒子描画 | `src/particles.js` `src/particlepass.js` `test/particles.mjs` | |
| 5 | 粒子の演出15種 | `src/fx.js` | |
| 6 | 場面0 あさの のはら | `src/scenes/s0.js` | |
| 7 | 場面1 ゆうやけの にじ | `src/scenes/s1.js` | |
| 8 | 場面2 よぞらと オーロラ | `src/scenes/s2.js` | |
| 9 | 場面3 おつきさまと 星の海 | `src/scenes/s3.js` | |
| 10 | 水槽・絵の目盛り・栓 | `src/tank.js` | |
| 11 | おともだち4種の造形と動き | `src/friend.js` | |
| 12 | くも（降らせ役）と手本の手 | `src/cloud.js` | |
| 13 | 合成音（効果音15種と段階別の音楽） | `src/audio.js` `test/audio.mjs` | |
| 14 | 遊びの規則（段階・連鎖・誘爆・満杯・やり直し） | `src/game.js` `test/game.mjs` | |
| 15 | 単一ファイル化と自動遊び試験・撮影台本 | `build.mjs` `test/play.mjs` `test/shots.mjs` | |
