# PROGRESS — viewer/cpp_series/s10_dress_fitting

- [x] 先行例（viewer/threejs, viewer/tsumugi）と元の作品のコードを調査
- [x] 書き出し器（tools/export.cpp）: 元のソースで場面を組み、色と光を焼き込み
- [x] GLB（scene.glb 16.8 MB、三角形 1,991,322、点 35,889）
- [x] ビューワー（index.html）: 鏡の再帰反射、床の映り込み、視点・ドレス・反射回数の切り替え
- [x] CONVERSION.md / DECISIONS.md / README.md / compare/

## 確認方法と結果
| 確認 | 方法 | 結果 |
|---|---|---|
| GLB の妥当性 | `node tools/validate.mjs`（glTF Validator） | エラー 0・警告 0（情報 295） |
| GLB の読み込みと表示 | `node tools/shot.mjs`：headless Chromium（SwiftShader、GPU なし）で7視点を撮影し、元の shots と並べて目視（`compare/`） | 読み込み成功、表示崩れなし。違いは CONVERSION.md |
| マウス操作 | `node tools/angles.mjs`：左ドラッグ・ホイール・右ドラッグでカメラ／注視点が動くか（反射回数0） | 回転・拡大・移動とも動作、エラー 0 |
| タッチ操作 | 同上（390×780 のタッチ端末の模擬）：1本指・ピンチ・2本指 | いずれも動作、エラー 0 |
| コンソール | 上記の実行中のエラー・警告を収集 | 撮影に伴う "GPU stall due to ReadPixels" の性能警告のみ |

## 未確認
- jsDelivr からの実読み込み（確認時は同じ版 three 0.188.0 の npm パッケージを読ませた）。
- GitHub Pages 上の動作（main へは反映していない）。
- 実機の GPU・スマートフォンでの速度。鏡の反射ぶん描画量が増える（反射2回で1フレーム数百万〜1千万三角形規模の見込み）。重い場合は反射回数を 1 か 0 に。

## 判断（1行）
- 詳細は DECISIONS.md。先行例が指定ブランチに無く別ブランチを参照、鏡は実時間の再帰反射、三角形は4着込みで200万以下、顔まわりは無削減。

STATUS: COMPLETED
