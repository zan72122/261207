# R1_east「珊瑚の庭・東」ノルマ表

規則のファイル: `plan.sg`（全体計画。道・白砂の流れ・橋。同じ規則を造成・建物・装飾の 3 段で呼び直し、`phase` で分岐する）、`a_maze.sg`、`b_theatre.sg`、`c_hill.sg`、`mats.sg`（薄紫・水色・真珠の材質）、`assets.cpp`（自前の部品 8 種: 生け垣、トピアリー、藤房、反響板の貝、オウムガイ、鞍、砂紋、屋根貝。いずれも `e1_`）。

| 区分 | R1_east/A 生け垣の迷路庭（x 12..56, z −41..+10） | R1_east/B 貝の音楽堂とイソギンチャクの原（x 12..52, z −72..−30） | R1_east/C 東の丘（x 34..78, z −72..+10） |
|---|---|---|---|
| 目玉 | タツノオトシゴ 3 頭が担ぐ真珠の天球儀 `Armillary` (20.5, −32) | ホタテの反響板の音楽堂 `Stage`＋`e1_bandshell` (25.5, −59.5)、高さ約 10m | オウムガイの灯台 `NautilusTower` (42, −64.5)、高さ約 13.5m、口に暖色の大灯 |
| 中物 | 海藻のパーゴラ `Pergola`（東口→迷路）、貝の門 `MazeGate`×4、刈り込み塔 `NodeTopiary`、厩 `StableHouse` (30, −6)、馬場 `Paddock` (44, −1.5) | イソギンチャクの原 `Meadow`、反り橋 `Bridge` (34.7, −44.6)・(36.7, −22)、白砂の泉 `SandSpring`、砂だまり `SandPool`、竪琴・巻貝オルガン・太鼓・法螺、楽器工房 `Workshop` (15.8, −65.5) | 螺旋の道 `SpiralRoad`（1.1 周、+3.7m）、真珠の棚田 `LineE/LineN` 13 段、星見の家 (60.5, −55)、潮風車 `Mill` (52.5, −37.6)、小屋 4 型 `Hut` 6 棟 |
| 小物 | 門の真珠、壺、貝の長椅子、貝の水盤、イソギンチャク鉢、足元灯、時刻の灯、刈り込み車、小像、欄干、飼い葉桶、海藻の俵、障害の横木、草を食むタツノオトシゴ | 貝の椅子、舞台の足元灯、灯りの柱、吊り灯籠、譜面台、貝琴、楽器箱、早く来た客、貝の腰掛け、原の灯、くらげ、小魚の群れ | 棚田の標（灯と旗）、かかし、牡蠣の籠、庭の灯、螺旋の灯、油壺と縄、灯台守の長椅子、霧の鐘、海藻干し、手押し車 |
| 痕跡 | 浮いた敷石、散った花びら、真珠の足あと、刈り屑の山、掃いた砂紋、こぼれた草、尾の輪の跡 | 倒れた椅子、席に落ちた番組表、舞台壁のフジツボ、流れの砂紋 | 塔の根元のフジツボ、灯台守の落とした真珠、棚田の壁から落ちた石、壁に寄った砂 |
| 物語 | 南の門から真珠を落としながら歩いた子亀が、天球儀の手前で眠っている (16.5, −28)。跡は迷路の規則どおりに歩くので生け垣を横切らない。庭師が生け垣を半分刈ったまま梯子を残している (24.5, −39.9) | 指揮のタツノオトシゴと小魚の合唱の稽古。遅刻した一匹が楽譜を持って通路を急ぐ | その日の真珠を数える二頭と、転がっていった一粒 (56, −1.2) |

増幅の要点: 迷路は 10×12 升の二分木迷路（各升が北か西へ必ず開くので全部の升がつながり、どこからでも中庭へ着ける）を `hash` で生成し、中庭からの距離で刈り方と色を決める。棚田は「目標の高さに届くまで斜面を登る」探索で等高線を求める。原の色は抽選でなくゆっくりしたむらで決める。

## --stats の表（単独で読み込んだ最終状態）

