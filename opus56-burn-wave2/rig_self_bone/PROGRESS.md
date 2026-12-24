# PROGRESS — プリンセスへの自前ボーン入れ＋アニメーション

- 開始 2026-12-24 18:42 JST／ハードストップ 2026-12-25 16:30 JST
- 作業ブランチ：`claude/kind-ride-fl794g`
- 入力：`../rig_redesign_princess/princess_rig.glb`（読むだけ。書き換えない）

## 成果物の状態
| 物 | 状態 |
|---|---|
| princess_rigged.glb | 初版あり（骨 41 本・3 つの動き）。検査と調整の途中 |
| viewer.html | 初版あり |
| shots/（18点） | 未着手 |
| RECORD.md | 未着手 |

## ログ
- 18:42 入力と前の担当の記録（RECORD.md・PROGRESS.md・関節の推定コード）を読んだ
- 18:55 前の担当の生成コードを複製して走らせ、入力とバイト単位で同じ GLB ができることを確認。各頂点に部品名を付けた（data/labels.npz）
- 19:00 外形の断面から関節を実測（data/joints.json）。骨 41 本とウェイト、3 つの動きを自作コードで作り、three.js で再生できる初版 GLB を書き出した
