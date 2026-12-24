# R1_east「珊瑚の庭・東」ノルマ表

規則のファイル: `plan.sg`（全体計画。道・砂利の枯れ川・橋。同じ規則を造成・建物・装飾の 3 段で呼び直し、`phase` で分岐する）、`a_maze.sg`、`b_theatre.sg`、`c_hill.sg`、`mats.sg`（薄紫・水色・真珠の材質）、`assets.cpp`（自前の部品 10 種: 生け垣、トピアリー、藤房、反響板の貝、オウムガイ、鞍、砂紋、屋根貝、先のとがった昆布 `e1_kelp`、干し海草の葉 `e1_blade`。いずれも `e1_`）。

| 区分 | R1_east/A 生け垣の迷路庭（x 12..56, z −41..+10） | R1_east/B 貝の音楽堂とイソギンチャクの原（x 12..52, z −72..−30） | R1_east/C 東の丘（x 34..78, z −72..+10） |
|---|---|---|---|
| 目玉 | タツノオトシゴ 3 頭が担ぐ真珠の天球儀 `Armillary` (20.5, −32) | ホタテの反響板の音楽堂 `Stage`＋`e1_bandshell` (25.5, −59.5)、高さ約 10m | オウムガイの灯台 `NautilusTower` (42, −64.5)、高さ約 13.5m、口に暖色の大灯 |
| 中物 | 海藻のパーゴラ `Pergola`（東口→迷路）、貝の門 `MazeGate`×4、刈り込み塔 `NodeTopiary`、厩 `StableHouse` (30, −6)、馬場 `Paddock` (44, −1.5)、貝の花の東屋 `Pavilion` (53.4, −8.4)、縁石つきの土手道 `Causeway` 3 本 | イソギンチャクの原 `Meadow`、反り橋 `Bridge` (34.7, −44.6)・(36.7, −22)、枯れ川 `Stream` と泉 `SandSpring`、砂利だまり `SandPool`、竪琴・巻貝オルガン・太鼓・法螺、楽器工房 `Workshop` (15.8, −65.5) | 螺旋の道 `SpiralRoad`（1.1 周、+3.7m）、真珠の棚田 `LineE/LineN` 13 段、星見の家 (60.5, −55)、潮風車 `Mill` (52.5, −37.6)、小屋 4 型 `Hut` 6 棟、棚田を貫く石段 `HillPath`、東の道 `EastWalk`（石段と舗装の土手道）、東の門 (72.9, −25) |
| 小物 | 門の真珠、壺、貝の長椅子、貝の水盤、イソギンチャク鉢、足元灯、時刻の灯、刈り込み車、小像、欄干、飼い葉桶、海藻の俵、障害の横木、草を食むタツノオトシゴ | 貝の椅子、舞台の足元灯、灯りの柱、吊り灯籠、譜面台、貝琴、楽器箱、早く来た客、貝の腰掛け、原の灯、くらげ、小魚の群れ | 棚田の標（灯と旗）、かかし、牡蠣の籠、庭の灯、螺旋の灯、油壺と縄、灯台守の長椅子、霧の鐘、海藻干し、手押し車、三つ辻の道標 (49.8, −25.5) |
| 痕跡 | 浮いた敷石、散った花びら、真珠の足あと、刈り屑の山、掃いた砂紋、こぼれた草、尾の輪の跡、東屋の段を転がった真珠 | 倒れた椅子、席に落ちた番組表、舞台壁のフジツボ、縁石を越えてこぼれた砂利 | 塔の根元のフジツボ、灯台守の落とした真珠、棚田の壁から落ちた石、壁に寄った砂 |
| 物語 | 南の門から真珠を落としながら歩いた子亀が、天球儀の手前で眠っている (16.5, −28)。跡は迷路の規則どおりに歩くので生け垣を横切らない。庭師が生け垣を半分刈ったまま梯子を残している (24.5, −39.9) | 指揮のタツノオトシゴと小魚の合唱の稽古。遅刻した一匹が楽譜を持って通路を急ぐ | その日の真珠を数える二頭と、転がっていった一粒 (56, −1.2) |

増幅の要点: 迷路は 10×12 升の二分木迷路（各升が北か西へ必ず開くので全部の升がつながり、どこからでも中庭へ着ける）を `hash` で生成し、中庭からの距離で刈り方と色を決める。棚田は「目標の高さに届くまで斜面を登る」探索で等高線を求める。原の色は抽選でなくゆっくりしたむらで決める。

## --stats の表（単独で読み込んだ最終状態）

