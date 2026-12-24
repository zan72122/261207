# R2_center — ノルマ表（中央都市とアクロポリス）
町割りは峰 C=(0,CZ=-238) を中心とする極座標。輪 k（0..4）の外半径は 105−10.5k、角 a は +z から右回り。軸線は大通り→階段 5 本→大階段 3 本。
規則の流れ: `Terraces`(造成) → `GateDistrict`/`HillCity`/`Acropolis` → `Dress*`。ファイル: plan(材質と造成) / houses(住宅 16+8 種と街具) / landmarks(公共建築 9 種) / gate(A) / hillcity(B) / palace(C) / life(庭・魚・泡・物語) / dress(付着) / assets.cpp(部品 `c2_*`)。

| 区画 | 目玉 | 中物 | 小物 | 痕跡 | 物語 |
|---|---|---|---|---|---|
| A 都市の門と大通り | `CityGate` 双塔と葱花アーチ (0,9,−100) | `Stoa` 列柱館×4 (±8.6 / ±17.4, −111)、`PearlGuild` 貝の扇と大真珠を載せた真珠採りギルド (−13.6,−120)、`WeaverGuild` 階段破風と貝時計の機織りギルド (13.6,−120)、`Fountain` 海馬の噴水 (0,−119)、`RowS` の町家、`BorderLane` 西の街との境の小路、`BorderSquare` 東の街との境の井戸の小広場 (32.5,9.2,−103)、`SeaFront` 門の下の海壁（窓・滝・壁龕、x ±7.4..17, y 2.2..9.0, z −95.5） | 街灯・水色灯・珊瑚の並木・花台・ベンチ・旗・屋台・東屋・ゴンドラ・灯持ち像・垂れ幕（10 種以上） | 大通りの轍、転がった真珠の列、隅に吹き寄せた貝 | 噴水の手前で真珠の荷車が片輪を失い、小魚が一列に並んで真珠をギルドへ運ぶ (1.9,−109) |
| B 斜面の市街 | `Library` 大図書館（輪1, a=14.5°）、`ClockTower` 潮時計の塔（輪2, a=−14.5°, 全高 27m） | `Baths` ドーム浴場（輪0 左）、`MarketHall` 貝屋根市場（輪0 右）、`RoofGarden` 空中庭園×2、`Odeon` 大貝の野外劇場、`PearlMill` 泡車の真珠磨き場、`RoundTemple` 円堂、`SkyBridge` 空中回廊 (0,25,−145)、`StairGate` 金の門 (0,28.8,−164.5)、町家・塔屋 | 凧・街灯・並木・旗・花台・ベンチ・屋台・樽・階段の像・階段路地・樽と木箱・階段脇の植え込みと貝の灯り・家並みとの間の生け垣（`StairSide`）・擁壁の切れ目をふさぐ袖壁（`StairCheek`）・滝口の金の海馬 | 輪道の轍、継ぎ直した古い擁壁、路地の付着、外壁の根元に崩れて珊瑚に覆われた石（`WallFoot`） | 凧が時計塔に絡まり、小さな海馬が糸を登って外しに行く。長い梯子が立て掛けてある (−19,40,−160) |
| C アクロポリス | `GreatPalace` 真珠の冠の大宮殿 (0,50.2,−238)、全高 60m（冠の真珠の頂 y≈110） | 翼棟・ドーム館・大貝の正面玄関・副塔 10 基・円形稜堡・温室・円堂・冠を回る魚の輪・大階段の金の門 (0,39.5,−186) | 花壇・蓮の池・方尖柱・庭の灯・前庭の灯と木・くらげ・エイ | 泡が残した真珠の糸、城壁の足元の珊瑚、行列の花びら | 金の軌道から落ちた真珠を老いた亀が背負って返しに来る (−9.5,99,−228) |