| zone | hero | mid | small | trace | story |
|---|---|---|---|---|---|
| R1_east/A | 1種/1 (armillary carried by seahorses×1) | 5種/15 (clipped spiral×10, maze gate×2, paddock×1, seahorse stables×1, weed pergola×1) | 17種/107 (anemone pot×8, bales×1, balustrade×5, bench×11, clipping barrow×4, garden lamp×7, gate pearl×19, grazing seahorse×8, hour lamp×4, jump×3, path lamp×11, pergola lantern×6, shell bath×5, small statue×3, trough×1, urn×6, yard things×5) | 7種/19 (fallen petals×1, heap of clippings×1, heaved flagstone×8, pearl trail×1, raked sand×1, spilled grass×1, tail loops in the sand×6) | 2種/2 (baby turtle asleep at the end of its pearl trail×1, gardener left the hedge half clipped×1) |
| R1_east/B | 1種/1 (shell theatre×1) | 9種/10 (anemone meadow×1, conch horns×1, instrument maker's workshop×1, jelly drum×1, sand pool×1, shell bridge×2, shell harp×1, spring of white sand×1, turret-shell organ×1) | 13種/214 (early guest×29, footlight×9, garden lamp×6, jellyfish×7, lantern mast×6, meadow lamp×3, music stand×6, open instrument case×1, shell chair×88, shell seat×3, shell xylophone×1, shoal over the meadow×1, string lantern×54) | 4種/7 (barnacles on the stage wall×1, programmes dropped between the seats×1, ripples of the running sand×1, toppled chair×4) | 1種/1 (choir rehearsal and the late singer×1) |
| R1_east/C | 1種/1 (nautilus lighthouse×1) | 8種/20 (current mill×1, hut under the ridge×1, paddy hut×1, paddy terrace×13, spiral road×1, star house with its telescope×1, urchin hut×1, whelk hut×1) | 10種/103 (barrow×1, basket of oysters×12, fog bell×1, garden lamp×13, keeper's bench×1, oil jars and rope×1, paddy marker×51, paddy scarecrow×12, spiral lamp×9, weed drying rack×2) | 4種/100 (barnacles on the tower foot×1, pearls left by the keeper×1, silt drifted against the wall×55, stones slipped from the paddy wall×43) | 1種/1 (the day's pearls being counted, one rolled away×1) |

インスタンス 36,363、固有形状 600 万三角形（上限 600 万ちょうど付近）、配置後 1.65 億三角形、灯り 161。統合状態（R0_hall・R1_center・R1_west と同時）でも同じ表がノルマを満たすことを `--check` で確認した（自分の分は 35,485 個）。

| heaviest unique shapes | triangles |
|---|---|
| bake:R1_east:StableHouse | 515560 |
| bake:R1_east:Knoll0 | 307850 |
| bake:R1_east:Knoll1 | 275530 |
| bake:R1_east:Organ | 155696 |
| bake:R1_east:Barrow | 133680 |
| bake:R1_east:NautilusTower | 131640 |
| bake:R1_east:Hut2 | 115768 |
| bake:R1_east:SandSpring | 108896 |
| bake:R1_east:StarHouse | 101288 |
| bake:R1_east:Workshop | 87358 |
| e1_bandshell|r=6.9|mat=e1_shell_in|mat_outer=e1_shell_out | 82596 |
| bake:R1_east:Armillary | 82328 |

## 弱い所
- **統合時は細部の抽選が変わる**: エンジンの乱数の種が規則名の内部番号（読み込み順で決まる）に依存するので、他の区画を足すと、散布の位置や色の抽選が単独の画像とずれる。迷路の形（`hash`）・道・建物・目玉の位置は変わらない。
- 固有形状は上限いっぱい。減らすなら `Knoll` 2 種（計 約 60 万）と `StableHouse` から。
- x=78 と z=−72 で植え込みが切れ、俯瞰では縁が直線に見える。外側は担当なしの裸地なので、統合側で薄く散らすとよい。
- 灯台の口は横顔では隔壁の縁が細い板に見える。
- 棚田の壁と小径が交わる所は、壁が道を横切ったままの箇所がありうる（全交点は見ていない）。
