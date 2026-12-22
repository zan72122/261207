# coral（サンゴ礁）— 担当メモ

## 引き継ぎ状況
前のマシンの `scripts/coral.py / coral_core.py / coral_grow.py`（SDF→surface nets→縮約の成長系）をそのまま引き継いだ。
`cache/coral/*.npz` は移送されていなかったため、全種を `scripts/dev_coral_py.sh scripts/coral_grow.py` で再生成した。
既存の `renders/dev/coral_r01_hero.png`（黄色ミドリイシ corymbose, `acro_yellow_a`）は良好な水準だったのでそのスタイル（procedural tissue shader = `coral.coral_mat`）を全ての「生きた群体」種に踏襲した。

## 出典（reference/web/SOURCES.md に登録済みの写真を実際に Read で確認）
- `Acropora_humilis_Maldives.jpg` / `Acropora_humilis,_coralitos.jpg`（MDC Seamarc Maldives / Kerryn Johns, CC BY系）→ 茶色の太い指状群体 `acro_brown_finger` の房の太さ・色（暗赤褐色〜桃がかった先端）の参考。SPEC色表の「ミドリイシ茶」を基準に採用し、写真のより赤紫な彩度までは寄せていない（シーン全体の色設計=SPECの統一パレットを優先する判断）。
- `Acropora_hyacinthus-multilevel.jpg` / `Fagatele_Bay_Corals.jpg`（Chaloklum Diving / NOAA, CC/PD）→ テーブルサンゴ `table_pink` の、水平に重なる段々の皿状シルエットの参考。
- `Leaf_plate_montipora.gk.jpg` / `Vi_-_Montipora_capricornis_-_1.jpg`（Grendelkhan / Emőke Dénes, CC BY-SA）→ 葉状コモンサンゴ `leaf_common` の波打つ縁・層状の参考。
- `Coral_(Diploria_labyrinthiformis)...jpg`（Diego Delso, CC BY-SA 4.0）→ ノウサンゴ `brain_green` の迷路状の溝パターンの参考。実物は溝が深く穴的な印象もあるため、**溝を浅く・丸く**(「溝は浅く可愛く」の指示通り)変更し、トライポフォビア的な密集穴に見えないよう線状の迷路のみ使った（穴・ドットパターンは一切使っていない）。
- `reference/benchmark_sea.jpg`（マヨット島の実写サンゴ礁）→ 黄色と茶のミドリイシが白砂の上で寄り集まる基本構図・コースティクス網の物差し。レイアウト（`coral_layout.py`）の「岩の土台に種類の違う群体が押し合って育つ塊」の直接の参照元。
- ソフトコーラル・海綿・岩・石灰藻・貝殻片/小石は、該当する写真が `reference/web/coral` に無かったため、一般的なサンゴ礁の知識（レザーコーラル/Sarcophyton のロブ状傘、タルカイメンの杯状の大孔、石灰藻の桃〜藤のまだら、割れた二枚貝の放射肋）から**想像で**造形した。実物資料との突き合わせはできていない —既知の弱点として下に明記。

## 設計判断
- **成長エンジンの使い回し**：`digitate()`（SDFで房を作り corallites() で表面にポリプを散らす既存関数）に `flat` / `flat_axis` を追加しただけで、同じコードから7形態を作った：
  - 黄色コリンボース2変種（`acro_yellow_a` 既存 / `acro_yellow_b` 新規、別シード・別ドーム形状）
  - 茶色の太い指状群体（`acro_brown_finger`：房を太く・本数を減らし、twin/bud を増やして茂みらしく）
  - 桃色ハナヤサイサンゴ（`cauliflower_pink`：房を極小・高密度・ほぼ全球状に）
  - テーブルサンゴ（`table_pink`：`R` を扁平にしつつ `flat=2.7, axis=Z` で房の断面を潰し、`hub`/`kblend` を上げて隣の房を融合＝連続した皿に）
  - 葉状コモンサンゴ（`leaf_common`：`flat=2.3, axis=Y` で垂直な波打つ板状に）
  - ウミウチワ（`fan_purple`：`R` をY方向に強く潰しつつ `flat=1`・`hub`/`kblend` を低く保ち、房を融合させずに立体の網状のまま＝「板ではない」を担保）
  - 立ち木状の太枝群体（`tree_big`：新規 `treeform()` — L-system的な再帰分岐で数本の太い枝が上へ分かれていく、corymbose とは別の成長アルゴリズム）
- **単純な押し出し球体系**：岩・ペブル・貝殻片・海綿・ソフトコーラル・ノウサンゴは SDF を使わず、`coral_core.icosphere()`（新規追加、純numpy）を変位させるだけの軽量な生成にした（`coral_grow.boulder / brain_boulder / soft_coral / sponge`）。理由：これらは枝分かれ構造を持たないので、重い Field パイプラインを通す必要がなく、ポリゴン予算も大幅に節約できる。
- **色**：全て `sealib.ok()` を通し、SPEC の色表（ミドリイシ黄/茶、桃サンゴ、藤サンゴ、青緑アクセント、白砂）を軸に拡張。岩・立ち木・ペブルは「彩度ゼロの灰」が禁止なので、暖かみを残した低彩度の茶灰（例 L.55 C.035 H68）にしている。使用した正確な OKLCH 値は `cache/palette_coral.json`（`coral.py` 実行時に `sl.dump_palette("coral")` で出力）を参照。
- **LOD**：`coral_grow.cached(name, lod)` が `final` と `preview` を同時に生成してキャッシュする。`preview` は高解像度サーフェスネットから直接再デシメーション（既存の `coral_core.decimate` を再利用、`maxiter` を調整可能にした）。
  - **既知の弱点**：分岐が密で小さなポリプ凹凸（コラライト）が多い種（`acro_yellow_a/b`, `cauliflower_pink` 等）は、二次関数収縮の縮約アルゴリズムが法線反転チェックに引っかかり、目標の「1/6程度」まで縮まらない（実測で final比 70〜86%程度にしか落ちない種がある）。`acro_brown_finger` のように房が太く数が少ない種は 25%まで素直に落ちる。縮約アルゴリズム自体（`coral_core.py` の二次誤差簡略化）を書き換える時間は取れなかったため、実用上は「preview を使うと多少軽くなる」程度に留まる。遠景で負荷が気になる場合は `coral_layout.py` の `SCATTER_BOX` の密度を下げるのが次善策。

