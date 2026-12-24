# PROGRESS — viewer/cpp_series/s09_aurora_sleigh

- 12-24 19:00 UTC 調査開始。元作品(origin/claude/beautiful-hawking-zqdwsb)と先行例(viewer/tsumugi、viewer/threejs は claude/vigilant-keller-tjh43q、同形式の viewer/cpp_series/s12_gem_greenhouse)を確認
- 判断: 元フォルダは git archive で一時領域に取り出して読むだけにする
- 判断: 元の C++ の場面構築コードをそのまま実行して形を取り出し、描画部の代わりに書き出し器を使う
- 12-24 19:05 UTC 書き出し器(tools/export_scene.cpp)を作成し、場面の形状をビルド中。判断: 光(月・ランタン・空)は頂点/テクスチャに焼き、元の現像の階調を掛けて unlit で入れる
- 12-24 19:18 UTC 書き出し(約1.5GBの生データ)と tools/pack.py での model.glb 化に成功。次はビューワー
- 12-24 19:29 UTC ビューワー初版を headless で確認し、毛・ランタン・山・影を調整中
- 12-24 19:41 UTC 完成。model.glb 1998778 三角形・28488996 バイト

## 確認方法と結果
- 読み込みと表示: `tools/check.mjs`(headless Chromium + SwiftShader、three 0.188.0 は npm の同版を CDN の代わりに配信)。GLB の読み込み完了、8 視点を撮影、ページのエラー 0 件(警告 4 件は撮影時の GPU ドライバの性能警告)
- 操作: マウスの回転・ホイール拡大・右ドラッグ移動、タッチの回転・ピンチ・2 本指移動で、いずれもカメラが動くことを確認
- GLB: glTF Validator エラー 0・警告 0(info 84 件は未対応拡張・未使用オブジェクト・2 のべき乗でない画像)
- 見た目: 元の shots 8 枚と並べて目視比較(compare/)
- 未確認: jsDelivr からの実読み込み、GitHub Pages、実機の速度

STATUS: COMPLETED
