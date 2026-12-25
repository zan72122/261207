# 区画 tower の申し送り

## 支えの検査（`tools/supportcheck.mjs`）で残る物と理由
- `tower_pave_pod` 16件・最大2.96m：基壇の天面の敷石。下は基壇の擁壁が囲み、擁壁の底は全周で地面より 0.5m 以上深い（seed 1 で計測、南面は画像 s1 でも確認）ので隙間は見えない。
- `tower_pave_ave` 2件・最大1.01m：噴水（204,-520）の東側の敷石。下に石積みの土台（`u_stone`）を入れたので隙間は見えない（画像 s1）。検査は敷石だけを見るため件数は残る。
- `tower_drift` 1件・0.52m（seed 7 のみ）：上の敷石に積もった花びら。敷石に載っている。
- `tower_clump` 1件・0.34m（seed 7 のみ、131.4,-587.3）：未修正。

直した物：`tower_clump`（斜面に沿わせて沈め、水盤の土手をなだらかにした）、`tower_gallery`（日時計の広場の平場を回廊から離した）。

## 開いた端の検査（`tools/openends.mjs`）で残る物と理由
- `tower_main_s0`〜`s6`・`tower_turretA/B`：塔の各段を単品で上から見た口。組み上がると上の段・露台・花がふさぐ。塔全体を1つに組んで測ると、見える裏側は約0.8m²（表に出ている面積の1%未満）で、主に鐘の段のアーチ越しに見える壁の内側。
- `tower_gate`：門柱の天面。つぼみの飾りがかぶさる。
- `tower_rosette`：壁に貼る薄い金の花。裏は壁。
- `tower_pave_ring`・`tower_ruts_water`：下は地面。
- `tower_fountain`：水盤の縁の内側。水面との間に数cm見えるだけで、穴ではない。
- `tower_barrow`：板金の荷台の内側。縁は付けた。
- `tower_gallery`・`tower_arch`・`tower_urn` の LOD 2：遠景用の粗い形だけに出る。
- この検査は面の巻き順をそのまま使うため、巻き順が混ざった部品は穴が無くても出る（`tower_curb`・`tower_leaf`・`tower_bloom_sepal`・`tower_bud`・`tower_sepal` はこれで、巻き順を正したら消えた）。

## 共有側で気づいた点（こちらでは変更していない）
- 共有部品 `bush_flower` の近LODは 44,410 三角形で、1部品 30,000 の上限を超える。この区画では使わず `tower_clump` で代えた。