| zone | hero | mid | small | trace | story |
|---|---|---|---|---|---|
| R1_east/A | 1種/1 (armillary carried by seahorses×1) | 8種/19 (clipped spiral×10, kerbed causeway×2, maze gate×2, paddock×1, paddock gate×1, seahorse stables×1, shell-flower pavilion×1, weed pergola×1) | 17種/113 (anemone pot×11, bales×1, balustrade×5, bench×14, clipping barrow×4, garden lamp×7, gate pearl×19, grazing seahorse×8, hour lamp×4, jump×3, path lamp×11, pergola lantern×6, shell bath×5, small statue×3, trough×1, urn×6, yard things×5) | 9種/18 (fallen petals×1, heap of clippings×1, heaved flagstone×5, pearl trail×1, pearls rolled down the steps×1, raked sand×1, rose border of the paddock×1, spilled grass×1, tail loops in the sand×6) | 2種/2 (baby turtle asleep at the end of its pearl trail×1, gardener left the hedge half clipped×1) |
| R1_east/B | 1種/1 (shell theatre×1) | 9種/10 (anemone meadow×1, conch horns×1, gravel pool×1, instrument maker's workshop×1, jelly drum×1, shell bridge×2, shell harp×1, spring of white sand×1, turret-shell organ×1) | 15種/211 (anemone pot×1, bench×1, early guest×23, footlight×9, garden lamp×5, jellyfish×7, lantern mast×6, meadow lamp×3, music stand×6, open instrument case×1, shell chair×90, shell seat×3, shell xylophone×1, shoal over the meadow×1, string lantern×54) | 4種/14 (barnacles on the stage wall×1, gravel washed over the kerb×10, programmes dropped between the seats×1, toppled chair×2) | 1種/1 (choir rehearsal and the late singer×1) |
| R1_east/C | 1種/1 (nautilus lighthouse×1) | 12種/24 (current mill×1, east gate×1, hut under the ridge×1, kerbed causeway×1, paddy hut×1, paddy terrace×13, spiral road×1, stair of the east walk×1, stair through the paddies×1, star house with its telescope×1, urchin hut×1, whelk hut×1) | 12種/97 (anemone pot×2, barrow×1, basket of oysters×9, fog bell×1, garden lamp×14, keeper's bench×1, oil jars and rope×1, paddy marker×46, paddy scarecrow×10, signpost at the fork×1, spiral lamp×9, weed drying rack×2) | 4種/85 (barnacles on the tower foot×1, pearls left by the keeper×1, silt drifted against the wall×51, stones slipped from the paddy wall×32) | 1種/1 (the day's pearls being counted, one rolled away×1) |

インスタンス 38,619、固有形状 590 万三角形（上限 600 万）、配置後 1.58 億三角形、灯り 163。

| heaviest unique shapes | triangles |
|---|---|
| bake:R1_east:Knoll0 | 254194 |
| bake:R1_east:NautilusTower | 230564 |
| bake:R1_east:Knoll1 | 205148 |
| bake:R1_east:SandSpring | 182692 |
| bake:R1_east:Organ | 155696 |
| bake:R1_east:Barrow | 133680 |
| bake:R1_east:Hut2 | 115768 |
| bake:R1_east:StarHouse | 110492 |
| bake:R1_east:Workshop | 87862 |
| bake:R1_east:Mill | 87162 |
| e1_bandshell|r=6.9|mat=e1_shell_in|mat_outer=e1_shell_out | 82596 |
| bake:R1_east:Armillary | 82328 |

## 第 6 回監査のあとの変更
- E1-R6-08: 土手道 `HarvestWalk` を、貝の花の東屋の段 (53.4, −5.8) から棚田の小屋の床の縁 (57.4, 3.2) まで延ばした。三つ辻から東屋への敷石も段まで延ばした。転がった真珠は縁石の手前で止まる。
- E2-R6-11: 灯台 `NautilusTower` の明かりと金の籠を殻の口の中へ引き、天井から鎖で吊り、柱から出る金の腕 2 本で支えた。
- E2-R5-01 に似た形の確認: 正面から見ると、縞の管が口の上から垂れて舌に見えた。管の先を帆立の庇で隠し、口の中に床と柱 2 本を入れて、柱廊に見えるようにした。描いて確かめたあと、柱を 28cm 短くした（柱頭が殻の外へ出ていたため。描き直していない）。
- E3-R6-13: 短い道の先に円い踊り場 `RestPlaces` を 2 つ置いた。(42.9, −52.0) は砂の泉の前で、腰掛けと鉢がある。(39.98, 6.49) は馬場の口で、門と腰掛けがある。高さと縁は光線で測っただけで、描いていない。
- 固有形状を抑えるため、`PlantE` の卓珊瑚・管海綿・脳珊瑚の型を減らした。

## 第 5 回監査のあとの変更
- E3-R5-10: 植え込みを約 7.5m の花壇に分けた。花壇ごとに主な色を 9 割、主な種類を 6 割そろえる（`CoralE`・`PlantE`、草は `GrassE`）。色は薄紫・ばら・水色・青・生成りと金の 5 系統。大きさは .42〜1.67 倍で、小さい株が多く大きい株は少ない。
- 馬場 `Paddock` の中は、珊瑚と貝殻をほぼ除き、2 色の草を幅 2.1m の帯で育て、柵の内側にばら色の縁取りを回した。
- 庭全体に散る貝殻は 2,800 個から 1,700 個に減らした（`Cover`）。
- E1-R5-11: 星見の家 `StarHouse` の短い柱に笠木を渡し、扉の前の開口の両端に親柱を立てた。

## 第 3 回監査のあとの変更
- E3-R3-05: 円い壁の扉・窓・花飾りは、すべて `curve=壁の半径` で曲げ、原点を壁の面（半径の .992〜.994 倍）に置いた。すぼまる壁では、壁と同じ角度だけ `rotx` で傾ける。
  - 巻貝の小屋 `Hut(1)`（指摘の塔）と潮風車 `Mill`: 壁の畝をやめて滑らかな壁にした。小屋の扉には石段を 2 段付けた。
  - 灯台 `NautilusTower`: 扉が壁に埋まっていたので、まっすぐな円筒の 1 階と貝の庇を足して扉と窓を付けた。軸の窓は庇の上にそろえ、石段は地面から始めた。
  - 栗の小屋 `Hut(0)`: 扉は膨らみの外に立つ玄関に移し、窓は畝の山に合わせた。
  - 二段の小屋 `Hut(3)`、星見の家 `StarHouse`、厩の屋根の小塔も同じ方法で直した。`Hut(3)` の窓は外階段と重ならない角度へ移した。
- 砂利だまり `SandPool` を (38.1, −12.1) へ移し、少し小さくした。厩の角と馬場の柵から離れ、円の形が読める。
- 共通の `clam` が 1 個 12 万三角形に増えたので、`InstrumentCase` と `FlowerCart` で同じ貝を共有させた。

## 第 2 回監査のあとの変更
- E2-45: 迷路の東の白い流れ（`Stream`）は、砂紋の稜線を 17cm おきに並べたもので、洗濯板に見えていた。稜線をやめ、丸い砂利の川床・飛び石・両側の縁石に替え、両端を石柱で止めた。同じ見え方をしていた砂だまりの稜線と、勘定台の前の砂紋もやめた。造成は最後に回し、劇場の造成で縁石が埋まらないようにした。
- 外周の道（`R3_buffer/far.sg` の `Lanes`）との接続: 三つ辻 (48.7, −26.5) から東へ `EastWalk` を通した。x 50〜66 は石段、66〜74 は舗装の土手道、(72.9, −25) に門、(75.3, −25) に円い踊り場を置き、x=77 で外の道に接する。
- 土手道 `Causeway` は、ばらの敷石をやめて一枚の舗装（材質 `e1_lane`）と縁石にした。沈む角はなくなった。
- 棚田の壁 `LineN` は、石段 `HillPath` の手前で地面の下へ潜らせた（石段までの距離で決める）。
- 庭の灯が石段・泉・縁石の上に立つ所を、道の塗りの値で全数調べて 3 か所直した（描いては確かめていない）。
- `Grove` と `KelpE` の散布は `align=0`（幹を鉛直に立てる）。

## 第 1 回監査のあとの変更
- E3-14: 道が z=−6 で消えていた原因は、`R0_palace/courts.sg` 20〜21 行の珊瑚の散布（x 24..74, z −6..58）が道を覆うこと。終点に貝の花の東屋を置き、その先は 19cm 高い土手道にした（散布は構造物の上を避ける）。道は南の棚田の小屋と真珠の勘定台へ続く。厩の前の道も同じ土手道にして馬場の門へつないだ。
- E3-21: 共用の `kelp` を `e1_kelp` に替えた（先が細くとがり、縁が波打ち、葉がねじれる）。干し海草も `e1_blade` にした。
- E3-07 の内側: x 66..78, z −6..12 の散布を、縁までの距離とむらの式で不規則に薄めた。縁に小さな植え込みの島 `Isle` を 6 つ置いた。
- 自分で見つけて直したもの: 棚田の壁が丘の道を横切っていた（石段 `HillPath` を棚田の後に造成）、子亀に岩とイソギンチャクが重なっていた（半径 0.95m を空けた）、棚田の小屋 `Hut(2)` の屋根の貝が 1 枚立っていた。
- 1 棟だけの建物（`StableHouse` と新しい `PavilionHouse`）は `bake` せず、同じ部品を共有させた。固有形状は両方を `bake` した場合の 630 万から 560 万三角形へ減った。

## 弱い所
- 固有形状で重いのは `Knoll` 2 種（計 約 46 万）。さらに減らすならここから。
- z=−72 の植え込みの端は、水路の崖の手前で線に見えることがある（x=78 の z −72..−14 も同じ）。外側の散布と重なる所は目立たない。
- 灯台の口は横顔では隔壁の縁が細い板に見える。
- 灯台のらせん道の下端 (33.7, −60.1) は、庭の道とつながっていない。泉の前の踊り場とは高さが約 2.5m 違う。
- 厩の馬は囲いの奥の影にいるので、遠目には首から上しか読めない。
