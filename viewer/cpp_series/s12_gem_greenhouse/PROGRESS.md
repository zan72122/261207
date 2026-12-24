# PROGRESS — viewer/cpp_series/s12_gem_greenhouse

- 12-24 19:00 UTC 調査開始。元作品(origin/claude/affectionate-babbage-2upgxq)と先行例(viewer/tsumugi、viewer/threejs は claude/vigilant-keller-tjh43q)を確認
- 判断: 元フォルダは git archive で作業用の一時領域に取り出して読むだけにする(この作業ブランチには元フォルダ自体を置かない)
- 判断: 形は元の C++ の場面構築コードをそのまま実行して取り出し、描画部(render.cpp)だけを書き出し器に差し替える
- 12-24 19:05 UTC 場面の書き出し器が完成（インスタンス 70,335、髪 754 万区間）。焼き込みを追加
- 判断: 三角形の予算はインスタンス込みで数え、顔は削らず宝石・髪・葉で調整する
- 12-24 19:12 UTC scene.glb とビューワーの初版をコミット
- 12-24 19:25 UTC 色と明るさを調整し、比較画像・記録を作成

## 確認方法と結果
| 確認 | 方法 | 結果 |
|---|---|---|
| GLB の仕様適合 | `tools/validate.mjs`（Khronos glTF Validator） | エラー 0・警告 0 |
| 大きさ | `tools/pack.py` の集計と three の描画統計 | 1,990,143 三角形（インスタンス込み、描画統計は 1,989,552）、14.6 MB |
| 読み込みと表示 | `tools/shot.mjs`: headless Chromium（SwiftShader、GPU なし）で読み込み、8 視点を撮影 | 全視点を表示。ページのエラー・コンソールのエラー 0（警告は撮影時の「GPU stall due to ReadPixels」だけ） |
| マウス操作 | 同上: 左ドラッグ・ホイール・右ドラッグ | 回転・拡大・移動とも OK |
| タッチ操作 | 同上: 390×844 のタッチ端末を模擬、1本指・ピンチ・2本指 | 回転・拡大・移動とも OK |
| 見た目 | `compare/`（元の静止画との並置） | 構図と配置は一致。光と宝石の質感は近似（CONVERSION.md） |

未確認: jsDelivr からの実際の読み込み（この環境からは接続できないため、同じ版の npm パッケージに差し替えて確認した）、GitHub Pages 上の動作、実機のスマートフォン・GPU での速度と見え方。

STATUS: COMPLETED
