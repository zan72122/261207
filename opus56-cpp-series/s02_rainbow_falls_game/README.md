# 虹の滝と雲のプール（ゲーム版）

元の静止画 `../s02_rainbow_falls/` の世界を、歩いて・触って遊べるようにしたもの。three.js によるリアルタイム描画。

**遊び方**：`index.html` を開くだけ（1 ファイルで完結。外部通信なし。静的ホスティングにそのまま置ける）。
想定は iPad 横画面。操作はタップ（さわる・そこへ行く）とドラッグ（見まわす・雨の雲を運ぶ）だけ。文字は出ない。困ったら光のちょうを追う。

| 文書・フォルダ | 内容 |
|---|---|
| `WORLDVIEW.md` | 元の絵から読み取った世界の決まり（実装前に作成） |
| `MEANING_MAP.md` | さわれるもの全 21 種の意味・反応・連鎖・たまるもの |
| `PROGRESS.md` | 経過、監査、既知の制限 |
| `shots/` | 実行中の画面 8 枚（加工なし） |
| `src/` | ソース。`game.js`＝遊びの規則、`meaning.js`＝意味の表、`princess.js` ほか＝見た目 |
| `tools/export/` | 元作品の C++ からプリンセスを書き出すプログラム |
| `tests/` | `playtest`＝タップとドラッグだけで最後まで遊ぶ／`trap`・`lost`＝石段で閉じ込められない・迷わない／`open`＝通常起動と再開 |

作り直し：`npm install && npm run build && npm test`（テストは Playwright の Chromium を使う）。`npm run map` で意味マップを再生成。

人体の元形状は元作品と同じ MakeHuman（CC0）。three.js・fflate は MIT ライセンス。写真・画像素材は使っていない。
