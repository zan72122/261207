# 進み具合：手続き的音楽 Ditty の設計を『もりの おんがくかい』に組み込む

STATUS: RUNNING

- 枝：`claude/beautiful-einstein-shkvx4` ／ 締切：2026-12-30 22:00 JST
- Ditty は npm `@simpllyf/ditty@0.6.0`（GitHub `simpllyf/ditty`、MIT）。在りかは姉妹試行 `trials/audio`（枝 `claude/festive-knuth-knl7xn`）の設計書で分かった。npm の `ditty`（無印）は別のライブラリ
- 第三者のコードは読んだだけ。実行も流用もしていない

## 停止規則（着手前に固定）
監査は独立したエージェントが行い、続けるか止めるかも監査の結果だけで決まる。最大3回。S0・S1 がゼロの回で終了し、合格後の確認修正はしない。最高点が3回続けて更新されなければ最良の版で凍結。点が悪化したら最良の版に戻して終わり。S2 以下は既知の制限として記録する。

- S0＝動かない・鳴らない・進めない・禁止事項に触れる ／ S1＝依頼の条件を満たさない、または TRIAL.md の結論が変わる誤り ／ S2＝それ以外の軽いもの

## 結果を見る前に決めた合格の線
| 問い | 線 |
|---|---|
| 1. 変奏 | 「同じ曲の続き」＝その周が、ほかの23曲のどれよりも自分の1周目に近いこと。使う強さは、24曲の10周目までで 95% 以上がこれを満たすこと |
| 2. 容量と時間 | 音楽の仕組み全部で gzip 後 30KB 以内。1周の作曲は 5ミリ秒以内。最初の音が鳴る用意は 1秒以内 |
| 3. 重なり | 動物9匹＋連打でも、音の計算が実時間の 25% 以内、同時発音数は決めた上限以内 |

## 記録（日本時間）
- 15:46 着手。Ditty の在りかを探し、公開ソースを取得して読了
- 15:55 作曲部 `game/js/compose.js`。変奏の強さを0〜4の5段階で切り替えられる
- 16:02 音色 `tone.js`、演奏 `music.js`、森の背景 `world.js`、人形の道具とうさぎの手本 `puppet.js`
- 16:05 所有者の決定「サブエージェント15個を同時に使う」を受け、担当を15に分けて起動（下の表）

## サブエージェントの分担（第1陣、16:05〜）
取り込みは、本体が画面・数値・コードを確かめてから。
| # | 担当 | 成果物 | 検収 |
|---|---|---|---|
| 01 | くま（コントラバス）・たぬき（はらつづみ） | `game/js/animals_bass_drum.js` | |
| 02 | しか（角のハープ）・かえる（アコーディオン） | `game/js/animals_harp_acc.js` | |
| 03 | りす（どんぐりのマラカス）・ふくろう（オカリナ） | `game/js/animals_shake_oca.js` | |
| 04 | きつね（ヴァイオリン）・はりねずみ（トライアングル） | `game/js/animals_vln_glock.js` | |
| 05 | 月・流れ星・星座・ほたる | `game/js/sky.js` | |
| 06 | 花・すずらんの橋・きのこ・つるの飾り | `game/js/flora.js` | |
| 07 | 木の実の灯り・光の音符・花火・満開 | `game/js/fx.js` | |
| 08 | 手の見本・始まりの絵・縦向きの絵・アイコン | `game/js/guide.js`、`game/icon.png`、`measure/icon.mjs` | |
| 09 | 作曲の質（にごり・単調さ・歌いやすさの検査と調整） | `game/js/compose.js`、`measure/theory.mjs`、`results/theory.json` | |
| 10 | 音色の質（高さ・継ぎ目・雑音・音量の検査と調整） | `game/js/tone.js`、`measure/tone.mjs`、`results/tone.json` | |
| 11 | 演奏の丈夫さ（iPad の音の始まり・中断・裏に回る） | `game/js/music.js`、`measure/unlock.mjs`、`results/unlock.json` | |
| 12 | 問い1：変奏の強さ5段階と「同じ曲の続き」の実測 | `measure/variation.mjs`、`results/variation.json` | |
| 13 | 問い2：容量と生成時間の実測 | `measure/size.mjs`、`measure/time.mjs`、`results/size.json`、`results/time.json` | |
| 14 | 問い3：動物の数と、同時発音数・処理時間の実測 | `measure/voices.mjs`、`results/voices.json` | |
| 15 | 人が耳で答えるための聴き比べページ | `listen.html` | |
