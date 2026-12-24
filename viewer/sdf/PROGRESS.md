# PROGRESS — viewer/sdf

- [x] 元の作品 (origin/claude/fervent-mendel-b254py の opus56-methodtest2/sdf/) と先行例 (viewer/threejs, viewer/tsumugi) の調査
- [x] 距離関数の評価とメッシュ抽出 (tools/extract.py, field.glsl)
- [x] 色の焼き込みと GLB 書き出し (tools/bake.py, planes.py, export.py, pack.mjs)
- [x] ビューワー (index.html)
- [x] 確認
- [x] CONVERSION.md / DECISIONS.md / README.md / compare/

## 確認方法と結果
| 確認 | 方法 | 結果 |
|---|---|---|
| GLB の文法 | `node pack.mjs` 内で glTF Validator | エラー 0・警告 0 |
| 容量 | 同上 | 1,890,623 三角形 (目安 200 万以下)、11.2 MB (目安 40 MB 以下) |
| 読み込みと表示 | `node shot.mjs`: headless Chromium (SwiftShader) で index.html を開き scene.glb を読み込んで 8 視点を撮影、画像を目で確認 | 8 視点とも表示。コンソールのエラー 0 (出た警告は撮影による GPU stall の性能警告のみ) |
| 操作 | `node controls.mjs`: マウス左ドラッグ・ホイール・右ドラッグ、タッチ 1 本指・ピンチ・2 本指移動を入力してカメラの変化を測定 | 6 項目すべて OK、エラー 0 |
| 面の向き | `python3 check_normals.py`: 法線方向に距離関数が増えるか | 全部位で外向き |

注: CDN の代わりに同じ版 (three 0.188.0) の npm パッケージを読ませて確認した。jsDelivr からの読み込み・GitHub Pages・実機は未確認。
注: 最後に顔・胸元・髪の継ぎ目の重ね幅を広げたときは、焼き直さず直前の焼き色を最寄り頂点から引き継いだ (tools/ を通しで作り直すと焼き直しになる)。
注: controls.mjs の実行後に変えたのは GLB の中身 (継ぎ目・布の黒点) だけで、index.html の操作部分は同じ。

## 決めたこと
- 先行例は別ブランチにある (threejs: claude/vigilant-keller-tjh43q、tsumugi: claude/kind-ride-fl794g)。threejs の構成に倣い index.html + scene.glb とする。
- 距離関数は移植せず、元の GLSL をそのまま GPU(llvmpipe) で評価して格子点の値を取る。
- 色は元の経路追跡コードを頂点/テクセル向けに走らせて焼き込む (先行例 threejs の「元のシェーダーで焼き込む」に倣う)。
- 締切に対して時間に余裕があったが、三角形の上限内で顔を最優先し、花・壁を削った。

STATUS: COMPLETED
