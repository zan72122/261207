# R2_center — ノルマ表（中央都市とアクロポリス）
町割りは峰 C=(0,CZ=-238) を中心とする極座標。輪 k（0..4）の外半径は 105−10.5k、角 a は +z から右回り。軸線は大通り→階段 5 本→大階段 3 本。
規則の流れ: `Terraces`(造成) → `GateDistrict`/`HillCity`/`Acropolis` → `Dress*`。ファイル: plan(材質と造成) / houses(住宅 18+5 種と街具) / landmarks(公共建築 9 種) / gate(A) / hillcity(B) / palace(C) / life(庭・魚・泡・物語) / dress(付着) / assets.cpp(部品 `c2_*`)。

| 区画 | 目玉 | 中物 | 小物 | 痕跡 | 物語 |
|---|---|---|---|---|---|
| A 都市の門と大通り | `CityGate` 双塔と葱花アーチ (0,9,−100) | `Stoa` 列柱館×4 (±8.6 / ±17.4, −111)、`PearlGuild` 二枚貝屋根の真珠採りギルド (−13.6,−120)、`WeaverGuild` 階段破風の機織りギルド (13.6,−120)、`Fountain` 海馬の噴水 (0,−119)、`RowS` の町家 | 街灯・水色灯・珊瑚の並木・花台・ベンチ・旗・屋台・東屋・ゴンドラ・灯持ち像・垂れ幕（10 種以上） | 大通りの轍、転がった真珠の列、隅に吹き寄せた貝 | 噴水の手前で真珠の荷車が片輪を失い、小魚が一列に並んで真珠をギルドへ運ぶ (1.9,−109) |
| B 斜面の市街 | `Library` 大図書館（輪1, a=14.5°）、`ClockTower` 潮時計の塔（輪2, a=−14.5°, 全高 27m） | `Baths` ドーム浴場（輪0 左）、`MarketHall` 貝屋根市場（輪0 右）、`RoofGarden` 空中庭園×2、`Odeon` 大貝の野外劇場、`PearlMill` 泡車の真珠磨き場、`RoundTemple` 円堂、`SkyBridge` 空中回廊 (0,25,−145)、町家・塔屋 | 凧・街灯・並木・旗・花台・ベンチ・屋台・樽・階段の像・階段路地 | 輪道の轍、継ぎ直した古い擁壁、路地の付着 | 凧が時計塔に絡まり、小さな海馬が糸を登って外しに行く。長い梯子が立て掛けてある (−19,40,−160) |
| C アクロポリス | `GreatPalace` 真珠の冠の大宮殿 (0,50.2,−238)、全高 60m（冠の真珠の頂 y≈110） | 翼棟・ドーム館・大貝の正面玄関・副塔 10 基・円形稜堡・温室・円堂・冠を回る魚の輪 | 花壇・蓮の池・方尖柱・庭の灯・前庭の灯と木・くらげ・エイ | 泡が残した真珠の糸、城壁の足元の珊瑚、行列の花びら | 金の軌道から落ちた真珠を老いた亀が背負って返しに来る (−9.5,99,−228) |

## --stats（12,051 インスタンス、固有 580 万・延べ 4,650 万三角形、灯り 161）
| zone | hero | mid | small | trace | story |
|---|---|---|---|---|---|
| R2_center/A | 1種/1 (city gate of the two shell towers×1) | 5種/30 (colonnaded hall×4, pearl divers' guild with a clam roof×1, sea-horse fountain×1, sea-silk weavers' guild×1, town house×23) | 13種/247 (aqua lamp×4, beached gondola×2, city banner×2, coral street tree×4, flag×2, lamp post×20, lamp-bearing statue×2, market stall×2, nautilus bench×2, planter×12, quay kiosk×2, reef tuft×170, street furniture×23) | 3種/575 (cart ruts worn into the avenue paving×1, shells drifted into the corners×573, spilled pearls rolling down the avenue×1) | 1種/1 (a pearl cart lost its wheel; little fish queue up to carry the spilled pearls to the guild×1) |
| R2_center/B | 2種/2 (great library×1, tide clock tower×1) | 10種/79 (bubble pearl mill×1, domed baths×1, hanging gardens×2, odeon under a giant scallop×1, round temple×1, shell observatory×1, shell-roof market hall×1, sky corridor over the avenue×1, tower house×15, town house×55) | 9種/463 (bench, stall or barrels×55, flag×25, garden coral×205, kite×10, planter×29, stair lane×9, stair statue×10, street lamp×72, street tree×48) | 3種/626 (growth in the lanes×556, older, darker courses in a mended wall×65, wheel ruts on the ring street×5) | 1種/1 (a kite is caught on the tide clock; a little sea horse climbs the string while the other kites still fly×1) |
| R2_center/C | 1種/1 (great palace with the pearl crown×1) | 8種/35 (domed pavilion×2, orangery×6, palace turret×10, palace wing×2, portico with a giant scallop×1, ring shoals circling the crown×1, round bastion×6, round temple×7) | 12種/626 (court lamp×2, court tree×2, drifting jellyfish×10, garden bed, pool or obelisk×85, garden lamp×29, lotus pool×15, maiden of the great stair×6, manta×1, pearl obelisk×2, procession flag×6, reef on the hill flanks×462, stair lamp×6) | 4種/8 (pearls left behind by rising bubbles×4, petals left on the great stair by the last procession×1, reef growing over the rampart feet×1, strings of pearls grown along a bubble stream×2) | 1種/1 (an old turtle carries the fallen pearl back up to the golden orbit of the crown×1) |

| module | instances |
|---|---|
| R0_world | 0 |
| R2_center | 12052 |

| shape | instances | instanced triangles |
|---|---|---|

| heaviest unique shapes | triangles |
|---|---|
| bake:R2_center:RoofGarden0 | 158532 |
| bake:R2_center:Baths | 113084 |
| bake:R2_center:LibraryBody | 104186 |
| bake:R2_center:TH4 | 100584 |
| bake:R2_center:PearlGuild | 91324 |
| bake:R2_center:Observatory | 89752 |
| bake:R2_center:TH8 | 71288 |
| bake:R2_center:TH1 | 71000 |
| bake:R2_center:ClockTower | 69184 |
| bake:R2_center:Turret2.5_30_4 | 68580 |
| bake:R2_center:TWH1 | 65750 |
| bake:R2_center:TWH4 | 63442 |

## 境界と座標
- 門の敷居 (0,9.0,−98..−102)。大通り y=9.05→12.55（z −97.6..−129.6）。横道は西 (−33,H,−106)・東 (33,H,−107) で自然地形の高さに着地（幅 3.2m）。
- 輪の高さ 14.5 / 19 / 23.7 / 28.6 / 34、アクロポリス 39.3 / 44.7 / 50.2。輪の端は自然の斜面へ溶ける（輪 4 は背面 ±126° まで）。
- 城壁の背面だけ z −290 まで出る（z −275 より奥は無主地）。

## 弱い所
- 輪 0〜2 の両端（|a| が 20°〜33° より外）は擁壁と付着だけで、隣区画の家並みが無いと街が急に途切れて見える。
- `--shot aerial` は構図の上端で冠の真珠が切れる（この区画では直せない）。
- 主カメラでは大通りの下半分が都市の門と R1 の泡の列に隠れる。階段は門の上に見える。
- 固有形状は 580 万三角形で上限 600 万に近い。足すときは `Baths`（11 万）・`RoofGarden`（16 万）と副塔（5〜7 万×17）から削る。
