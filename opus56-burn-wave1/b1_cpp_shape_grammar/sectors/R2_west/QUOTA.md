# R2_west「西の海底都市と海藻の大森林」 QUOTA（最終）

ファイル: `a_mats.sg` 材質 / `assets.cpp` 自前部品 19 種（本瓦葺きの屋根 2 種・貝ヴォールト・舟・荷車・洗濯物・天幕・網・窓・花箱ほか） / `b_houses.sg` 家の規則 / `c_hill.sg` 段・敷地割り・階段・大聖堂 / `c_streets.sg` 門からの道・肩の道・階段下の小広場・海藻の干し場 / `d_port.sg` 港 / `e_forest.sg` 森の構造物 / `f_life.sg` 暮らしの跡と Dress 段の散布 / `m_main.sg` Main

| 区画 | 目玉 | 中物 | 小物 | 痕跡 | 物語 |
|---|---|---|---|---|---|
| A 港町 | 帆立貝の灯台 `Lighthouse` (-78,-90) | 倉庫 6 `Ware` (x −146..−86, z −104)、税関塔、船乗りの中庭、踏み車の起重機 4 `Crane`、桟橋 6 `Pier`、巻貝の噴水、市場の店 4、東岸の宿 3 | 係留した舟 12・帆走する舟 7・天幕 16 `Stall`・岸壁灯・貝の飾り綱・木箱・樽・籠・干し網・荷車・シャコ貝 | 岸壁の喫水線の付着（encrust）、係留綱、荷車の轍、泡の柱が残した真珠の列 | 荷車からこぼれた真珠を小魚の行列が 1 粒ずつ灯台へ運ぶ (-84,-100)→(-76,-92) |
| B 丘の街 | 珊瑚色の貝の大聖堂 `Cathedral` (-98,-167)、広場の高さ y=33.5 | 段々の街路 `Ring` −1..2 と道 W・E の敷地 `Lot`: 破風・貝ヴォールト・望楼・円い家・積み重ね・小塔・屋上庭園・オウム貝・中庭・店・塀の庭・鐘楼、階段路の屋根つき渡り橋 20 | 街灯・洗濯物・荷車・露店・樽・籠・木箱・鉢・鉢木・ベンチ・水盤・渡し亀・海藻の干し場・金の魚群 | 石畳の轍、擁壁の海藻とフジツボ（encrust）、階段下の砂だまり | 洗濯物の綱を引っかけたまま飛ぶマンタの子と、追うタツノオトシゴ 5 (-82,39,-135) |
| C 海藻の森 | 七本縒りの大海藻と灯守の家 `GrandKelp` (-159,-198) | 木の上の家 9 `TreeHouse`、マンタの編隊 7 | 吊り橋 8・クラゲの街灯 25・漂うクラゲ灯 41・魚群 6・岩礁・サンゴ・海草・道端の貝 | 泡の柱と真珠の列、寄せられた落ち葉、亀のひれ跡 | クラゲ灯を下げた先生亀に、貝の帽子の子亀たちがついて歩く（光る道 `PtsF`、(-165,-150) 付近） |

## 街の作り方（規則の流れ）
地形 `H` → 中心 (CX,CZ) を囲む環状路の高さを外側から「自然の高さ。ただし 1 段外より 2.4〜6.5m 高く」で決める（`RingPts`）→ 街路と敷地を造成 → 環に沿って幅 4.9〜8.8m の敷地を順に割り、階段の軸・区画境界に当たる所は飛ばす（`Ring` / `Frontage`）→ 幅の階級で家の型を抽選（`Lot`）→ 家は 基礎→階→柱間→窓・鎧戸・花箱→屋根→煙突・屋上の暮らし。