## --stats（12,753 インスタンス、固有 5,859,830（上限 600 万まで残り約 14 万）・延べ 6,930 万三角形、灯り 175）
| zone | hero | mid | small | trace | story |
|---|---|---|---|---|---|
| R2_center/A | 1種/1 (city gate of the two shell towers×1) | 13種/45 (border lane between the central and the western quarter×1, border square with a shell well×1, colonnaded hall×4, corner turret of the sea wall×2, paved walk at the foot of the ring wall×1, pearl divers' guild with a clam roof×1, sea wall below the gate×6, sea-horse fountain×1, sea-silk weavers' guild×1, terminus of the ring street with buffer stops×1, threshold stone and pillars between the two quarters×1, town house×24, waiting court on the border of the eastern quarter×1) | 26種/254 (aqua lamp×4, barrels and crates×1, beached gondola×2, buffer stop×1, city banner×2, coral street tree×4, flag×2, garden on the border of the eastern quarter×1, lamp of the square×2, lamp post×32, lamp-bearing statue×2, low bed×5, low bed at the foot of the houses×14, market stall×2, nautilus bench×7, planted bank of the look-out×4, planter×22, planter on the sea wall×8, potted coral tree×1, quay kiosk×2, raised bed at the ring wall×22, reef tuft×87, reef tufts beside the western border lane×1, street furniture×19, waiting pavilion with a bench×1, weed hanging from the sea wall×6) | 4種/406 (cart ruts worn into the avenue paving×1, shells drifted into the corners×403, spilled pearls rolling down the avenue×1, worn steps from the quay to the square×1) | 1種/1 (a pearl cart lost its wheel; little fish queue up to carry the spilled pearls to the guild×1) |
| R2_center/B | 2種/2 (great library×1, tide clock tower×1) | 13種/99 (bubble pearl mill×1, cheek wall beside the great stair×10, coral grove at the end of a ring×10, domed baths×1, golden gate on the great stair×1, hanging gardens×2, odeon under a giant scallop×1, round temple×1, shell observatory×1, shell-roof market hall×1, sky corridor over the avenue×1, tower house×14, town house×55) | 18種/1431 (bench, stall or barrels×55, carpeted landing×4, flag×25, garden coral×177, golden sea horse feeding a cascade×10, growth along the house fronts×255, hedge between the houses and the great stair×32, kite×10, low reef belt outside the wall×560, planted step beside the cascade×40, planter×31, raised bed at the ring wall×20, reef on the rock at the end of ring street 2×53, shell lantern on the stair parapet×24, stair lane×8, stair statue×10, street lamp×70, street tree×47) | 4種/476 (blocks fallen from the outer wall, grown over×1, older, darker courses in a mended wall×65, shells swept into the lanes×405, wheel ruts on the ring street×5) | 1種/1 (a kite is caught on the tide clock; a little sea horse climbs the string while the other kites still fly×1) |
| R2_center/C | 1種/1 (great palace with the pearl crown×1) | 9種/36 (domed pavilion×2, golden gate on the great stair×1, orangery×6, palace turret×10, palace wing×2, portico with a giant scallop×1, ring shoals circling the crown×1, round bastion×6, round temple×7) | 16種/644 (carpeted landing×4, court lamp×2, court tree×2, drifting jellyfish×10, garden bed, pool or obelisk×85, garden lamp×29, golden sea horse feeding a cascade×6, lotus pool×15, maiden of the great stair×6, manta×1, pearl obelisk×2, planted step beside the cascade×30, procession flag×4, reef on the hill flanks×424, shell lantern on the stair parapet×18, stair lamp×6) | 4種/8 (pearls left behind by rising bubbles×4, petals left on the great stair by the last procession×1, reef growing over the rampart feet×1, strings of pearls grown along a bubble stream×2) | 1種/1 (an old turtle carries the fallen pearl back up to the golden orbit of the crown×1) |

| module | instances |
|---|---|
| R0_world | 0 |
| R2_center | 13956 |

| heaviest unique shapes | triangles |
|---|---|
| bake:R2_center:RoofGarden0 | 145110 |
| bake:R2_center:Baths | 111044 |
| bake:R2_center:LibraryBody | 100982 |
| bake:R2_center:Observatory | 93806 |
| bake:R2_center:TH4 | 91800 |
| bake:R2_center:STree2 | 83560 |
| bake:R2_center:PearlGuild | 76136 |
| bake:R2_center:ClockTower | 72592 |
| bake:R2_center:TH1 | 66808 |
| bake:R2_center:TH8 | 64576 |
| bake:R2_center:TWH1 | 63800 |
| bake:R2_center:MarketHall | 61396 |

## 大階段（中心軸、監査 1 回目で作り直し）
断面は外から 欄干／植え込みの段／階段状の滝／貝の灯り（1 本に片側 3 つ）の欄干／階段（敷物つき）／…の左右対称（`Flight`、部品 `c2_stair` `c2_cascade`）。階段そのものの幅は 7→3.5 m（街）、10→5 m（宮殿）。敷物は z −128.7 から宮殿の正面玄関まで 8 本の階段と 8 枚の踊り場（`Landing`）を通る。踊り場ごとに滝を受ける水盤と金の海馬、門は `SkyBridge`・`StairGate`×2。

