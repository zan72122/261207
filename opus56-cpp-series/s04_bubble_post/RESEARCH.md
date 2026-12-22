# RESEARCH — 実物資料と、それを作品のどこに使ったか

調べ方：ウェブ検索で資料を探し、検索結果に表示された要約・抜粋から数値と特徴を拾った。この作業環境からは多くのサイト（写真サイトを含む）へ直接は接続できなかったため、**本文や写真そのものを開いて確かめられたわけではない**。数値が資料ごとに違うものは幅で書いた。写真は一枚も取り込んでいない（作品内の画像はすべて計算で作った形と材質）。

## 1. シャボン玉の薄膜干渉

| 分かったこと | 出典 | 使った場所 |
|---|---|---|
| 反射が強まる条件は 2nt = (m+½)λ。石けん膜の屈折率はおよそ 1.33。極端に薄い膜は表裏の反射が打ち消し合って暗く見える | [OpenStax College Physics 2e §27.7](https://openstax.org/books/college-physics-2e/pages/27-7-thin-film-interference)、[Thin-film interference (Wikipedia)](https://en.wikipedia.org/wiki/Thin-film_interference)、[UCI Physics demo 6D30.20](https://www.physics.uci.edu/~demos/entries/6D30.20.html) | `film.h`：385〜740 nm を細かく刻んで反射率を積分し、膜厚×入射角の色の表にする |
| 膜は重力で下へ流れ、上が薄く下が厚い。色は茶・金・青緑・青・紫・赤紫と並び、スペクトルの虹の順とは違う。最初の明るい帯はほぼ白い | [Harvard Natural Sciences: Thin Film Interference](https://sciencedemonstrations.fas.harvard.edu/presentations/thin-film-interference)、[HyperPhysics: Soap Film](http://hyperphysics.phy-astr.gsu.edu/hbase/phyopt/soapfilm.html)、[Univ. of Arizona, Bubble Color](https://webs.optics.arizona.edu/gsmith/BubbleColor.html) | `bubbles.cpp filmThickness()`：頂上 100 nm 台、下部 800 nm 前後。色は手で塗らず、膜厚から計算 |
| 巨大シャボン玉の液には長い高分子（グアーガム・PEO）を入れる。膜は数 µm。上下で厚みが指数的に変わる | [Frazier, Jiang, Burton: How to make a giant bubble (arXiv:1908.00537)](https://arxiv.org/abs/1908.00537)、[Pasquet ほか: Thickness profiles of giant soap films (arXiv:2209.03468)](https://arxiv.org/abs/2209.03468) | 郵便屋さんの道具を「棒＋輪＋たらいの液」とした。膜厚は本物の数 µm では干渉色が白く飽和するため、**色が最も豊かな数百 nm に寄せた（誇張）** |
| 玉の手前の面は凸面鏡で正立像、奥の面は凹面鏡で倒立像を映す。奥の面にも別の干渉色が重なる | [Atmospheric Optics: bubble optics](https://atoptics.co.uk/blog/opod-bubble-optics/)、[Bubbles – Interference & Reflections](https://atoptics.co.uk/blog/bubbles-interference-and-reflections-opod/) | `render.cpp`：膜に当たるたびに「透過」と「反射」の両方を必ず追う。カメラの背後の丘・木・空まで 360 度作り、玉に映す |

## 2. 顔（最優先）

| 分かったこと | 出典 | 使った場所 |
|---|---|---|
| 成人女性の瞼裂（目の横幅）はおよそ 23〜30 mm、縦は 8〜11 mm 台。二重の若い女性の例で 25.5 mm × 9.9 mm | [PMC5586704](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5586704/)、[PMC10371930](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10371930/)、[PubMed 10365046](https://pubmed.ncbi.nlm.nih.gov/10365046/) | `sculpt.cpp`：実寸で測る関数を作り、横約 30 mm・縦約 11.6 mm に決めた。実測の上限を少しだけ超える「おとぎ話の人物としての大きさ」で、人形のような極端な拡大はしない |
| 二重の線はまつ毛の生え際の数 mm 上に、目頭から目尻へ弧を描く溝としてできる | 同上の瞼の計測研究 | `princess.cpp lidRelief()`：線の溝・上下のふくらみを頂点で彫る（絵ではない） |
| 髪の色は繊維内部の吸収と、反射・透過・内部反射の 3 種の光路で決まる。吸収係数は「見せたい色」と方位角方向の粗さから逆算できる | [Chiang ほか 2016, A Practical and Controllable Hair and Fur Model for Production Path Tracing](https://disneyanimation.com/publications/a-practical-and-controllable-hair-and-fur-model-for-production-path-tracing)（[DOI 10.1111/cgf.12830](https://diglib.eg.org/handle/10.1111/cgf12830)） | `bsdf.h` の髪・まつ毛・眉 |

## 3. 手紙と郵便

| 分かったこと | 出典 | 使った場所 |
|---|---|---|
| 航空便の封筒は赤と青の斜め縞の縁取り。米国では 1928 年の郵便案内に登場 | [Smithsonian National Postal Museum](https://postalmuseum.si.edu/)、[Linn's Stamp News](https://www.linns.com/)、[The Henry Ford](https://www.thehenryford.org/)（1938 年の封筒 4.25×9.5 in） | 封筒の縁、王女のスカートの裾 |
| 日本の丸ポスト（郵便差出箱 1 号・丸型）は 1970 年代まで広く使われた円筒形で、朱色に近い赤 | [郵政博物館 研究紀要「郵便差出箱1号規格改正の経緯」](https://www.postalmuseum.jp/publication/research/research_10_13.pdf)、[郵便ポスト (WIKI)](https://ja.wikid.org/%E9%83%B5%E4%BE%BF%E3%83%9D%E3%82%B9%E3%83%88) | `postmaster.cpp` の丸ポスト。寸法の一次資料は見つけられず、高さ約 1.35 m・直径約 40 cm は記憶に基づく目安 |

## 4. 花の谷

| 分かったこと | 出典 | 使った場所 |
|---|---|---|
| コスモスは舌状花がおよそ 8 枚、先が切り落とされたようで歯がある。舌状花 15〜50 mm、頭花は約 8 cm まで。中心は黄色い筒状花。葉は糸のように細かく裂ける。草丈 0.5〜2 m | [NC State Extension](https://plants.ces.ncsu.edu/plants/cosmos-bipinnatus/common-name/cut-leaf-cosmos/)、[RHS](https://www.rhs.org.uk/plants/30717/cosmos-bipinnatus/details)、[VicFlora / HortFlora](https://hortflora.rbg.vic.gov.au/taxon/ada4e17c-5340-11e7-b82b-005056b0018f) | `flora.cpp`：花びら 8 枚・歯付き・羽状の葉 |
| 北海道・美瑛の「四季彩の丘」は、丘の起伏に沿って赤・黄・紫・白の花を帯状に植える（約 30 種） | [HOKKAIDO LOVE! (visit-hokkaido)](https://www.visit-hokkaido.jp/en/spot/detail_10363.html)、[LIVE JAPAN](https://livejapan.com/en/in-hokkaido/in-pref-hokkaido/in-furano_biei_sounkyo/article-a1000325)、[nippon.com](https://www.nippon.com/en/articles/-/14074) | 川の向こう斜面の縞の花畑 `land.cpp floraAt()`。帯の幅 5 m は資料に数値がなく、見た目で決めた |

## 5. 描画の技術

| 技術 | 出典 |
|---|---|
| 光線と形の交差判定 | [Intel Embree](https://www.embree.org/) |
| 仕上げの雑音除去 | [Intel Open Image Denoise](https://www.openimagedenoise.org/) |
| OKLCH / OKLab 色空間 | [Björn Ottosson, A perceptual color space for image processing](https://bottosson.github.io/posts/oklab/) |
| 人体の基礎の形（CC0） | [MakeHuman](http://www.makehumancommunity.org/) |
