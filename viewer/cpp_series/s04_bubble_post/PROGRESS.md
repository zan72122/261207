# PROGRESS — viewer/cpp_series/s04_bubble_post

- 12-25 04:00 JST 調査開始。元作品(origin/claude/optimistic-lamport-5lzyj3)と先行例(viewer/tsumugi は claude/kind-ride-fl794g、viewer/threejs は claude/vigilant-keller-tjh43q)を確認
- 判断: 元フォルダは git archive で作業用の一時領域に取り出して読むだけにする(この作業ブランチには元フォルダ自体を置かない)
- 判断: 形は元の C++ の場面構築コードをそのまま実行して取り出し、描画部(render.cpp)だけを書き出し器に差し替える(同系列 s09/s12 の先行と同じ方式)
- 12-25 04:10 JST 書き出し器(tools/export_scene.cpp)で元の場面を約4分で取り出せることを確認、コミット
- 判断: 先行例に倣い unlit の表示色を焼き込む。meshopt 圧縮+量子化、木は EXT_mesh_gpu_instancing
- 判断: 三角形数はインスタンス分を掛けて数える(tsumugi と同じ)。顔まわりは目の中心付近から 15 cm の肌・目・まつげを削減しない
- 判断: 花畑の縞が頂点色では潰れるため、地面の色は極座標の画像にした。膜の干渉色は film.png を index.html で引く
- 12-25 04:40 JST scene.glb 1,999,010 三角形・16.9 MB。ビューワー完成、比較画像 compare/、CONVERSION.md、README.md

## 確認方法と結果
- GLB: `node tools/validate.mjs`(Khronos glTF Validator)→ エラー 0、警告 0(情報 50 件)。three.js の GLTFLoader + MeshoptDecoder で読み込み成功。
- ビューワー: `cd tools && node shot.mjs`(headless Chromium + SwiftShader)→ コンソールエラー・ページエラー 0 件。7 視点を撮影して目視確認。
- 操作: マウスの回転・ホイール拡大・右ドラッグ移動、タッチ(390×844)の回転・ピンチ拡大・2 本指移動がすべて反応することを同じ shot.mjs で確認。
- 未確認: jsDelivr からの実際の読み込み(確認時は同じ版 three 0.188.0 の npm パッケージで代替)、GitHub Pages 上の動作、実機のスマートフォン・GPU での速度と見え方。

STATUS: COMPLETED