## 境界と座標
- 門の敷居 (0,9.0,−98..−102)。大通り y=9.05→11.26（噴水、z −97.6..−111）→12.55（z −129.6）。横道は西 (−33,H,−106)・東 (33.2,9.3,−108.4) で R2_east の本通り `StA` の始点に高さを合わせてつながる（幅 3.2m）。境は `BorderSquare`（半径 3.5m、東の岸の道 y=6.5 との段差を円い擁壁で受ける）と、`StA` から北の通りへ上がる `LinkLane` (38.8, −111..−125)。
- 東の境の継ぎ目 (33.85,9.4,−108.5) は `BorderGate`（白い帯石、柱 2 本、金の弧と貝）。中央の石畳はここまで。わだちの色 `c2_rut` は R2_east の `e2_rut` に合わせた。
- 見晴らしの北は `WallWalk`：最下段の輪の擁壁の根元に沿う水平な石畳（y 12.45、半径 R0+3.15、x −44..−36）。4 段で見晴らしとつながり、擁壁側と下側に石の花壇が並ぶ。
- 真珠の列（`plume` の `trails`）は 1 か所 1 本、高さ 11 m 以下（噴水は 7 m）、粒の間を空ける。
- 輪の通り（最下段）の東の終わりは `Terminus`：上は円い車止め (41.3,14.7,−144.2) 半径 2.4 m、13 段で下の待合の広場 (37.6,12.2,−135.9) 半径 3.1 m へ降りる。東の出口は (42.4,12.2,−137.0) で R2_east の道が受ける。
- 時計塔のはしごは塔の向き（−14.5 度）に合わせ、西の角の付け柱に立て掛ける（`KiteFestival`）。扉と小窓の前は空けておく。
- 輪 2 の通りの西の終わり（x −49.6..−45、z −177..−164）の岩は `StreetEnd` の珊瑚で覆う。その奥の石積みの壁（x −45 まで）は R2_west の `BorderWall`。
- 城壁 3 段と主塔の下 2 段のテラスの手すりは `RailBay`（`palace.sg`）。塔の台座・稜堡の円の表（角度・距離・半径）と重なる所で止まり、切れ目に親柱 `EndPost` が立つ。`GreatPalace` の塔や稜堡を動かしたら、この表も直す。
- 城の壁の窓は塔に掛けない：角の棟（`Pavilion`）は小塔の間に 3 間を収め、翼（`Wing`）は塔や隣の壁に切られる間を `m0`・`m1`（ビット）で無地の壁（`Bay` の k=5）にする。塔の小窓は `wm`（向きの範囲）と `sk`（省く窓）で隣の壁を避ける。塔や棟を動かしたら `wip/R2_center/r11/win2.py new`・`tw2.py new` の座標も直して数え直す。
- 床板を支える貝の持ち送り（`Terrace`・`Turret`・`Bastion`・都市の門の塔・天文台）は上が開いた殻。上端の半径 ×（1＋`amp`）が床板の半径より小さく、上端が床板へ 2 cm 入ること。守らないと上から中の空洞が見える。
- 温室 `Orangery` のアーチの高さ `vh` は 1.10 が上限（今は 1.05）。超えると東の 1 棟が裏の稜堡の床板に刺さる。
- 城の丘の庭（`RingGarden`）は、裏の稜堡までの横の距離 `e` を区画ごとに測って置く。温室と小円堂の隣の区画は花壇を置かない。稜堡の前では奥の花壇と 2 本目の木を省く。稜堡を動かしたら `RingGarden`・`AcroWall`・`RailBay`・`Acropolis` の角度を一緒に直す（最上段の通りは `Lot` の 4 軒分も）。
- 城壁の窓は稜堡に掛けない：稜堡に重なる柱間は無地の `Rampart(4)`。稜堡の窓は城壁の外に出る 3 つだけ。宮殿の角に半分埋まる裏の 2 つは `Bastion(k,1)`。
- 石の中に入る窓・扉・柱の組（第 14 回、頂点で実測。道具は `wip/R2_center/r14/tool/`）：

