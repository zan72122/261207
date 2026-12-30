# 風車の村と姫（p07）

風の止まった谷の村を、姫が歩いて回ります。麦を運び、鳥に餌をまき、羊を集めるたびに、風車の帆が増え、粉がふえ、パンが焼けていきます。
iPad Pro 2020 の横画面、タップとドラッグだけで遊べます。文字は出ません。

## 遊び方

静的なファイルだけで動きます。このフォルダを web サーバーで開き、`index.html`（`dist/index.html` へ移ります）を表示してください。

```bash
python3 -m http.server 8000
```

表示する住所は `http://localhost:8000/` です。

| すること | 操作 |
|---|---|
| 歩く | 行きたい地面をタップ |
| 触る | 物・人・羊・鳥をタップ（姫が歩いて行って触ります） |
| 見回す | 画面をドラッグ（左右に回る、上下に見上げる・見下ろす） |
| 次にすることを知る | 白い小鳥を見る。右下の鳥ボタンで、鳥のいる所へ歩き出す |

遊びの記録は端末の中だけに残ります。つづきから始める時は大きなボタンをタップ、はじめから遊び直す時は小さな芽のボタンを1秒ほど押し続けます（うっかり消さないため）。

## 読む順番

- [WORLDVIEW.md](WORLDVIEW.md)：世界の約束事、段階、連鎖。実装の照らし先
- [SEMANTIC_MAP.md](SEMANTIC_MAP.md)：触れるもの全件の意味と反応（`src/semantics.js` から書き出し）
- [METHOD.md](METHOD.md)：群れが集まる場所の設計と、64／128／256 体の計測
- [PROGRESS.md](PROGRESS.md)：進み方の記録
- `stills/`：納品用の静止画

## 検査

```bash
npm install
```

検査には Playwright と Chromium も要ります（`npm install -D playwright` と `npx playwright install chromium`）。

```bash
npm test
```

`npm test` は次の5本を同時に走らせます（計算機の速さにより1〜2分）。ブラウザは Playwright の Chromium です。

- `play.mjs`：始めからまつりまでの通しプレイ
- `input.mjs`：指とマウスのさわり方、ボタン、保存と再開、画面の大きさ
- `semantics.mjs`：意味マップの全件を実際にタップし、書いてある通りに反応するか
- `claims.mjs`：意味マップの「もう一度」「手がふさがっている時」などの細かい反応
- `ingame.mjs`：ゲーム本体の中での群れの混み具合

群れの計測は `npm run bench`、描画こみの計測は `dist/bench.html` を実機で開きます。

## 作り直し方

| 物 | 元 | 作り方 |
|---|---|---|
| ゲーム本体 | `src/` | `npm run build` |
| 地面・石畳・岩・壁・木・布の素材 | `tools/matgen`（Rust、MapSynth） | `cargo run --release -- OUT` → `python tools/textures.py OUT dist/assets/tex` |
| 雲 | `tools/clouds.py` | `python tools/clouds.py dist/assets/clouds.webp` |
| 村・植物・光 | `tools/model/world.py`、`tools/bake`（Rust） | `python world.py WORK ../../dist/assets 64` → `node tools/lod.mjs dist/assets/world` |
| 人 | `tools/model/people.py` | `MH=…/makehuman/data python people.py WORK ../../dist/assets 64` → `node tools/lod.mjs dist/assets/people` |
| 鳥・羊・蝶 | `tools/model/creatures.py` | `python creatures.py …` |

音は全部、遊んでいる時に計算で作っています（録音は使っていません）。

## 使っているもの

- [three.js](https://threejs.org/) 0.188（MIT）
- [MapSynth](https://github.com/xirtus/mapsynth)（MPL-2.0）：素材の生成に、手を加えずに使用。固定したコミットは `tools/matgen/Cargo.toml` にあります
- [MakeHuman](https://github.com/makehumancommunity/makehuman) の素体（CC0）：頭・首・手と骨。服・髪・ほかの形はこの制作で作成
- [meshoptimizer](https://github.com/zeux/meshoptimizer)（MIT）：遠くの人と影用の形の簡略化