## --stats（自分の区画だけの実行）
| zone | hero | mid | small | trace | story |
|---|---|---|---|---|---|
| R2_west/A | 1種/1 (scallop lighthouse×1) | 8種/26 (conch fountain×1, customs tower×1, harbour inn×3, market shop×4, pier×6, sailors' court×1, tread-wheel crane×4, warehouse×6) | 11種/87 (basket×8, cask×11, clam×1, crate×10, drying net×3, hand cart×2, market stall×14, moored shell boat×12, quay lamp×13, sailing shell boat×7, shell garland×6) | 4種/17 (bubble column with pearls×3, cart ruts along the quay×1, mooring ropes×12, tide line of barnacles and weed on the quay×1) | 1種/1 (runaway pearls, carried back by fish×1) |
| R2_west/B | 1種/1 (cathedral of the coral shell×1) | 15種/128 (bell tower×5, cockle-vault house×8, conch fountain of the stair square×1, court house×4, covered bridge over the stair street×20, jettied gable house×13, kelp farmer's house×2, limpet round house×11, loggia house×3, nautilus house×3, roof-garden house×12, shop house×8, stacked house×6, turret house×19, walled garden×13) | 16種/469 (basket×42, bench×32, cask×41, clam basin×9, crate×35, ferry turtle×5, flower pot×51, golden school×1, hand cart×22, kelp drying rack×11, market stall×3, potted tree×60, square lamp×10, street lamp×79, street stall×21, washing line×47) | 3種/34 (growth on the terrace walls×1, sand drifted against the stair foot×32, wheel ruts worn in the paving×1) | 1種/1 (a young manta wearing the washing×1) |
| R2_west/C | 1種/1 (the braided grand kelp, 32 m, with the lamp keeper's house×1) | 3種/16 (manta flight×7, tree house×8, tree house of the lamp keeper×1) | 8種/15233 (coral×3200, coral knoll×630, fish school×6, jelly lamp post×25, jelly lantern×41, rope bridge×8, shell by the path×123, weed tuft×11200) | 3種/8 (bubble column, pearls left in its wake×6, fallen blades swept to the path side×1, flipper prints of the turtle school×1) | 1種/1 (turtle school walking home behind a jelly lantern×1) |

- 固有 5.6M / 延べ 174.4M 三角形、37,238 インスタンス（R0_world を含まない自分の分）、灯り 246（上限 600）。
- 重い固有形状:

| 形 | 三角形 |
|---|---|
| bake:R2_west:Cathedral | 312276 |
| bake:R2_west:GrandKelp | 249528 |
| bake:R2_west:Lighthouse | 195264 |
| bake:R2_west:CathFront | 134332 |
| bake:R2_west:TreeHouse2 | 125772 |
| bake:R2_west:TreeHouse1 | 125516 |
| bake:R2_west:TreeHouse0 | 125516 |
| bake:R2_west:HCourt1 | 121140 |

## 境界と注意
- 門からの道は (-34.5,-105.8)→(-41,-108.6)→(-51,-113)→階段 (-59,-117)→擁壁の上の小広場 (-65.5,-124.5)。そこから環状路 −1 と大階段へつながる。
- **区画の外にはみ出している物**: 岸壁前の船だまり（y −3.3 への掘り下げ）・桟橋・灯台・舟の一部は z −84..−96 にある。z −72..−96 の水路はどの担当の範囲にも入っていないため使った。x は −150..−36 に収まる。

- **読み込む区画の組み合わせで家の抽選が変わる**: エンジンは規則を呼ぶときの種に、規則名の文字列でなく読み込み順の通し番号（`rule->name`）を混ぜている。上の表は単独実行の値。R1_west と一緒に読むと 37,424 インスタンス・B の中物 131 になった（ノルマはどちらでも満たす）。家の型の内訳、鐘楼の本数（4 または 5）、小物の数が変わる。大聖堂・灯台・倉庫・桟橋・橋の数は同じだった。単独実行で見た寄りの画は、統合後の画と細部が一致しない。

## 確認
- 最終の規則で描いて見た画: 俯瞰 `wip/R2_west/fin_air2.png`、岸壁の寄り `fin_quay.png`（係留綱と轍が見える）。
- 小さな修正の前に描いた画: 小広場の寄り `fin_square2.png`（この後、確認用の print 1 行を消した。家の抽選だけが変わる）、主カメラ `fin_full.png`（小広場の擁壁と階段を足す前）、望遠 `fin_req.png`・東の肩 `fin_east.png`（痕跡の追加と擁壁の前）、森の道 `turtles.png`（道端の散布とひれ跡の追加前）。
- **画で確かめていない物**: 亀のひれ跡、階段下の砂だまり、位置を変えたマンタの子と渡し亀の荷台の寄り、道端の貝と草。どれも --check は通っている。

## 弱い所
- 主カメラからは手前の丘（R1_west）に隠れて、港の岸壁と桟橋はほとんど見えない。見えるのは灯台・帆・街・大聖堂・大海藻の梢。
- 森の中に無作為にカメラを置くと、葉が画面をふさぐ位置がある（道と空き地の上は開けている）。
- 大階段の傾斜は急。段の高さを地形に合わせて縦に伸ばしているため、手すりの飾りも縦長になる。
- 光る道の上のタグ「flipper prints」「fallen blades」は規則 1 回で 1 と数えている（実物は多数）。逆に岩礁・サンゴ・海草は散布 1 個ごとに数えている。
