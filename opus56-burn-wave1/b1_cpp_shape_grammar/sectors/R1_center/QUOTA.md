# R1_center — QUOTA（大階段・真珠の広場・大橋）

ファイル: `main.sg`（高さの定数・材質・造成・共通語彙）、`cliffs.sg`（C の崖の岩棚・祠・垂れる珊瑚・青い水底の先細り）、`garden.sg`（A）、`plaza.sg`（B）、`bridge.sg`（C）、`assets.cpp`（c1_bridge / c1_fan / c1_boat / c1_dolphin）。

## 視線と高さ
主カメラ (1.9,1.75,7.4) から階段の頭 (y=0, z=−14.8) をかすめる視線は 1m につき 7.9cm 下がる。これに合わせて庭 −1.95（隠れてよい）、広場 −1.70（z<−38 から床が見える）、広場の奥半分は貝形の段床で −.26 まで上げ、橋は S 字で −.22 → +9.0 へ登る（路面と側面のアーチが噴水の左右に見える）。都市側の門前は R2_center の大通り（y=9, z=−96）に合わせた。西の小径は y=0、東の小径は y=.8 で受ける。

## A 大階段と前庭（z −14.8..−36.5）
| 種類 | 何を・どの規則で・どこに |
|---|---|
| 目玉 | 貝形に広がる大階段 `GrandStair`+`Lobed` (0,−1,−18) |
| 中物 | 貝の彫刻 (±4.35,−.9,−17.2)、植え込み槽 `Baseworks` (±7.3,·,−15.6)、参道の舗装 `Forecourt`、真珠砂の池 `PearlPond` (0,·,−28)、珊瑚と海藻の刺繍花壇 `Parterre`/`Quarter`/`Scroll` (±6.5,·,−28)、珊瑚のトピアリー、アーケードの遊歩テラス `SideTerrace` (±10.7,−.2,−26)、階段脇の庭 |
| 小物 | 貝の灯り、彫像、壺、植木鉢、壁の貝、象嵌タイル、珊瑚玉、籠、熊手、亀、魚群 |
| 痕跡 | 砂を横切る溝とひれの跡、階段に寄った砂、欠けた踏み石のかけら、縁に置かれた熊手 |
| 物語 | 子亀が二枚貝から出た真珠を、掃き清めた砂の上で転がしていく (−.4,·,−27.2) |

## B 真珠の広場（中心 (0,−1.7,−48)、半径 12.4）
| 種類 | 何を・どの規則で・どこに |
|---|---|
| 目玉 | 巨大な真珠を抱く貝の泡噴水 `Fountain`（頂部 y≈4.2。軸 x=0 の上には泡を上げない。真珠の両脇の小粒だけで上端 y≈4.3） |
| 中物 | 貝の波の舗装 `Paving`、貝形の段床 `Theatre`、曲がった花壇 `Bed`、東西の貝形階段 `SideMouth` (±11,·,−48)、階段脇の植え込み、南角の庭と、泡の柱を上げる大きな二枚貝 `GreatClam` (±8.5,·,−37.3)（真珠の列は西だけ 1 本） |
| 小物 | 貝のベンチ、灯り、彫像、旗、壺、欄干の柱、座布団、息をする二枚貝、タツノオトシゴ、散歩中の亀、魚の輪 |
| 痕跡 | 泡が残した真珠の列、目地にたまった真珠、こぼれた真珠、段床に寄った砂 |
| 物語 | 母亀のうしろに並ぶ子亀 3 匹 (.6,·,−42..−40)／倒れた籠の真珠を拾って戻す小魚 (−4,·,−44) |

## C 大橋（z −61..−97）
| 種類 | 何を・どの規則で・どこに |
|---|---|
| 目玉 | S 字に登る 6 連アーチの石橋 `Bridge`（c1_bridge + 掃引） |
| 中物 | 手前の門塔 (±7.5,·,−63.9)、都市側の塔 (±6.35,·,−93.4)、円形の稜堡 `Bastion` (0,9,−96)、舟小屋 `BoatHouse` 4 棟 (±9.9/±15,2.3,−92)、桟橋、貝のゴンドラ、沈んだ小舟、珊瑚の岩、船着き場のくぼみ壁、崖の岩棚 `Shelf`（南岸 x −55..−17 と 17..51、北岸 x −31..−18 と 18..50、橋台の脇 x ±13..18。各 2 段）、流れの小島 `Islets` |
| 小物 | 橋の灯り、欄干の貝、要石の貝、橋の旗、係留杭、岸壁アーチと灯り、係留舟、木箱、籠、壺、旗、海藻、魚群 2 種、荷運びの亀、崖の貝の祠と灯り `ClNiche`、岩棚から垂れる珊瑚 `ClDrape`（c1_drape） |
| 痕跡 | 橋脚の潮位線のフジツボ、櫂を失って埋もれた舟、岸に打ち上がった貝、段の隅に踏み固められた砂、繕いかけの網 |
| 物語 | 2 頭のタツノオトシゴが引く貝のゴンドラが橋をくぐる (−7,−4,−79)／真珠の網の繕いを魚がのぞく (−5.6,−.4,−65.2) |

