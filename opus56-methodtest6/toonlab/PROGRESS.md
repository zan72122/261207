# PROGRESS — ToonLab/texgen 検証試行

時刻は JST。締切 2026-12-30 22:00。

- 10:35 着手。対象を特定：`ToonLab/texgen` の名のリポジトリは無く、実体は npm `@call-me-sensei/toonlab` の `texgen`（MIT・プリセット 69 種が一致）
- 10:40 MapSynth の素材を探索：リポジトリ内・ホーム・npm・Web 検索のいずれにも無し。手順 3 の代替規定に従い、汎用素材（ambientCG、CC0、Wikimedia Commons 経由）を使う
- 10:45 texgen のソースを読了（実行はしていない）。DESIGN.md を作成
- 10:50 自作生成器 `gen/` の初版。木目・布・金属の 3 素材が 1024px で焼けることを確認

STATUS: IN PROGRESS
- 10:56 共通シーン（台座・球・筒・波板、同一照明）と撮影・検証・計測ツールを作成。再現性の検証は全項目合格（Node 2 回、別プロセス、行分割、Chromium 4 並列、QuickJS で一致）
- 10:57 基準素材 WoodFloor061 / Fabric081A を配置し、タイル寸法・板幅・目数・色味を揃えたレシピで初回比較。自作側の弱点を確認：木は年輪が等間隔すぎ・目地が強すぎ、布は 1 目 5px の密度でざらつく。金属の基準素材は選定中
