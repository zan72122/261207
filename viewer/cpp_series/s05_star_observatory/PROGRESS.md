# PROGRESS — viewer/cpp_series/s05_star_observatory

- [x] 元の作品と先行例の調査（元は claude/vigilant-mayer-tjm5zf。viewer/tsumugi は claude/kind-ride-fl794g、viewer/threejs は claude/vigilant-keller-tjh43q）
- [x] 書き出しと焼き込みの道具（tools/）
- [x] scene.glb（1,992,478 三角形、約 22.6 MB）
- [x] ビューワー（index.html）
- [x] 確認と比較（compare/）
- [x] CONVERSION.md / DECISIONS.md / README.md

## 確認方法と結果（12-24 UTC）
- GLB の検査: `node tools/validate.cjs`（glTF Validator）→ エラー 0、警告 0（情報 246 件は、検査器が未対応の拡張と、そのために未使用と見える項目）
- 表示: `node tools/shot.mjs`（ソフトウェア描画の Chromium。three.js は CDN の代わりに同じ 0.170.0 を手元から供給）→ 全景・プリンセス・顔・瓶・星くず・望遠鏡の 6 視点で読み込み成功、コンソールエラー 0
- 操作: `node tools/controls.mjs` → マウスとタッチの両方で回転・拡大縮小・移動 OK、エラー 0
- 元の shots/ との並置を目視（compare/）。顔・瓶・ドレスは近い。全景の床と棚は元より暗く、髪は元より粗い（CONVERSION.md）

## 判断の記録
- 元フォルダは git archive で一時領域に取り出して読むだけ（変更していない）
- 形は元の C++ の場面構築コードを実行して取り出し、光は頂点ごとに焼き込む
- 作業ブランチは claude/peaceful-johnson-08mcmq（このセッションの指定。main には反映していない）

未確認: 実機の速度と見た目、CDN からの実読み込み、GitHub Pages 上の動作。

STATUS: COMPLETED