## 監査 1 回目への対応
| 指摘 | 直したこと |
|---|---|
| E2-07 | 軸 x=0 の泡の柱と真珠の列を撤去。真珠の両脇に小粒 18×2（上端 y≈4.3）、柱は南角の大きな二枚貝 `GreatClam` へ移した（2 回目でさらに縮小）。橋の金色の魚群 S2 も門の前から東（x 9〜16）へ |
| E2-08 南側・E3-16 | `cliffs.sg`: 南北の崖と橋台の脇に岩棚を 2 段、下段に灯りつきの貝の祠、縁から垂れる珊瑚。青い水底は 1 本ずつ海底に沿う帯で 先細りに延長 |
| E1-18 | 池の輪郭を 3 度刻みの滑らかな曲線にし、丸い縁・台座・側面の貝の帯（水色の地に扇貝と真珠、金の線 2 本） |
| E1-19 中央側 | 擁壁を引いてアーチを 40 cm くぼませ、奥を暗い真珠母 `c1_deep` と金の光条に。扇貝と真珠は棚の上 |

## 監査 2 回目への対応
| 指摘 | 直したこと |
|---|---|
| E1-4・E2-07 | 自分の側: 東の二枚貝 `GreatClam(1)` の真珠の列を無しにし、泡を 38→12 個、r1 .14→.05、上端 y≈2。西も 14 個と小さな列 1 本に。全景で門の右に残る大粒の列は `sectors/R0_life/life.sg` 6 行目の `plume`（母なる貝）で、R0_life を外して描くと消える |
| E1-N8 | 二枚貝を小さく（w 1.75→1.25）低くし、階段の前から外の角 (±8.5,·,−37.3) へ移した。宮殿の側へ向け、大きめの真珠と小さな灯りを入れた |
| E3-32 | 青い水底の帯を 1 本ずつ違う長さにして蛇行させ、砂州と珊瑚の小島 `Islets` を片側 7 か所、流れの中と先端に置いた。西は R2_west の舟の手前（x≈−50）で終える |

## 監査 3 回目への対応
| 番号 | 直した内容 |
|---|---|
| E1-R3-04 | いるかの像 `c1_dolphin` を作り直した。胴は尾の付け根から口先まで 1 枚の閉じた面（15 か所の断面を滑らかにつなぐ）。尾びれは左右の羽が付け根に食い込む水平な三日月、背びれ・胸びれも胴の中から生える。棒の束の台は、ねじれて立ち上がる波（回転体）と、裾を巡る渦 8 本の掃引、縁の泡の粒に替えた |
| E2-R3-13 | 橋の下と岸の岩場の散布（`bridge.sg` の `DressC` 2 か所）を `Coral` から `BankCoral` に替えた。一枚板の卓珊瑚をやめ、枝・ひだ・塊の珊瑚を主にした。棚珊瑚は桃色を外し、数を減らし、斜面に寝かせず水平に重ねた（`Plates`）。色は場所ごとの家族、径 0.5〜1.6 倍、傾き ±16 度で振った。散布全体の寝かせ方も align=.8→.5 |
| 水の帯の端 | 青い水底の帯の両端を、最後の 3 点で幅 1→.84→.5→.08 と絞り、角張った切り口をなくした。橋の下の太い帯は x=±33 で終え、`Tail` の帯の下へ沈めてつないだ |

## 監査 4 回目への対応
| 番号 | 直した内容 |
|---|---|
| E1-R4-09 | いるかの胸びれを外へ開き、前縁を約 33 度起こして、mid から面が見える向きにした |

## 監査 5 回目への対応
| 番号 | 直した内容 |
|---|---|
| E2-R5-13 | 広場と手前の岸の間の岩の肩（東西とも）に、紫と青緑の低い珊瑚・海草・小さな貝・珊瑚の付いた岩を `Shoulder`（`plaza.sg`）で植えた |

## 監査 6 回目への対応
| 番号 | 直した内容 |
|---|---|
| E3-R6-09 | 川の中州を、平たい楕円体から `c1_bar`（中央の高い砂の盛り上がり。乾いた砂・湿った砂・濡れた砂の 3 段、水際に小石と短い海草）に替え、川底の傾きに合わせた |
| E1-R6-09 | 花の庭の手すりを 5 分割から 7 分割にし、mid で奥の階段の親柱と重ならないようにした |
| 道の端 | 広場の階段と橋の間に敷居石、西の踊り場の先にばらけた敷石を置いた（`plaza.sg` の `Seams`） |

## 監査 7 回目への対応
| 番号 | 直した内容 |
|---|---|
| E3-R6-09 | 中州 `c1_bar` を水面より上へ上げ、色を地面の砂にそろえ、砂の峰・風紋・濡れた砂の帯を付けた。縁に岩・小石・海草、上に珊瑚・貝・ひとでを置いた。岩棚の床も同じ砂の色にした |

