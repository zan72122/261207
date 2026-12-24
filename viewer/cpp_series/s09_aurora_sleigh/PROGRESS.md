# PROGRESS — viewer/cpp_series/s09_aurora_sleigh

- 12-24 19:00 UTC 調査開始。元作品(origin/claude/beautiful-hawking-zqdwsb)と先行例(viewer/tsumugi、viewer/threejs は claude/vigilant-keller-tjh43q、同形式の viewer/cpp_series/s12_gem_greenhouse)を確認
- 判断: 元フォルダは git archive で一時領域に取り出して読むだけにする
- 判断: 元の C++ の場面構築コードをそのまま実行して形を取り出し、描画部の代わりに書き出し器を使う
- 12-24 19:05 UTC 書き出し器(tools/export_scene.cpp)を作成し、場面の形状をビルド中。判断: 光(月・ランタン・空)は頂点/テクスチャに焼き、元の現像の階調を掛けて unlit で入れる
- 12-24 19:18 UTC 書き出し(約1.5GBの生データ)と tools/pack.py での model.glb 化に成功。次はビューワー
- 12-24 19:29 UTC ビューワー初版を headless で確認し、毛・ランタン・山・影を調整中