| 組 | 直す前 | 後 |
|---|---|---|
| 温室・小円堂の窓と柱が稜堡に入る | 2 | 0 |
| 稜堡の窓が城壁・像の台座・家・花壇に入る | 22 | 0 |
| 城壁の窓が稜堡に入る | 26 | 0 |
| 街の家の窓と柱が稜堡・城壁に入る | 9 | 0 |
| 宮殿の裏の角の窓と柱が稜堡の上の部屋・東屋に入る（逆も） | 7 | 0 |
| 大階段の門の柱が欄干とタツノオトシゴの台に入る | 3 | 0 |
| 参考：花壇・木・池・灯り・像が稜堡・城壁・宮殿の壁に 1 % を超えて入る | 52 | 0 |
| 参考：花壇・灯りが温室・小円堂に 1 % を超えて入る | 12 | 0 |
| 宮殿の細い塔の窓が隣の塔・壁で切れる | 42 | 0 |

続き（同じ回の 2 度目）。屋根材も石に数え、宮殿の全部の窓・柱・像と、床との上下のずれ（足元 9 点の中央値、±3 cm）を足した。数え方は `wip/R2_center/r14/tool/`（`hit.cpp` 重なり、`floor.cpp` 床、`tab.py` 集計）。

| 数えた物 | 前 | 後 |
|---|---|---|
| 窓のガラスが別の石・屋根に入る組（塔・翼・端棟・主塔・玄関の間） | 138 | 0 |
| 柱が別の石に埋まる組（壁に 1/6 ほど埋めて作る付け柱は除く） | 111 | 0 |
| 像が石に入る組（主塔のテラス 14、壁龕 16） | 30 | 0 |
| 花壇・旗・灯りなどが別の石や家に入る組（1 % 超） | 40 | 0 |
| 泳ぐ魚が塔を突き抜ける組 | 10 | 0 |
| 床に沈む・浮く物：手すり子 | 314 | 0 |
| 同：柱の足元 | 221 | 0 |
| 同：像・台座・灯り・金のタツノオトシゴ・頂華・花壇・欄干 | 74 | 0 |

- 塔の窓は `Turret(…,id)` が塔ごとに置く。省く窓と貝の円盤は `Sa`・`Sb` の表（1 段 6 ビット）。塔や翼を動かしたら `tool/skip.py` で表を作り直す。
- 柱は `Bay` が置く時に、主塔・塔・棟の中に立つかを位置で調べて省く。塔や翼を動かしたら `Bay` の中の表も動かす。
- 主塔の胴は、下のテラスの床の上に立つ（前は床の厚みの分だけ窓と柱が沈んでいた）。

- 屋根窓は `RoofWindow(zf,zb,ys)`。`ys` は正面での瓦の高さで、窓の下枠は必ずその 0.28 m 上に来る。屋根の形を変えたら `ys` の式も変える。
- 西の境は `BorderLane`（石畳、両縁に縁石、x −41.6..−37.5）：西の岸の道の端 (−36,4.3,−101.7) から東へ 8 段で中央の岸の道へ。R2_west の門の道の北縁 (−38.85,4.2,−110.2) から長い階段 22 段 → 小さな段 (y 8.2、横道 z=−116 の西端もここへ降りる) → 10 段 → 円い踊り場 (−39.2,10.4,−125.3、横道 z=−125 の西端) → 小路 → 4 段 → 見晴らし (−40.3,11.5,−135)。
- 輪の高さ 14.5 / 19 / 23.7 / 28.6 / 34、アクロポリス 39.3 / 44.7 / 50.2。輪の端は自然の斜面へ溶ける（輪 4 は背面 ±126° まで）。
- 城壁の背面だけ z −290 まで出る（z −275 より奥は無主地）。

## 弱い所
- 輪の両端は珊瑚の茂み（`RingEnds`）で終わる。隣区画の家並みとは高さをすり合わせておらず、継ぎ目は統合後の画で要確認。
- `--shot aerial` は構図の上端で冠の真珠が切れる（この区画では直せない）。
- 主カメラでは大通りの下半分が都市の門と R1 の泡の列に隠れる。大階段は門の中と門の上に見える。
- 固有形状は約 585 万三角形で上限 600 万に近い。足すときは `RoofGarden`（15 万）・`Baths`（11 万）・副塔（5〜7 万ずつ）から削る。
- 海壁の滝と壁龕は、手前にある R1 の艇庫の屋根に下半分が隠れる。
