# 竹林の里と姫

竹林に囲まれた小さな里を、姫が歩いてまわる。筍を掘り、水を汲み、竹を切って水の道と灯籠をつくる。
5歳の子どもが、iPad を横にして、指1本で遊ぶことを前提にしている。文字は読まなくてよい。

## 遊ぶ

`index.html` を開く。このフォルダをそのまま置けば動く（`dist/`・`assets/`・`index.html` だけあればよい）。
ファイルを直接開くと素材が読めないので、手もとで試すときは次のようにする。

```bash
npx http-server . -p 8080
```

| したいこと | 指の動き |
| --- | --- |
| 歩く | 行きたい場所を触る |
| 見わたす | なぞる |
| 仕事をする・返事を聞く | 物を触る。仕事の途中は、どこを触っても・なぞっても進む |
| 次に何をするか迷った | 白いちょうを触る。姫がそこへ行って、つぎの仕事をはじめる |

途中でやめても、つぎに開くと続きからはじまる。日の出の絵のボタンは、はじめから。

## 中身の案内

| ファイル | 内容 |
| --- | --- |
| `WORLDVIEW.md` | 世界の約束。すべての判断のもと |
| `意味マップ.md` | 触れるもの全件の意味と返事（`src/game/semantics.js` から自動で作る） |
| `METHOD.md` | 植生の描き分けの実測と結論 |
| `PROGRESS.md` | 進みぐあい、監査の記録、既知の制限 |
| `bench.html` | 植生の描き方を実機で測るページ |
| `shots/` | 納品用の静止画 |
| `checkpoints/` | 世代ごとの公開物 |
| `wip/` | 途中で止めた作業の差分。未検収で、ゲームには入っていない |
| `src/` `tools/` `tests/` | 本体、素材と形を作る道具、検査 |
| `LICENSES.md` | 使った物の権利表示 |

## 作りなおす

three.js 0.188.0 と esbuild を入れたフォルダを `NODE_LIBS` に渡す。

```bash
NODE_LIBS=/path/to/node_modules node tools/build.mjs
```

## 検査

```bash
for i in 0 1 2 3 4; do node tests/story.mjs $i & done; wait
```

```bash
for i in 0 1; do node tests/touch.mjs $i & done; wait
```

```bash
for i in 0 1 2; do node tests/semantics.mjs $i 3 & done; wait
```

```bash
node tests/sound.mjs & node tests/lost.mjs & wait; node tests/live.mjs
```

`sound` は全部の音が鳴るか、`lost` は画面の記憶が失われても続きから戻れるか、`live` は本番と同じ開き方で動くかを見る。

納品用の静止画は、ゲームをそのまま進めた一瞬を撮る。

```bash
for i in 0 1 2; do node tools/stills.mjs $i & done; wait
```
