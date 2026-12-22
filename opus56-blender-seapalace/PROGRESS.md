# PROGRESS — プリンセスと真珠の海底宮殿（Blender 5.2.3 / Cycles / Opus 5.6）

STATUS: IN PROGRESS

## 前提の解釈（2026-12-22）
- 正本は BRIEF.md（Blender枠）。TECH.md は Web 枠と共用の技術条件なので、共通する項目（真の3D／OKLCH／GIとHDR／資料研究と出典／原画との並置比較／外部批評と敵対的レビュー／顔のゲートと確定版の保全／完了マーカー）を適用する。
- TECH.md のうち **適用しない** もの：`window.__game`、`dist/index.html` 単一ファイル、iPad タッチ操作、WASM。理由＝この枠の成果物は .blend と静止画・動画であり、BRIEF の完了条件に含まれないため。
- `~/workspace/3d-adversarial-review/PROMPT.md` と `~/workspace/bubblelight-game/TECH.md` は **このMacには存在しなかった**。S0〜S3 の重大度つき敵対的レビューを、新鮮な目のサブエージェントで自前で回して代替する。
- 並行制作（icepalace / nightforest）が同じ GPU を使っているため、`scripts/bl.sh` でこの枠の Blender 同時起動数を最大2に制限する。

## 作業ログ
- 08:45 環境確認：Apple M5（GPU 10コア）/ 32GB / Blender 5.2.3 LTS / Metal。ffmpeg 無し（動画は Blender 内蔵 FFmpeg を使う）。
- 08:50 共通基盤：`scripts/bl.sh`（スロット付き実行）、`scripts/sealib.py`（OKLCH→線形Rec.709、純白・純黒・無彩灰を assert で禁止、メッシュ・ノイズ・ノードの部品）。
- 08:52 人体の出発点に Blender Studio「Human Base Meshes v1.4.1」（CC0）を取得（ext/hbm、出典は RESEARCH.md）。顔・体型・ポーズ・肌・髪・衣装は自作で作り替える。

## HKMBA2022（M2 / 16GB / Blender 5.1.2）での再開（2026-12-22 08:57〜）
- 移送されていなかった `ext/`（人体ベースメッシュ、Pythonライブラリ）と `RESEARCH.md` を作り直す。HBM v1.4.1（CC0）を再取得、`ext/pylib` に numba/scipy/scikit-image/Pillow。
- WebSearch はこの環境のモデル設定の都合でエラーになるため、資料は Wikimedia Commons / Wikipedia 等の公開ページを直接取得して調べる（`scripts/refs.py`、出典は `reference/web/SOURCES.md`）。
- このMacは **バッテリー駆動**（再開時 82%）。電源が切れても失われないよう、こまめに保存・push する。
- 09:15 `scripts/caustics.py`：波面スペクトル→スネルの法則で光子を屈折→受光面へ積算する**実計算のコースティクス**（ボロノイ模様の代用ではない）。RGBで屈折率を変え、色のにじみも出す。周期タイル14m・8秒ループ。
- 09:20 `scripts/env.py`：太陽（90m先のスポット＋コースティクス投影）、青い環境、散乱・吸収の水ボリューム、水面（全反射あり）、砂（解析式の起伏と砂紋）。960x540・48spp が約16秒で、ボリューム込みの一発レンダリングが実用になることを確認。
- 09:25 `SPEC.md` をこのMac向けに更新（メモリ予算・3構図・プリンセス座標系・担当分け）。
- 09:35 部品ごとの指示書 `notes/PARTS.md` を作成。宮殿・サンゴ・ドレス・髪・真珠貝を別々の担当（サブエージェント）で並行制作。動的ワークフロー機能は人の事前確認が必要な設定で起動できなかったため、通常のサブエージェントに切替えた。
- 09:40 **顔 v2**（`scripts/princess_face.py`）：手作業の押し引きをやめ、解剖学的ランドマーク約40点＋瞼の相似移動から解く滑らかな変形に作り直した。眼球半径 12→16.6mm、虹彩半径 10.4mm。唇・瞼のマスクは元メッシュ座標で定義し、形とずれない。虹彩は放射状繊維・巻縮輪・縁の輪を手続きで描く。まつ毛・眉はメラニン吸収の実体の毛。
- 09:45 `scripts/backup.sh`：節目の控えを commit・push する（repo/ の本クローンが未完了の間は軽量クローン `cache/repo_light` を使う）。
- 09:50 `env.py` に**光のカーテン**を追加：水だけを照らす2本目の投影光（長い波による大きな集光）で、筋が斜めに差す。太陽側にも大きな明暗のむらを加えた。
- 09:55 構図テストの結果、プリンセスを (-0.30, 2.25)・+35°へ移動（旧配置では横顔になり、真珠が斜め後ろになるため）。`scripts/shots.py` をカメラの正本にした。
- 10:00 顔 v3：瞼を下げて驚いた目つきを解消、口角と頬を上げてやわらかい微笑みに。目の下・首のつけ根の段差を拡散で除去。統合スクリプト `scripts/scene.py` / `scripts/princess.py` を作成。RESEARCH.md を作り直した。