## 弱い所
- 橋の下と船着き場は日陰で暗い。灯りは岸壁アーチの 4 灯と崖の祠だけ。
- 下段の岩棚より下、水底までの 2 m ほどは、垂れる珊瑚のほかは素の岩が残る。
- 水路の手前には R3_buffer の昆布が茂り、低い視点では崖の岩棚が半分ほど隠れる。
- 北岸の西側は x=−32 から先が R2_west の港なので、岩棚はそこで終わる。
- 舟小屋の背後の岩（z −96 より奥）は R2_center の担当（E2-08 の城門下）。こちらでは触っていない。
- 門塔の窓は間近（1m 以内）で見ると平らな面が目立つ。橋脚の石目は柱ごとに連続していない。

## 隣との継ぎ目（高さ）
西の小径 (−12,0,−48)、東の小径 (12,.75〜.8,−48)、橋の北端 (0,9,−91..−97) で R2_center の大通り (0,9,−96) につながる。

## 集計（--check --stats、最終状態）
| zone | hero | mid | small | trace | story |
|---|---|---|---|---|---|
| R1_center/A | 1種/1 (grand shell stair×1) | 8種/14 (arcaded promenade×2, broderie parterre×2, coral topiary×2, corner garden at the stair foot×2, forecourt paving×1, pearl-sand pond×1, planted trough×2, shell sculpture×2) | 11種/108 (basket×1, coral ball×8, inlaid tile×56, planted vase×10, rake×1, reef fish×1, shell lamp×10, statue×4, strolling turtle×1, urn×2, wall shell×14) | 4種/5 (chips of a broken tread×1, groove and flipper prints in the sand×1, rake left on the curb×1, silt drift against the stair×2) | 1種/1 (baby turtle rolling a pearl across the raked sand×1) |
| R1_center/B | 1種/1 (bubble fountain of the great pearl×1) | 7種/16 (breathing great clam×2, curved flower bed×4, planted cheek of the shell stair×4, shell corner garden×2, shell stair of the garden walk×2, shell theatre×1, shell-wave paving×1) | 15種/74 (breathing clam×8, flag×4, loose flags of the west walk×1, mother turtle×1, planted urn×6, rail post×8, ring of reef fish×1, seahorse×5, shell bench×6, shell cushion×8, shell lamp×8, statue×10, strolling turtle×2, urn×4, violet and teal garden of the rock shoulders×2) | 4種/5 (pearls settled in the joints×1, silt drift under the theatre×2, spilled pearls×1, strings of pearls left by the bubbles×1) | 2種/2 (little fish carrying the spilled pearls back×1, turtle family queueing at the fountain for pearls×1) |
| R1_center/C | 1種/1 (serpentine bridge×1) | 11種/46 (boat house×4, boat landing×1, city-side tower×2, coral knoll×6, gate tower×2, niche wall of the quay×2, reef islet of the river×14, rock shelf of the cliff×12, round bastion of the city gate×1, shell gondola×1, sunken rowboat×1) | 30種/442 (basket×2, bastion niche×9, beached shell boat×1, boat hauled out×2, boat moored under the quay arch×4, bridge banner×12, bridge lamp×14, crate of shells×6, flag×4, golden school×1, hanging coral×296, hanging reef of the cliff×2, kelp×1, keystone shell×12, moored shell boat×1, mooring post×6, niche clam×4, parapet shell×12, planted vase×2, quay arch×8, quay lantern×4, reef of the banks×1, reef on the south cliff×2, ribbons of the blue current×1, shell lamp×4, shell shrine of the cliff×25, silver school×1, thinning ribbons of the current×2, turtle carriers on the bridge×1, urn×2) | 5種/5 (barnacles and corals on the tide line of the piers×1, half-mended net×1, shells washed onto the quay×1, silt trodden into the edges of the steps×1, sunken boat with a lost oar×1) | 2種/2 (pearl net spread out for mending, two fish inspect the knots×1, shell gondola drawn by two seahorses passes under the bridge×1) |

固有三角形とインスタンス数（合計には海底の 5.61M を含む）:

- 2.1s sea bed 5610000 triangles
- 3.2s structures: 7047 instances, 958 shapes
- 7.2s dressed: 15225 instances, 1163 shapes, 11.1M unique / 148.7M instanced triangles, 110 lamps

| shape（上位 20） | instances | instanced triangles |
|---|---|---|
| lettuce | 1333 | 39926016 |
| fan | 412 | 27424650 |
| brain | 1001 | 9689680 |
| softtree | 422 | 7849422 |
| rock | 639 | 5766336 |
| staghorn | 487 | 5762102 |
| anemone | 512 | 5754880 |
| table | 508 | 4230624 |
| bake:R1_center:knoll1 | 6 | 3151680 |
| clam | 53 | 2593644 |
| fish | 523 | 2326304 |
| seagrass | 2419 | 2264184 |
| c1_fan | 112 | 2076016 |
| tubes | 399 | 2022132 |
| c1_drape | 238 | 1795500 |
| scallop | 237 | 1681752 |
| bake:R1_center:knoll0 | 6 | 1591716 |
| ball | 2094 | 1531704 |
| bake:R1_center:knoll2 | 5 | 1128810 |
| bake:R1_center:knoll3 | 3 | 1128792 |
