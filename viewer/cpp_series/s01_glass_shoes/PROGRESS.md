# PROGRESS — viewer/cpp_series/s01_glass_shoes

- 12-24 19:04 UTC 調査開始。元作品(origin/claude/funny-volta-tfe2av)と先行例(viewer/tsumugi は claude/kind-ride-fl794g、viewer/threejs は claude/vigilant-keller-tjh43q、同系列の s12 の書き出し器)を確認
- 判断: 元フォルダは git worktree で作業用の一時領域に取り出して読むだけにする(この作業ブランチには元フォルダ自体を置かない)
- 判断: 成果物はセッション指定ブランチ claude/busy-archimedes-h6h6o3 に積む。PR は作らない
- 12-24 19:22 UTC 書き出し器 tools/export.cpp を作成(元の場面構築とパストレーサーをそのまま使い、頂点と床テクスチャに色を焼き込んでから削減)。低品質の試走が通った
- 判断: 顔の中心(目の間のやや奥)から 13.5cm 以内の肌・目・眉・まつげ・ティアラは削減せず、他の部分で 200 万三角形に収める
