# PROGRESS — MengTo/Skills 適用試行（対象：B8 雲海に浮かぶ駅と姫）

- 開始：2026-12-30 12:25 JST ／ 締切：2026-12-30 22:00 JST
- 作業ブランチ：`claude/relaxed-franklin-wj57cf`
- STATUS: 進行中

## 対象
- 元：ブランチ `claude/friendly-hamilton-mgw49r` の `opus56-burn-wave2/w2_game_b8_cloud/`（コミット `fa0e139`、STATUS: COMPLETED）。完成済みなので B6・B5 への切り替えはしていない
- 複製：`game/`（描画・遊びのソース、`dist/`、検査と道具。形の生成用 `convert/`、姫の生成用 Python、監査の記録は写していない）
- 複製のソースを組み直すと、元の `dist/app.js`・`dist/decode.js` とバイト単位で同じになることを確認した。`baseline/` に改修前の3ファイルを残す（資材は `game/dist/assets` を共用）

## ログ（JST）
- 12:25 着手。対象のブランチを探し、3スキルを読んだ
- 12:30 複製と組み直しの確認。手順を48項目に分けて DESIGN.md へ
