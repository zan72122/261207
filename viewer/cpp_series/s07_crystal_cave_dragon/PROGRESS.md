# PROGRESS — viewer/cpp_series/s07_crystal_cave_dragon

- 12-24 18:59 UTC 調査開始。元作品(origin/claude/sleepy-franklin-hidrfo)と先行例(viewer/threejs は claude/vigilant-keller-tjh43q、viewer/tsumugi と viewer/cpp_series/s09・s12 は claude/kind-ride-fl794g)を確認
- 判断: 作業ブランチは claude/happy-carson-pnyx2g。元フォルダは git archive で一時領域に取り出して読むだけにする
- 判断: 元の C++ の場面構築コードをそのまま実行し、描画部の代わりに書き出し器を使う(cpp_series s09 と同じ方式)
- 19:30 UTC 場面の内訳を確認(三角形 約3,300万+髪 約806万区間)。判断: 色は元のパストレーサーを各頂点に向けて実行して焼き、元の現像の階調を掛けて unlit で入れる(threejs 例の「元のシェーダーで焼く」に倣う)
- 19:45 UTC 書き出し器(tools/export_scene.cpp, pack.py)を作成。削減後の形状を確認し、焼き込みを開始
- 19:40 UTC 初版の scene.glb(197万三角形・16MB)とビューワーが表示できた。Validator エラー0、マウス・タッチ操作を確認。髪の色と形、腕の肌のむら、奥の霞を直す
- 19:58 UTC 改善版(腕の肌のむら、髪の波、奥の霞)を表示して確認。三角形が214万と目安を超えたため髪を減らして焼き直し中
- 20:25 UTC 199万三角形・16MB の版を確認。後ろから見た胴の抜けと後ろ髪の暗さ(焼く向きの誤り)を直して焼き直し中
- 20:42 UTC 最終版を確認して完了

## 成果物

- `scene.glb` … 1,993,162 三角形、16.7 MB(目安の 200 万三角形・40 MB 以下)。頭の肌・目・眉・まつ毛は削減していない
- `index.html` … ビューワー(回転・拡大縮小・移動、7 つの視点ボタン)
- `CONVERSION.md`(落とした要素・簡略化)、`DECISIONS.md`、`README.md`、`compare/`(左が元の静止画、右がビューワー)

## 確認方法と結果(`cd tools && npm install && node check.mjs`)

- GLB の検証: glTF Validator でエラー 0、警告 0、情報 2(`EXT_meshopt_compression` は Validator が未対応のため中身を検証しない、未使用オブジェクト 1 件)
- 読み込み: Chromium(Playwright、SwiftShader)で読み込み完了。7 視点と回転後・スマホ画面を撮影し、最終版の全景・ふたり・顔・キャンディ・回転後・スマホを目で確認(姫・水晶・ドラゴンは直前の版で確認)
- エラー: パソコン(1200×800)は error なし(撮影時の ReadPixels による GPU の性能警告のみ)、スマホ相当(390×844)は error も warning もなし
- マウス: 左ドラッグで回転、ホイールで拡大、右ドラッグで移動(注視点が動く)ことをカメラの値で確認
- タッチ: 1 本指で回転、ピンチで拡大、2 本指で移動を同じ方法で確認
- CDN の three.js は、検証時は同じ版(0.188.0)の手元の node_modules で代用した

未確認: GitHub Pages 上の動作、CDN からの実読み込み、実機(スマホ・GPU)の速度と見た目。`main` への反映と PR 作成はしていない。

STATUS: COMPLETED
