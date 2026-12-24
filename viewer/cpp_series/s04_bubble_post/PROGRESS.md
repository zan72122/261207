# PROGRESS — viewer/cpp_series/s04_bubble_post

- 12-25 04:00 JST 調査開始。元作品(origin/claude/optimistic-lamport-5lzyj3)と先行例(viewer/tsumugi は claude/kind-ride-fl794g、viewer/threejs は claude/vigilant-keller-tjh43q)を確認
- 判断: 元フォルダは git archive で作業用の一時領域に取り出して読むだけにする(この作業ブランチには元フォルダ自体を置かない)
- 判断: 形は元の C++ の場面構築コードをそのまま実行して取り出し、描画部(render.cpp)だけを書き出し器に差し替える(同系列 s09/s12 の先行と同じ方式)
