# PROGRESS — viewer/cpp_series/s12_gem_greenhouse

- 12-24 19:00 UTC 調査開始。元作品(origin/claude/affectionate-babbage-2upgxq)と先行例(viewer/tsumugi、viewer/threejs は claude/vigilant-keller-tjh43q)を確認
- 判断: 元フォルダは git archive で作業用の一時領域に取り出して読むだけにする(この作業ブランチには元フォルダ自体を置かない)
- 判断: 形は元の C++ の場面構築コードをそのまま実行して取り出し、描画部(render.cpp)だけを書き出し器に差し替える
