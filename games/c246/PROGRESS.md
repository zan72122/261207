# c246 ころころ しわけ ｜ 完了

作業先は Publish 済みの Codex Cloud 環境にある zan72122/261207。開始時・作業中ともブランチは `work`。開始点は `62ef594`。変更範囲は `games/c246/` のみ。

- [x] 実装前に [核の指示文](CORE.md) を保存。文字を読まずに手の見本、軌道、色、形で遊べるようにした。グロテスクな描写と寄生虫の描写は含まない。
- [x] Three.js r160 と MIT ライセンスを同梱し、盤面、背景の地形、動物のかご、玉、しなる棒を立体化。途中コミット `aea0d5d` に [初回描画](shots/01-build.png) を収録。
- [x] [入口](index.html) からタップとドラッグでプレイ可能。24球を2色6球、3色9球、高速9球の順に遊べる。衝突による送り出し、色別の玉と星の蓄積、消音、やり直し、[全24球の達成画面](shots/14-complete.png) を実装。
- [x] 横画面2サイズでガイドと実入力を照合。Chromium 上で全24球、21回の接触、再スタートを確認。Node.js の入力走査4,738件も完了。実機の iPadOS Safari は未検証。
- [x] [TRACE.md](TRACE.md) に実際の入力値、条件式、排他的な到達状態、状態伝播、再検証方法、撮影画像へのリンクを収録。

## ファイル

| 用途 | ファイル |
|---|---|
| 起動と画面表示 | [index.html](index.html) |
| 入力、可動カメラ、描画ループ | [play.js](play.js) |
| 棒と玉の運動、衝突、進行 | [physics.js](physics.js) |
| 立体部品、盤面、背景 | [toy.js](toy.js) ・ [garden.js](garden.js) ・ [meadow.js](meadow.js) |
| 操作ガイド、粒子、効果音 | [feedback.js](feedback.js) |
| 描画ライブラリ | [vendor/three.js](vendor/three.js) ・ [vendor/THREE-LICENSE.txt](vendor/THREE-LICENSE.txt) |
| 検証と記録 | [verify.cjs](verify.cjs) ・ [CORE.md](CORE.md) ・ [TRACE.md](TRACE.md) ・ PROGRESS.md ・ [shots/](shots/) の実描画15枚 |