## 配置（coral_layout.py）— 統括による引き継ぎ
- 当初 `build_reef(collection, lod)` は自分で実装した（統括の 2026-12-22 09:55 改訂のプリンセス中心 `(-0.30,2.25)` 半径1.2m・中景カメラ視線 keep-clear を反映済み）。
- 作業途中、統括が「担当エージェントの配置作業が納品水準に届くのが遅い」と判断し、`scripts/coral_layout.py` を統括自身の実装で**全面上書き**した（旧版は `scripts/archive/coral_layout_v0/` に保存されて残っている）。統括版は知丘（mound）ごとの地形付きロック生成・大きい群体から順に詰めるグリーディ配置・近景/遠景の破片散布など、より作り込まれた配置ロジックになっており、`coral.py` に追加された `shared_mesh()`（メッシュ共有の薄いラッパー、統括が追記）と `VARIANT`（`acro_lilac`/`acro_peach`/`cauliflower_aqua` の色違い再利用）に依存する。
- この引き継ぎを確認した上で、**`coral_layout.py` には手を入れず**、自分の担当ファイル（`coral.py` / `coral_core.py` / `coral_grow.py`）の種の品質を上げることに専念する方針にした。統括が追記した `coral.py` の `VARIANT`/`shared_mesh` は自分の既存コードと衝突しておらず、互換性を確認済み。
- 統括の初回の粗レンダー（`renders/wip/v01_wide_rough.png`）取得後に、以下の実体バグを発見・修正した（`cache/coral/*.npz` を更新済みなので、再レンダーすれば改善が反映される）：
  - `table_pink` / `leaf_common`：土台（トランク階層／ハブのスカート）にまで `flat` 潰しがかかっていたため、融合部にメッシュの穴ができていた。房側のみに `flat` を限定して解消。`leaf_common` は追加で「完全に1枚の板へ融合」を狙うと（`kblend`を強くすると）コラライト質感が消えて丸い塊に劣化したため断念し、「複数の広めの葉状房が重なる群体」という、より控えめだが破綻のない形に調整した（下記の弱点にも明記）。
  - `tree_big`：分岐数パラメタの実質的なバグ（`rng.integers` の排他的上限＋半径減衰が速すぎて早期に成長打ち切り）で、枝が数本の棒状にしかならなかった。`levels/fork/r_decay/min_r` を調整し、根元から複数本の主幹が立つ `n_trunks=3` を追加して樹冠がしっかり茂るよう修正。
  - `brain_green`：溝パターンの正弦波周波数に対してメッシュ解像度が粗く、意図しない「規則的な穴の格子」に見えるエイリアシングが出ていた（トライポフォビア的な密集穴は絶対NGのため重大なバグとして最優先で修正）。`subdiv` を上げて溝の波長を滑らかにサンプリングし、溝の周波数も下げて「浅く可愛い」曲がりくねった一本の迷路模様になるよう修正（ポリゴン数も 20,480→327,680 に増加、下記のポリゴン予算に反映済み）。

## 固有ポリゴン（final lod 合計、実測）
acro_yellow_a 300,000 / acro_yellow_b 270,000 / acro_brown_finger 330,000 / cauliflower_pink 200,000 / table_pink 260,000 /
leaf_common 170,000 / fan_purple 160,000 / tree_big 340,000 / brain_green 327,680 / soft_pink+soft_cream ≈10,500 /
sponge_barrel+sponge_tube ≈10,400 / rock×3 ≈61,400 / shell_frag×2 ≈2,600 / pebble×2 ≈1,600
**合計 約244万ポリゴン**（予算400万以下に対し余裕あり。`acro_lilac`/`acro_peach`/`cauliflower_aqua` の3色変種は統括が追加したが、メッシュは既存種を再利用するので追加ポリゴンはゼロ）。

## 未解決・正直な弱点
- ソフトコーラル・海綿・岩・貝殻片は実物写真と並べた検証ができていない（出典が reference/web に無かったため）。形は一般知識からの想像。
- decimate の preview 縮約が種によっては目標(1/6)に届かない（上述。`acro_yellow_a/b`, `cauliflower_pink` は final比 約70〜86%までしか落ちない）。
- `leaf_common` は穴バグ修正後、「完全融合した1枚の葉板」ではなく「房が複数重なる群体」に落ち着いた。見た目はやや茶色ミドリイシに近く、資料写真ほど明確な「葉状の板」には見えない — 時間制約により妥協した点として正直に報告する。
- `fan_purple` は房を融合させずに立体網状を保っているが、実写のウミウチワほど「編み目状に平らに広がる」印象は弱く、放射状の棘の茂みに近い見え方になっている。
- `brain_green` は大幅改善したが、最も深い溝の一部にごく僅かな粗さが残る（致命的ではないレベル）。
- `coral_layout.py` は現在統括の実装であり、自分はレイアウトの品質には直接関与していない（上記参照）。
