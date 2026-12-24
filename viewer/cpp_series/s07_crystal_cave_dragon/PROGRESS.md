# PROGRESS — viewer/cpp_series/s07_crystal_cave_dragon

- 12-24 18:59 UTC 調査開始。元作品(origin/claude/sleepy-franklin-hidrfo)と先行例(viewer/threejs は claude/vigilant-keller-tjh43q、viewer/tsumugi と viewer/cpp_series/s09・s12 は claude/kind-ride-fl794g)を確認
- 判断: 作業ブランチは claude/happy-carson-pnyx2g。元フォルダは git archive で一時領域に取り出して読むだけにする
- 判断: 元の C++ の場面構築コードをそのまま実行し、描画部の代わりに書き出し器を使う(cpp_series s09 と同じ方式)
- 19:30 UTC 場面の内訳を確認(三角形 約3,300万+髪 約806万区間)。判断: 色は元のパストレーサーを各頂点に向けて実行して焼き、元の現像の階調を掛けて unlit で入れる(threejs 例の「元のシェーダーで焼く」に倣う)
- 19:45 UTC 書き出し器(tools/export_scene.cpp, pack.py)を作成。削減後の形状を確認し、焼き込みを開始
- 19:40 UTC 初版の scene.glb(197万三角形・16MB)とビューワーが表示できた。Validator エラー0、マウス・タッチ操作を確認。髪の色と形、腕の肌のむら、奥の霞を直す
- 19:58 UTC 改善版(腕の肌のむら、髪の波、奥の霞)を表示して確認。三角形が214万と目安を超えたため髪を減らして焼き直し中
- 20:25 UTC 199万三角形・16MB の版を確認。後ろから見た胴の抜けと後ろ髪の暗さ(焼く向きの誤り)を直して焼き直し中
