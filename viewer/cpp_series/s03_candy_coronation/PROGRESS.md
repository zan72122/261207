# PROGRESS — viewer/cpp_series/s03_candy_coronation

- 12-24 19:05 UTC 調査開始。元作品(origin/claude/bold-ritchie-2xbnil)と先行例(viewer/tsumugi は claude/kind-ride-fl794g、viewer/threejs は claude/vigilant-keller-tjh43q)を確認
- 判断: 元フォルダは git archive で作業外の一時領域に取り出して読むだけにする(この作業ブランチには元フォルダ自体を置かない)
- 判断: 形は元の C++ の場面構築コードをそのまま実行して取り出し、描画部だけを書き出し器に差し替える
- 判断: 「顔まわり」は目の中心から 13.5 cm 以内の肌と目・睫毛・眉とし、削減しない。手は予算のため簡略化する
- 判断: GLB は先行例に倣い焼き込み色(unlit)＋meshopt 圧縮。艶と透けはビューワー側で足す
- 書き出し器・削減と焼き込み(pack.py)・ビューワーを作成し、冠・髪・ドレス・マント・雲を画面で見ながら調整
- scene.glb 14.8 MB、配置込み 1,977,746 三角形(目安 200 万以下・40 MB 以下を満たす)

## 確認方法と結果（headless Chromium / SwiftShader、GPU なし）
- GLB の読み込み: glTF Validator(`tools/validate.cjs`) エラー 0・警告 0（info は圧縮拡張の非対応通知と未使用オブジェクトのみ）。three.js の GLTFLoader で読み込み成功
- 表示: 7 つの画角を撮影して目で確認。ページのエラー 0 件、HTTP 400 以上 0 件（GPU 読み戻しの性能警告のみ）
- マウス(1280×720, `tools/ops.cjs`): 左ドラッグで回転(距離一定)、ホイールで拡大(5.99→4.41)、右ドラッグで移動(注視点が移動) を確認
- タッチ(iPhone 13 相当): 1本指で回転、ピンチで拡大(5.99→1.58)、2本指で移動 を確認
- 元の静止画との並置: `compare/a.jpg`〜`c.jpg`。違いは CONVERSION.md に記録
- 未確認: 実機の GPU・スマートフォン、GitHub Pages 上、jsDelivr からの実読み込み

STATUS: COMPLETED
