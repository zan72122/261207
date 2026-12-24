# R2_west「西の海底都市と海藻の大森林」 QUOTA（最終）

ファイル: `a_mats.sg` 材質 / `assets.cpp` 自前部品 24 種（本瓦葺きの屋根 2 種・貝ヴォールト・舟・荷車・洗濯物・天幕・網・窓・花箱・3 つの姿の海藻 `w2_kelp`・4 つの形の皿珊瑚 `w2_plate`・丸いうろこ瓦の屋根 `w2_scaledome`・木目が長さに沿う角材と丸材 `w2_beam` `w2_pole` ほか） / `b_houses.sg` 家の規則 / `c_hill.sg` 段・敷地割り・階段・大聖堂 / `c_streets.sg` 門からの道・肩の道・階段下の小広場・海藻の干し場 / `d_port.sg` 港 / `e_forest.sg` 森の構造物 / `f_life.sg` 暮らしの跡と Dress 段の散布 / `m_main.sg` Main

| 区画 | 目玉 | 中物 | 小物 | 痕跡 | 物語 |
|---|---|---|---|---|---|
| A 港町 | 帆立貝の灯台 `Lighthouse` (-78,-90) | 倉庫 6 `Ware` (x −146..−86, z −104)、税関塔、船乗りの中庭、踏み車の起重機 4 `Crane`、桟橋 6 `Pier`、巻貝の噴水、市場の店 4、東岸の宿 3 | 係留した舟 12・帆走する舟 6・天幕 16 `Stall`・岸壁灯・貝の飾り綱・木箱・樽・籠・干し網・荷車・シャコ貝 | 岸壁の喫水線の付着（encrust）、係留綱、荷車の轍、泡の柱が残した真珠の列 | 荷車からこぼれた真珠を小魚の行列が 1 粒ずつ灯台へ運ぶ (-84,-100)→(-76,-92) |
| B 丘の街 | 珊瑚色の貝の大聖堂 `Cathedral` (-98,-167)、広場の高さ y=33.5 | 段々の街路 `Ring` −1..2 と道 W・E の敷地 `Lot`: 破風・貝ヴォールト・望楼・円い家・積み重ね・小塔・屋上庭園・屋上の小楼・中庭・店・塀の庭・鐘楼、階段路の屋根つき渡り橋 20 | 階段状の庭の花壇・街灯・洗濯物・荷車・露店・樽・籠・木箱・鉢・鉢木・ベンチ・水盤・渡し亀・海藻の干し場・金の魚群 | 石畳の轍、擁壁の海藻とフジツボ（encrust）、階段下の砂だまり | 洗濯物の綱を引っかけたまま飛ぶマンタの子と、追うタツノオトシゴ 5 (-82,39,-135) |
| C 海藻の森 | 七本縒りの大海藻と灯守の家 `GrandKelp` (-159,-198) | 空き地 5 か所 `Glade`（干し場 (-176,-122)、灯の輪 (-181,-159)、大海藻の根元、尾根の真珠の見張り台 `PearlWatch` (-170,-232)、谷の集落 (-110,-246)）とその森の家、木の上の家 9（灯守の家を含む）`TreeHouse`、マンタの編隊 7 | 吊り橋・クラゲの街灯・漂うクラゲ灯・海藻の干し場・魚群・岩礁・サンゴ・海草・道端の貝・街の外壁の根元の礁 | 泡の柱と真珠の列、寄せられた落ち葉、亀のひれ跡 | クラゲ灯を下げた先生亀に、貝の帽子の子亀たちがついて歩く（光る道 `PtsF`、(-165,-150) 付近） |

## 街の作り方（規則の流れ）
地形 `H` → 中心 (CX,CZ) を囲む環状路の高さを外側から「自然の高さ。ただし 1 段外より 2.4〜6.5m 高く」で決める（`RingPts`）→ 街路と敷地を造成 → 環と道に沿って幅 4.5〜9.0m の敷地を詰める。新しい敷地の奥の角 2 つが、隣の敷地の境の線を越えないことを確かめてから置く。階段の軸・区画境界に当たる所は飛ばす（`Ring` / `Frontage`）→ 幅の階級で家の型を抽選し、軒の幅が敷地に収まるように縮める（`Lot`）→ 家は 基礎→階→柱間→窓・鎧戸・花箱→屋根→煙突・屋上の暮らし。

