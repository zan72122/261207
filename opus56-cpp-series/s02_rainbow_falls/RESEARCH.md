# RESEARCH.md — 実物資料と出典

写真はすべて**見て比べるためだけ**に使い、リポジトリにもレンダリングにも入れていない(貼り付け・投影・学習なし)。
数値として使ったものと、見た目の観察として使ったものを分けて記す。

## 1. 数値として実装に入れた知見

| 対象 | 調べた事実 | 実装での使い方 | 出典 |
|---|---|---|---|
| 虹の位置 | 主虹は対日点から約 40〜42°、副虹は約 51° で色順が逆。その間は暗い(アレキサンダーの暗帯) | `render.cpp` の `bowPhase`。しぶきの位相関数として角度だけで色を決める。虹は描き込まず、太陽の位置から自然に現れる。帯の幅だけは見やすさのため約 2° → 3° に広げた(美術的判断) | [U. Washington (PDF)](https://atmos.uw.edu/academics/classes/2008Q2/101/rainbows_S08.pdf), [UNSW Physclips](https://animations.physics.unsw.edu.au/jw/light/chromatic_dispersion_rainbows_Alexanders_dark_band.htm), [US National Weather Service](https://www.weather.gov/fgz/Rainbow) |
| 滝の白さ | 落下する水は空気を巻き込み(air entrainment)、気泡と滴で白く散乱する | `falls.cpp` で落下速度とともに散乱量を増やし、下ほど白く不透明にした | [Kiger & Duncan 2012, Annu. Rev. Fluid Mech. (PDF)](https://data-ww3.ifremer.fr/BIB/Kiger_Duncan_ARFM2012.pdf) |
| しぶき | 冠(crown)は薄い壁と太い縁を持ち、縁の先端から糸が伸びて滴に分かれる | `splash.cpp` の `crown()`、指の間の膜、しっぽが弾く糸 | [Splash (fluid mechanics), Wikipedia](https://en.wikipedia.org/wiki/Splash_(fluid_mechanics)) |
| 参加媒質の計算 | 不均質媒質の delta tracking / ratio tracking による不偏な距離標本と透過率 | `volume.cpp` / `render.cpp`(雲・滝・遠景の積雲) | [Novák et al. 2018 (PDF)](https://cs.dartmouth.edu/wjarosz/publications/novak18monte.pdf), [Kutz et al. 2017 系の解説 (PDF)](https://par.nsf.gov/servlets/purl/10106611) |
| 魚のきらめき | 鱗の虹色素胞ではグアニン結晶の多層膜が角度で変わる反射を生む | `fish.cpp` の `irid()`。見る角度で色相がずれる鏡面反射を色素の上に重ねた | [PMC4345507](https://pmc.ncbi.nlm.nih.gov/articles/PMC4345507), [Koi fish scale iridophore, BGU](https://cris.bgu.ac.il/en/publications/koi-fish-scale-iridophore-cells-orient-guanine-crystals-to-maximi-2/) |
| 目の開き | 角膜反射から上まぶた縁までの距離(MRD1)は平均約 3.5 mm。女性の眉は男性より約 2.5 mm 高い | 開きすぎ(驚き顔)と閉じすぎを避ける目安。物語の姫として平均よりわずかに大きくした | [PubMed 10365046](https://pubmed.ncbi.nlm.nih.gov/10365046/) |
| 顔の比率 | 魅力が高いと評価されたのは、目と口の距離が顔の長さの約 36%、両目の間隔が顔幅の約 46% | 素体の顔を大きく崩さない根拠にした。最初の案(変形を多く掛けた顔)は、この比率から外れて不自然だったため捨てた | [PMC2814183](https://pmc.ncbi.nlm.nih.gov/articles/PMC2814183) |
| 柱状節理の滝 | 玄武岩の六角柱が並び、滝口では柱が吊り下がる | `cliff.cpp`。Voronoi 分割の角柱、横割れ、滝口の吊り柱 | [Svartifoss, Wikipedia](https://en.wikipedia.org/wiki/Svartifoss), [Oregon State Univ.](https://volcano.oregonstate.edu/columnar-jointing), [Guide to Iceland](https://guidetoiceland.is/best-of-iceland/basalt-columns-in-iceland) |

### 出典を見つけられず、自分の判断で決めた数値
- 二重の溝の高さ(まつ毛の生え際から約 1.0〜3.3 mm、目尻側へ平行)と溝の深さ(約 0.7 mm)。
- まつ毛の長さ(上 約 5〜14 mm、下 2〜4.8 mm)、束の数(片目の上 76 束)。上は実物の平均より長めで、伏し目でも見えるようにした誇張。
- 柱の直径(背景 約 34 cm、手前 約 21〜23 cm)。画面内で「崖」と「座れる石」に見える大きさで決めた。
- 糸状の水がくびれる間隔は「直径の約 4.5 倍」という一般に知られるレイリーの値を使ったが、今回は一次資料を確認していない。

## 2. 観察に使った写真(Open Images V7 validation、いずれも表示上は CC BY 2.0)

Wikimedia Commons の画像サーバーにはこの環境から接続できなかったため、接続できる Open Images を使った。

### 滝(落下筋・彗星状の塊・根元の白さ)

- `44ea22dbe48d87e7` 「10062007 115658 MDP 0020」 Turol Jones, un artista de cojones — <https://www.flickr.com/photos/10352740@N03/11015144294/>
- `372e18c45fc8e986` 「Waterfall」 Jevgenijs Slihto — <https://www.flickr.com/photos/101181388@N07/9667783776>
- `2727d94d98934630` 「Big Basin State Park - Leica M240 Sample Images」 Christopher Michel — <https://www.flickr.com/photos/cmichel67/8835408821>

### 虹(帯の幅・内側の明るさ・背景とのコントラスト)

- `e97f0aebe2cf934c` 「Untitled」 Javierosh — <https://www.flickr.com/photos/javierosh/13417277183/>
- `9a4bbb932fc743c0` 「Oh Wow! Single Rainbow, Man!」 Beth Coll Anderson — <https://www.flickr.com/photos/pixelrn/5121608951>
- `540337be04603684` 「Untitled」 usehung — <https://www.flickr.com/photos/13639809@N03/20791048271>

### 積雲(輪郭の粒立ち・底の平らさ・影側の色)

- `787157682055e26b` 「Clouds」 TannerWilliamTackett:) — <https://www.flickr.com/photos/30439330@N07/4596870049>
- `07b166a6e49d0c1a` 「Humbled. Incredible. Speechless. [insert trite word here]」 Lindsay Eyink — <https://www.flickr.com/photos/leyink/5474999674>

### 鯉・金魚(頭の丸み・鱗の重なり・水面越しの見え方)

- `bb0cfdbdbe3fad47` 「flying fish」 psyberartist — <https://www.flickr.com/photos/psyberartist/5208337032>
- `fd71e6a8ebf8be84` 「100_2612」 VangieAdH — <https://www.flickr.com/photos/vangieam/214288734>
- `f6c5c3905f779356` 「I AM Fish」 shira gal — <https://www.flickr.com/photos/miss_pupik/62398069>

### 水滴・跳ね(冠の縁、糸から玉への変化)

- `0676d1b547bad11d` 「Water splash」 Ivars Dicpeteris — <https://www.flickr.com/photos/124813408@N04/17145452577>
- `116f75bdc289b599` 「Gota de Coca Cola」 Henrique Simplicio — <https://www.flickr.com/photos/henriquesimplicio/8738926897>
- `62c73d8037b8da9d` 「Luz III」 marcusrg — <https://www.flickr.com/photos/canoafurada/143127391>

### 目・まつ毛(束感、二重の溝、虹彩の繊維、映り込み)

- `57ff4b69f247947f` 「Sariojo」 Eneas De Troya — <https://www.flickr.com/photos/eneas/4766245349>
- `56b38bbdc050a72a` 「Aryan - photofunia.com」 rgarg — <https://www.flickr.com/photos/rgarg/2715382555>
- `3f4e19e4eadc267d` 「Olho do meu amor - Eye of my love」 Glauco Umbelino — <https://www.flickr.com/photos/geoglauco/1394676390>
- `4784696629bd9345` 「Catchlights」 David Levine — <https://www.flickr.com/photos/daveemma/5934761139>
- `19057858c91f7208` 「DSC_0036_pp」 Luis Avilesortiz — <https://www.flickr.com/photos/walkingcamera/5656392547>

## 3. 資料と見比べて直した点

| 見つけた差 | 直し方 |
|---|---|
| 滝が色付きの薄い布に見えた。実物は「丸い先端と、ほつれた尾を持つ白い塊」の集まり | 落下する塊(彗星)を 1,900 個、18 本の筋の束として密度格子に描き込んだ |
| 実物の滝は下ほど白い | 質量保存だけでは下が薄くなるので、空気の巻き込みによる散乱増加を入れた |
| 手からこぼれる水が等間隔の棒に見えた | 上は連続した細い糸、途中でくびれ、不ぞろいの滴と小さな衛星滴に分かれる形に変えた |
| 跳ねの冠がガラスの器に見えた | 壁を低くして破れを増やし、水の大半を糸と滴に回した |
| まつ毛が櫛のように均一だった | 2〜4 本が先でまとまる束にし、目頭は短く、目尻寄りを最長にした |
| 二重の線が目の中央だけで途切れた | 生え際からの距離を座標にして、目頭から目尻の外まで平行に続く溝を彫った |
| 岩が積み木に見えた。実物の柱状節理は細長く、継ぎ目は不規則 | 柱を細くし、1 本の節を最長 2.3 m まで伸ばした。横筋の凹凸と柱ごとの色差を加え、苔は上面と湿った筋だけに付けた |
| 滝壺の跳ね返りが綿の塊に見えた | 太さ 1 cm 前後の細い放物線の筋と、高さとともに薄れる霧に分けた |
| 頭頂が分け目で深く割れていた | 分け目をティアラの手前で終わらせ、その後ろの髪は一つの丸みで後ろへ流した |
| 魚の頭が尖っていた | 鯉・金魚の写真に合わせて鼻先を丸め、唇とエラぶたの段差を付けた |

## 4. 形状データ
- 人体の素体とモーフ: MakeHuman(CC0)。`data/makehuman_cc0/LICENSE.md` を参照。それ以外の形はすべて C++ で生成している。
