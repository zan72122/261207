# PROGRESS — viewer/cpp_series/s08_puddle_kingdom

- 12-24 19:14 UTC 調査開始。元作品(origin/claude/vibrant-dirac-qlifuy の opus56-cpp-series/s08_puddle_kingdom)と先行例を確認(viewer/tsumugi・viewer/cpp_series は claude/kind-ride-fl794g、viewer/threejs は claude/vigilant-keller-tjh43q)
- 判断: 元フォルダは git archive で一時領域に取り出して読むだけにする
- 判断: 形は元の C++ の場面構築コードをそのまま実行して取り出し、描画部だけを書き出し器に差し替える(viewer/cpp_series/s12 と同じ構成)
- 判断: GLB は meshopt 圧縮＋量子化＋インスタンシング(先行例の glb.py を複製し、画像の埋め込みだけ追加)
- 判断: 「顔まわり」は肌は半径14cm以内、ほかに目・まつ毛・眉・ティアラ周り・顔まわりの真珠を削減対象外とした
- 判断: 水面は平面鏡＋波紋の法線＋虹の膜の画像に置き換えた
- 判断: PR は作らない(指示どおり)
- 12-24 19:12 UTC 元コードで場面を組み立てて書き出し成功(配置込みで約2億三角形)
- 12-24 19:20 UTC ビューワー初版が表示できた
- 12-24 19:45 UTC 調整完了。model.glb 16.5MB・1,990,533 三角形

## 確認方法と結果
環境はこのクラウドコンテナの Chromium(SwiftShader、ソフトウェア描画)。CDN の three.js 0.170.0 は、同じ版の npm パッケージを Playwright で差し替えて読ませた。

| 確認 | 方法 | 結果 |
|---|---|---|
| GLB の形式 | Khronos glTF-Validator (npm `gltf-validator`) | エラー 0・警告 0。情報 430 件(インスタンシング拡張は検査器が非対応、未使用扱いのアクセサ) |
| GLB の読み込み | ビューワーで GLTFLoader＋MeshoptDecoder | 読み込み成功。水面(別扱い)を除き 754 メッシュ・約197万三角形 |
| 表示 | 6つの画角ボタンを順に押して撮影、元の shots/ と並べて目視(`compare/`) | 表示できた。例外・エラー 0(警告はソフトウェア描画の ReadPixels 性能通知のみ) |
| マウス操作 | 1000×650 で左ドラッグ・ホイール・右ドラッグを行い、カメラと注視点の値を比較 | 回転・拡大縮小・移動とも変化を確認、エラー 0 |
| タッチ操作 | iPhone 13 相当の設定で1本指・ピンチ・2本指ドラッグ(CDP のタッチ入力) | 回転・拡大縮小・移動とも変化を確認、エラー 0 |
| 再生成 | 空の作業フォルダから `tools/build_export.sh` を実行 | 成功(約3分) |

未確認: 実機の GPU・実際のスマートフォンでの速度と見え方、GitHub Pages 上の動作、CDN からの実読み込み。

STATUS: COMPLETED