## 森の作り方
散布の当たりごとに規則 `Wood` が 3 つの場を読む。空き地までの距離（宮殿の側へ引き伸ばした楕円。中は 0、外は 1）、高さの波（周期 約 35 m、5〜28 m）、色の場（金緑の帯状の海藻・翠の幟海藻・銅色の羽海藻）。外縁は雑音で削り、z −92..−108 では金色を混ぜる。

## --stats（自分の区画だけの実行）
| zone | hero | mid | small | trace | story |
|---|---|---|---|---|---|
| R2_west/A | 1種/1 (scallop lighthouse×1) | 8種/26 (conch fountain×1, customs tower×1, harbour inn×3, market shop×4, pier×6, sailors' court×1, tread-wheel crane×4, warehouse×6) | 17種/136 (anchor×3, basket×12, boat hauled out on rollers×8, cask×9, clam×2, crate×7, drying net×8, gangplank×12, gear of the strand×14, hand cart×4, kelp drying rack×2, market stall×15, moored shell boat×12, quay lamp×13, sailing shell boat×6, shell garland×6, weir of stakes×3) | 7種/30 (bubble column with pearls×3, cart ruts along the quay×1, heap of shells×4, mooring ropes×12, rollers×8, sand ribbed by the current×1, tide line of barnacles and weed on the quay×1) | 1種/1 (runaway pearls, carried back by fish×1) |
| R2_west/B | 1種/1 (cathedral of the coral shell×1) | 20種/111 (bell tower×6, buttressed wall under the pink city×1, cockle-vault house×4, conch fountain of the stair square×1, corner pier of the stair square×1, court house×1, court of the border lane×1, covered bridge over the stair street×20, jettied gable house×8, kelp farmer's house×2, landing before the round house×1, limpet round house×17, loggia house×14, pavilion house×2, roof-garden house×5, shop house×1, stacked house×15, turret house×8, walled garden×2, well of the border court×1) | 23種/552 (barrels and crates×1, basket×45, bench×34, cask×34, clam basin×11, crate×37, ferry turtle×3, flower pot×56, golden school×1, hand cart×17, kelp drying rack×11, lamp post×2, low bed×2, market stall×3, planted ledge under the street wall×8, potted tree×72, square lamp×10, stepped garden plot of the border valley×17, street lamp×77, street stall×25, terrace garden bed×28, terraced flower bed×4, washing line×54) | 4種/35 (growth on the terrace walls×1, kerbs at the foot of the gate road×1, sand drifted against the stair foot×32, wheel ruts worn in the paving×1) | 1種/1 (a young manta wearing the washing×1) |
| R2_west/C | 1種/1 (the braided grand kelp, 32 m, with the lamp keeper's house×1) | 5種/34 (forest house×17, manta flight×7, pearl watch on the ridge×1, tree house×8, tree house of the lamp keeper×1) | 21種/15319 (basket×4, bench×1, cask×5, clam basin×2, coral×3200, coral knoll×630, crate×3, fish school×6, flower pot×6, hand cart×2, jelly lamp post×47, jelly lantern×54, kelp drying rack×8, potted tree×7, reef at the foot of the city wall×1, reef on the bank behind the pink city×1, rope bridge×8, round look-out at the end of the shining path×1, shell by the path×128, street stall×5, weed tuft×11200) | 4種/7 (bubble column, pearls left in its wake×4, fallen blades swept to the path side×1, flipper prints of the turtle school×1, weed and pebbles around the look-out×1) | 1種/1 (turtle school walking home behind a jelly lantern×1) |

- 固有 5.9M / 延べ 214.1M 三角形、32,883 インスタンス（R0_world を含まない自分の分）、灯り 284（上限 600）。
- 重い固有形状:

| 形 | 三角形 |
|---|---|
| bake:R2_west:Cathedral | 221884 |
| bake:R2_west:Lighthouse | 202896 |
| bake:R2_west:GrandKelp | 200424 |
| bake:R2_west:CathFront | 124696 |
| bake:R2_west:HCourt0 | 112970 |
| bake:R2_west:HCourt1 | 110562 |
| bake:R2_west:HSlim1 | 94672 |
| bake:R2_west:TreeHouse1 | 88884 |

## 境界と注意
- 門からの道は (-34.5,-105.8)→(-41,-108.6)→(-51,-113)→階段 (-59,-117)→擁壁の上の小広場 (-65.5,-124.5)。そこから環状路 −1 と大階段へつながる。
- **区画の外にはみ出している物**: 岸壁前の船だまり（y −3.3 への掘り下げ）・桟橋・灯台・舟の一部は z −84..−96 にある。z −72..−96 の水路はどの担当の範囲にも入っていないため使った。x は −150..−36 に収まる。


## 第 1 回監査の直し（画は `wip/R2_west/r1/`。前 → 後）
| 指摘 | 直し | 画 |
|---|---|---|
| E1-11 | 森を作り直した。高さの波、3 つの姿と色の群れ、空き地 5 か所（床・森の家・灯・道）、脇道 2 本 | forest_a → p2_1、森の中 p2_3 |
| E3-09 | 海藻の縁を雑音で崩して街の外壁の根元まで寄せ、間を崩れ石・低いサンゴ・海草で埋めた | critique/E3/d1_3 → p4_1（この後、縁を街路から 2 m 離した） |
| E2-09 | 市場の上に張り出す敷地を禁止し、門からの道の市場側を擁壁と手すりにした。岸壁の造成で埋まっていた坂の舗装も出した | c2_a → p3_1 |
| E2-25（西） | 階段塔を敷地の内側へ入れ、敷地の間隔に道の曲率を入れた。家の外形の重なりを数値で調べ、20 組 → 1 組（最大 3.0 m → 0.75 m、(-121,·,-174)） | critique/E2/d_4 → p5_3 |
| E2-27 | 瘤は道の造成幅が広すぎて残った土。幅を削り、環状路の外に低い段を足して擁壁を下まで見せた | d7_a → p5_2 |
| E2-28 | 帆走する舟 7 → 6。市場の上から沖（x −150..−56、z −83..−90）へ | d7_a → p5_2、p3_3 |
| E2-29 | `w2_nautilus`: 成長線の溝、炎の縞、欠けた殻口 | c2_a → p3_1 |
| E2-30 | `w2_kelp`: 葉の根元と先の両方を細く絞った（四角く見えていたのは葉の付け根） | critique/E2/p202_2 → p2_3 |
| E3-22 | z −92..−108 に金色と緑を混ぜる帯。外側の昆布（R3）と並べた画は未確認 | critique/E3/h1_5 → p3_3 |

## 第 2 回監査の直し（画は `wip/R2_west/r2/`）
| 指摘 | 直し | 画 |
|---|---|---|
| E2-25 | 家を軒の幅で測って敷地に収め、隣の敷地の境の線を越える候補は置かない。軒を含む外形の重なりは 92 軒で 0 組（`Mark` の値で測定。大聖堂・灯台・森の家は測定の外） | d_2、e_2 |
| E2-37 | 係留した舟 12 を岸壁の面から 3 m 以上離し、桟橋と平行に置いた。綱 2 本と渡し板 1 枚ずつ | c_3、f_3 |
| E2-46 | 東斜面を等高線に沿う 5 段の庭にした（石積み `GardenWall`、花壇 `Bed`、街路の擁壁の足元に植え込み `HedgeBox`）。円盤は皿珊瑚 `w2_plate` 4 形・6 色に替え、傾きと径を振った。岩の飾り `Knoll` は 3 → 5 種 | e_1、f_1、b_1 |
| E1-N5 | `w2_kelp`: 葉の長さを前の約 2〜4 割、枚数を約 2〜7 倍、縁の分割を 11 → 16 に。斜面でも幹は鉛直 | d_3（監査と同じ視点）、c_2 |
| E2-28 | 渡り亀の便を 5 → 3 にし、街の塔の上から外した | e_1 |
| E2-30 | 葉の付け根を細い柄にした。橙の羽根形は細い枝に小さな葉を付けた形に替えた | f_2 |

## 第 3 回監査の直し（画は `wip/R2_west/r3/`）
| 指摘 | 直し | 画 |
|---|---|---|
| E3-R3-07 | `HNaut` と `w2_nautilus` を作り直した。巻きの終わりを屋上の床に下ろして通りの側へ開き、漆喰の壁と灯りのともる扉でふさいだ。両脇に巻きに沿って上る窓。瓦の鱗をやめて滑らかな貝の肌に。隣り合う敷地には置かない（`Lot` の `nb`）。敷地の全 12 型と木の上の家・真珠の見張り台を 3 方向から、見下ろしと見上げで確かめ、目や口に見える組み合わせは見つからなかった | k_1・k_2、s_1〜4、l_1〜4 |
| E3-27 | 泡の柱を森 6 → 4、港 3 のまま。粒 220・160 → 60・46、高さ 30・22 → 12・9 m、真珠の列は 1 本、gap=2.8・rise=.2。根元に口を開けたシャコ貝 | g_3、h_4 |
| E2-R3-14 | 中央との境の谷に、石積みの段の花壇 `Plot`（5 種）と低い珊瑚・海草。`occ(x,z,r,1)` で建物の段階に何も無い所だけに置く | h_2 |
| （自分で見つけた物） | 巻貝の屋根 5 か所の付け根の穴を芯 `Core` でふさぎ、ひだの縁 9 か所の分割を 1 ひだ 9 に増やした | n_1 |

## 第 4 回監査の直し（画は `wip/R2_west/r4/`）
| 指摘 | 直し | 画 |
|---|---|---|
| E2-R4-01 | `HNaut` と `w2_nautilus` を削除した。代わりの `HPav` は屋上に小さな建物を載せる 3 種：0 貝の破風の小楼、1 うろこ瓦の丸屋根と真珠、2 傘の形の東屋。港の宿は 0。3 種を 4 つの向き × 見下ろし・見上げで並べて確かめた | a_1、b_3、p_1〜6 |
| E3-R4-07 | 境の小路に円い石畳の広場 `Court`（井戸・樽と木箱・腰掛け・低い花壇・街灯）を作り、下の道・中央の区画の小路・上の街路を階段 3 本と踊り場でつないだ。階段の脇は 4 段の花壇。道の敷石は地面の高さに合わせて敷き直した | a_2 → b_1、b_4 → c_1 |
| E2-R4-09 | 大聖堂の正面の珊瑚を枝珊瑚に替え、窓の前から脇へ移した。柱の頭は 8 枚の葉の彫り（`w2_col` を使う柱はすべて） | a_3 |
| E2-R4-12 | 階段の広場の擁壁に食い込んでいた、門からの道の手すりを消した | b_2 |

## 第 5 回監査の直し（画は `wip/R2_west/r5/`）
| 指摘 | 直し | 画 |
|---|---|---|
| E2-R5-07 | 鐘楼 `Campanile` の一番上の階は窓を無くし、貝の飾りをその階の中央に置いた | b_4 |
| E2-R5-04 | 角材 `w2_beam`・丸材 `w2_pole` を作り、木目を長い向きの筋にした（材質 `w2_grain`、39 か所）。残りの `w2_timber`・`w2_door`・`w2_shutter` は横縞をやめ、色の差を半分以下にした | b_2、c_4 |
| E2-R5-06 | `w2_hip` は小さい屋根で瓦を細かくして軒まで並べ、裏も瓦の色にした。倉庫の小塔は勾配を立て、壁の角が瓦を突き抜けないようにした | b_1 |
| E2-R5-08 | `w2_col` の軸を柱頭の中まで伸ばし、継ぎ目を輪で覆った。大聖堂の正面は柱を窓の外側へ離し、窓を細くした | b_3、b_5 |
| E3-R5-12 | 中央の城の裏の斜面に、岩・こぶ・珊瑚・海草を大小まぜて散布した | a_1、a_4 |
| E3-R5-13 | 光る道の終わりを (−94, −262) に縮め、腰掛け・灯・鉢のある円い見晴らしで終わらせた。敷石は厚くした | c_1、c_3 |
| E1-R5-10 | 富士壺を、大きい 1〜3 個に小さい物を添えたまばらな群れ `Barn` に替え、擁壁の上の数を減らした | a_3 |

## 第 6 回監査の直し（画は `wip/R2_west/r6/`）
| 指摘 | 直し | 画 |
|---|---|---|
| E3-R6-03 港の裸の砂（S1） | 規則 `Strand` を足した。コロに載せた小舟 8、杭の列 3、錨 3、網と干し場、貝の山 4、砂紋 6 面、縄・箱・樽。両縁は低いサンゴと海草の散布（`DressStrand`）。紫の筋は棚の段差に出た岩肌だったので、ならす幅を 1.6 → 5 m に広げて砂に戻した | c_1, c_4 |
| E3-R6-10 途切れる石畳 | 門前の道の舗装は、制御点の間で最大 0.6 m 砂に沈んでいた。造成した高さを 1.2 m おきにたどる `PtsWD` に替え、道の分かれ目に縁石つきの丸い舗装、市場の広場まで幅 2.8 m の石畳を敷いた | b_3（この後に石畳の始まりを 1.7 m 西へ延ばした分は絵で未確認） |
| E1-R6-07・E2-R6-02 裸の崖 | `BorderWall`：崖に沿って控え壁 8 面（灯る窓・壁龕・海藻）、上端に植え込みと垂れ草、足元に植木箱、角に石の柱と木 | a_2, a_3 |
| E2-R6-04 ねじれ柱 | 1 回転あたり 20 段・周 40 分割（門の柱は高さ 14 → 57 段。民家の柱は 1 回転 12 段）。門・小塔・回廊の柱を焼き込みから出し、寸法ごとに 1 形を使い回す | b_5, c_3 |
| E2-R6-07 大きな葉 | 1 枚を 4 × 18 分割にし、中央の折り目と明るい筋、付け根から先への濃淡を付けた。株の形と色を組にして 10 種。日陰では濃淡が弱く見える。透け具合は描画の後に 0.24 → 0.30 へ少し戻した | b_4, c_2 |
| E2-R6-10 破風の扇 | 扇の足元の裏に高さ 2 m の壁を立て、すき間をふさいだ | c_3 |

## 第 7 回監査の直し（画は `wip/R2_west/r7/`）
| 指摘 | 直し | 画 |
|---|---|---|
| E2-R7-02 宙に浮く木の家 | 根を焼き込みから出し、規則 `TreeRoots` で 1 本ごとに 3 点の地面の高さを測って斜面に沿わせ、先を 0.5 m 埋めた。幹の下端は −1.0 → −3.6 m、はしごも 3.8 m 長くした。木の家 9 軒すべてと、大海藻の根 11 本に使う | a_1, a_2, b_2, a_5（残る 6 軒は座標だけで確かめた。根 92 本の先はどれも地面より 0.5 m 以上下） |
| E1-R7-03 壁から生える株 | 家の壁には何も付けない。面の裏に地面がある擁壁だけに、垂れ草とフジツボを付ける。擁壁の焼き込み（`RetPanel` 2、`GardenWall` 1）と岸壁の株も垂れ草に替えた | a_3, b_3 |
| E3-R7-02 森の家の前の砂地 | 見晴らし台の床を石畳と色の帯に替え、周りと道の終わり 24 m の両脇を海草・小石・貝・低い珊瑚で埋めた | a_4, b_1 |

## 第 8 回監査の直し（画は `wip/R2_west/r8/`）
| 指摘 | 直し | 画 |
|---|---|---|
| E2-R8-02 大聖堂の丸屋根 | 丸屋根を r 6.5 → 5.0、高さ 8.2 → 9.4 にした。ふくらみは最大 6.1 m で、手すりの輪（6.9 m）の内側に収まる。半分埋まっていた屋根窓と貝飾りはやめた。回廊の屋根の裾も手すりから 0.3 m 離した。丸い家 `HRound` の屋根にも同じ半埋まりの窓が 3 つあったので外した | a_1, b_1 |
| E2-R8-01 浮く森の家 | 規則 `DeepFoot`：家ごとに足元 9 点の地面を測り、最低点より 1 m 以上下まで土台を延ばす。森の家 14 軒と海藻農家 2 軒のすべてに使い、8 軒で延びた。木の家と重なっていた丸い家は (−170,−191) から (−154,−186) へ移し、いちばん近い木の家まで 18 m。尾根の家 4 軒は 1.4 m 内側へ寄せた | a_3, a_4, b_3（尾根の南の家は葉に隠れて絵で未確認） |

## 弱い所
- 境の広場の東（x > −43）、中央の区画の擁壁の前には砂が残る。中央の区画の側。
- 谷の花壇は隣の区画（中央）と合わせて組むと 11 前後、単独で組むと数が変わる。隣の建物の有無で置く場所が決まるため。中央の側の道の砂は残る。
- 階段の広場の北西、階段の脇に幅 1〜2 m の土の斜面が少し残る（f_1 の中央）。
- 主カメラからは手前の丘（R1_west）に隠れて、港の岸壁と桟橋はほとんど見えない。見えるのは灯台・帆・街・大聖堂・大海藻の梢。
- 森の中に無作為にカメラを置くと、葉が画面をふさぐ位置がある（道と空き地の上は開けている）。
- 大階段の傾斜は急。段の高さを地形に合わせて縦に伸ばしているため、手すりの飾りも縦長になる。
- 光る道の上のタグ「flipper prints」「fallen blades」は規則 1 回で 1 と数えている（実物は多数）。逆に岩礁・サンゴ・海草は散布 1 個ごとに数えている。
