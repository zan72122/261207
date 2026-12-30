# 自動スモークテストと自動バランス調整（検証試行）

ブラウザのゲームを自動で起動し、(1) 壊れていないか、(2) 簡単すぎ・難しすぎではないかを自動で判定する仕組み。対象は `games/m09`「しゃぼんだま」。設計の考え方だけを [abagames/agentic-gamedev-skills](https://github.com/abagames/agentic-gamedev-skills) から借り、コードはすべて自作した（`DESIGN.md`）。

- 結果と、3つの問いへの答え：`TRIAL.md`
- m09 への反映案：`PROPOSAL_m09.md`（差分は `proposal/m09-fix.patch`。m09 本体には触れていない）
- 進み具合と、サブエージェント15個の分担：`PROGRESS.md`

## 使い方（このフォルダで実行。Node.js と、`require('playwright')` で読める Playwright が要る）

```bash
node core/smoke.mjs --game m09 --suite script,lost --par 4
```
検査は `live`（実物の起動・放置・でたらめ入力）、`script`（決められた操作列）、`monkey`（でたらめ操作と、再現手順の自動短縮）、`map`（画面を格子に区切って全部触る）、`screens`（画面の大きさ）、`lost`（描画が止められたとき）、`soak`（長時間）。終了コードは 0 = 合格、1 = 破綻、2 = 道具の問題。

```bash
node core/balance.mjs --game m09 --who idle,one,childA,childB,childC --seeds 1-6 --secs 180 --set lv5=80 --out results/x.json
```
```bash
node core/tune.mjs --game m09 --seeds 1-3 --check 101-106 --budget 90 --par 4
```
上は、数値を変えて遊ばせて判定する命令。下は、判定が「ちょうどよい」に近づくように数値を自動で振り、使っていない種で確かめ直す命令。

```bash
node proposal/check.mjs
```
反映案の確かめ。原本と直した版に、同じスモークテストを当ててくらべる。

## 構成

| 場所 | 中身 | 状態 |
|---|---|---|
| `core/page.js` `ops.js` `hands.js` `run.mjs` | 仮想の時計と種そろえ／操作列／自動の遊び手／ブラウザの起動と数値の差し替え | 使える |
| `core/smoke.mjs` `balance.mjs` `tune.mjs` | スモークテスト／測定と判定／自動調整 | 使える |
| `core/resource.mjs` | 捨て忘れ・増え続ける物の検査 | 試作。単体で動く。最終版での原本の確認は未了 |
| `core/pics.mjs` `sound.mjs` | 絵と音の破綻の検査 | 試作。わざと壊した版での検出は未確認。合否には使わない |
| `games/m09/` | m09 だけの部分（接続部・操作列・遊び方・数値の一覧・判定の線） | 使える |
| `games/m01/` `games/c74/` | 流用の実測で作ったほかの2本 | 途中（測定は未完） |
| `selftest/` `tools/` `human/` | わざと壊した版での自己検査／測定の道具／人が遊びくらべるページ | 各 `findings/` の報告を参照 |
| `findings/` | 担当ごとの報告（未確認の物は未確認と書いてある） | — |

## ほかのゲームに使うとき
`games/<名前>/` に、`game.mjs`（名前とファイルの場所）、`adapter.js`（状態の読み方・約束・触れる物の場所）、`smoke.mjs`（操作列）、`play.js`（目的の物をどう触るか）、`balance.mjs`（振る数値と線）を書く。`core/` は触らない。ただし `map`・`screens`・`lost` は m09 の作りを前提にした所が残る（`findings/14_port_m01/REPORT.md` に一覧と直しの案）。

`games/c74/lib/three.module.js` は three.js（MIT、`three-LICENSE`）。
