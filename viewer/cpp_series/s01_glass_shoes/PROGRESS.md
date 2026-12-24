# PROGRESS — viewer/cpp_series/s01_glass_shoes

- 12-24 19:04 UTC 調査開始。元作品(origin/claude/funny-volta-tfe2av)と先行例(viewer/tsumugi は claude/kind-ride-fl794g、viewer/threejs は claude/vigilant-keller-tjh43q、同系列の s12 の書き出し器)を確認
- 判断: 元フォルダは git worktree で作業用の一時領域に取り出して読むだけにする(この作業ブランチには元フォルダ自体を置かない)
- 判断: 成果物はセッション指定ブランチ claude/busy-archimedes-h6h6o3 に積む。PR は作らない
- 12-24 19:22 UTC 書き出し器 tools/export.cpp を作成(元の場面構築とパストレーサーをそのまま使い、頂点と床テクスチャに色を焼き込んでから削減)。低品質の試走が通った
- 判断: 顔の中心(目の間のやや奥)から 13.5cm 以内の肌・目・眉・まつげ・ティアラは削減せず、他の部分で 200 万三角形に収める
- 12-24 20:44 UTC ビューワー(index.html)と梱包(tools/pack.py)を作成。本番焼き込み版で表示・操作を確認(204万三角形)。顔まわりの髪飾り復活、台座の放射状の筋と色ガラス靴の誤判定を直して焼き直し中
- 判断: 頭の中心から 17cm 以内の三角形(ティアラ・髪飾り・首飾り)は削減しない
- 12-24 21:17 UTC 台座が削減で凸凹になったので、同じ輪郭の回転体に作り直して焼き直し中。CONVERSION.md を作成
