# PROGRESS — viewer/zig

- [x] 先行例(viewer/threejs = claude/vigilant-keller-tjh43q、viewer/tsumugi = claude/kind-ride-fl794g)を確認
- [x] 元の作品の形状を Zig 0.17.1 で再生成
- [x] 削減(顔は無削減、合計 1,945,595 三角形)
- [x] 元の経路追跡器で色を焼き込み
- [x] GLB 書き出し(scene.glb 13.9 MB)とビューワー(index.html)
- [x] 元の静止画との比較(compare/)、CONVERSION.md / DECISIONS.md / README.md

## 確認方法と結果
- **GLB の検証**: npm の `gltf-validator` で `scene.glb` を検証。エラー 0、警告 0、情報 2(meshopt 拡張は検証対象外、画像が 2 の累乗でない)。
- **読み込みと表示**: ローカルの HTTP サーバー + Playwright の headless Chromium(SwiftShader、GPU なし)で `index.html` を開き、読み込み完了と 9 視点の表示を画面写真で目視。ページ例外・コンソールエラー 0 件(警告 4 件は画面写真の読み戻しによる GPU の性能警告)。
- **マウス操作**: 左ドラッグ(回転)、ホイール(拡大)、右ドラッグ(移動)でカメラの位置・注視点が変わることを数値で確認。
- **タッチ操作**: 390×844 の擬似タッチ端末で、1 本指の回転、ピンチ、2 本指の移動を同じ方法で確認。

## 確認していないこと
- jsDelivr からの実際の読み込み(確認時は同じ版 0.188.0 の npm パッケージを代わりに読ませた)。
- GitHub Pages 上の動作、実機のスマートフォン・GPU での速度と見え方。
- `tools/build.sh` の最初から最後までの通し実行(中の各手順は個別に実行した)。

## 決めたこと
- 詳細は DECISIONS.md。作業ブランチは claude/laughing-pascal-0sfmyb、色は焼き込みの unlit、顔=頭の前面・目・眉・まつげは無削減。

STATUS: COMPLETED
