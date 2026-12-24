# PROGRESS — viewer/cpp_series/s06_mermaid_beach

- [x] 先行例(viewer/threejs, viewer/tsumugi)と元の作品のコードを調査
- [x] 書き出しツール(tools/export_scene.cpp: 元の生成コード+パストレーサーで焼き込み、tools/pack.py: GLB 化)
- [x] GLB 生成(scene.glb 22.0 MB、1,986,041 三角形。目安の 200 万以下・40 MB 以下)
- [x] ビューワー(index.html)
- [x] 読み込みと表示の確認、元の静止画との比較(compare/)
- [x] CONVERSION.md / DECISIONS.md / README.md

## 確認方法と結果
| 確認 | 方法 | 結果 |
|---|---|---|
| GLB の形式 | glTF Validator (`gltf-validator` の npm 版) | エラー 0、警告 0、情報 2(meshopt 拡張は検証対象外、空の画像が 2 の累乗でない) |
| 読み込みと表示 | `tools/shot.mjs`: headless Chromium (SwiftShader) で開き 6 視点 + 回り込み 3 方向 + 縦長画面を撮影して目視 | すべて表示された |
| マウス | 左ドラッグ・ホイール・右ドラッグの前後でカメラ位置と注視点を比較 | 回転・拡大縮小・移動とも動いた |
| タッチ | CDP で 1 本指・ピンチ・2 本指移動を送り、同じく比較 | 3 つとも動いた |
| コンソール | error / warning / pageerror を収集 | エラー 0 件。警告 4 件はすべて撮影時の ReadPixels による GPU 性能の通知 |
| 再現性 | `tools/build_export.sh` を空のフォルダから通しで実行 | 成功。三角形数は同じ |

確認時は jsDelivr に接続できないため、同じ版 (three 0.188.0) の npm パッケージを読ませた。**CDN からの実読み込み、GitHub Pages 上の動作、実機のスマートフォン・GPU 搭載 PC での速度と見え方は未確認。**

## 決めたこと(詳細は DECISIONS.md)
- 迷った点は先行例 viewer/threejs に合わせた(焼き込み unlit、CDN の three.js、GLB は同じフォルダ)。
- 顔まわりの肌・目は削減せず、ほかで 200 万に収めた。

STATUS: COMPLETED
