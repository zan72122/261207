# RESEARCH — 実物資料と、作品への反映

画像や写真はプログラムに読み込んでいません。資料は「数値と仕組み」を知るために使い、形・色・光はすべて式とコードで作っています。
下の「分からなかったこと」には、裏付けを見つけられなかった点を正直に書いています。

## 1. 鏡の反射の連鎖（この絵の主役）

| 調べたこと | 分かったこと | 作品への反映 |
|---|---|---|
| 直角に合わせた2枚の鏡 | 像の数は 360°÷角度−1。90°なら像は3つ、本人と合わせて4人 | 部屋の角を正面に置き、4人に4つの素材を割り当てた。素材が4種という題材と、鏡の幾何がぴたりと一致する |
| 鏡そのものの色 | 鏡はわずかに緑。反射率の山は545nm付近、ガラスの透過の山は510nm付近。N回反射すると反射率のN乗になり、奥ほど暗く緑になる（Lee & Hernández-Andrés 2004 の紹介記事） | 壁の反射率を `oklch(.975 .006 165)` とし、反射のたびに掛ける。奥の列は自然に暗く緑がかる。当初は彩度 .012 にしたが、奥が青緑に濁ったので下げた（低鉄ガラスでは緑が弱い、という資料に合わせた） |
| ヴェルサイユ宮殿「鏡の間」 | 17のアーチに21枚ずつ、計357枚の鏡。金箔ブロンズの柱頭 | 1枚の巨大な鏡ではなく、金のアーケードで区切った鏡の列にした。1枚ごとにごくわずかに傾け、古いガラスのうねりも付けた |

出典:
[What colour is a mirror?](https://medium.com/scientia-blog/what-colour-is-a-mirror-e3d9eda9bfc1) ／
[ZME Science: What color is a mirror](https://www.zmescience.com/science/physics/what-color-is-a-mirror-its-not-a-trick-question) ／
[Guardian Glass](https://www.guardianglass.com) ／
[Colorado Physics Labs: hinged mirror](https://physicslabs.colorado.edu) ／
[Château de Versailles: Hall of Mirrors](https://en.chateauversailles.fr/discover/estate/palace/hall-mirrors) ／
[Bluffton Univ.: Hall of Mirrors](https://homepages.bluffton.edu/~sullivanm/france/versailles/interior/mirrors.html)

## 2. 顔（最優先項目）

`MEASURE=1 ./build/fitting --shot face …` で、変形後の顔を同じ項目で測れます。

| 項目 | 文献値（若い成人女性の平均など） | この王女 | 判断 |
|---|---|---|---|
| 眼裂の幅 | 29.6〜29.9 mm | 28.2 mm（初稿は 29.9 mm） | 平均よりわずかに小さい。まぶたを少し下ろして微笑ませた結果で、人形のように大きくはしない |
| 眼裂の開き | 11.5〜11.6 mm | 10.8 mm（初稿は 11.5 mm） | 平均値ちょうどの初稿は見開いて人形のように、次の版は伏し目で澄まし顔に見えたので、その中間に合わせた |
| 内眼角の間隔 | 32.8〜33.4 mm | 27.0 mm | **平均より狭い**。顔幅133.5mmとの釣り合いと、奥行きのある鼻根を優先した意図的な選択 |
| 上まつ毛 | 90〜160本、5〜6列、長さ7〜8mm（3〜10mm） | 最大172本を植え、目頭側を間引く。長さ約3.5〜10mm | 34の扇状の束にまとめ、毛先を寄せて「塗った」感じを避けた |
| 下まつ毛 | 75〜80本 | 78本 | — |
| 二重 | 二重の人は一重より眼裂が長く、瞳孔からまぶた縁までの距離も大きい | 上まぶた縁の約3〜8mm上に折り目を彫る | 折り目は谷・下の膨らみ・上の膨らみの3段で造形 |

出典（計測）:
[PMC3482776](https://pmc.ncbi.nlm.nih.gov/articles/PMC3482776) ／
[PMC8531312](https://pmc.ncbi.nlm.nih.gov/articles/PMC8531312) ／
[PMC3562989](https://pmc.ncbi.nlm.nih.gov/articles/PMC3562989) ／
[PMC9029890](https://pmc.ncbi.nlm.nih.gov/articles/PMC9029890) ／
[PMC8783922](https://pmc.ncbi.nlm.nih.gov/articles/PMC8783922) ／
[PMC10371930](https://pmc.ncbi.nlm.nih.gov/articles/PMC10371930) ／
[PMC9116947](https://pmc.ncbi.nlm.nih.gov/articles/PMC9116947) ／
[PMC5586704](https://pmc.ncbi.nlm.nih.gov/articles/PMC5586704) ／
[PubMed 10096619](https://pubmed.ncbi.nlm.nih.gov/10096619) ／
[PubMed 27861404](https://pubmed.ncbi.nlm.nih.gov/27861404)

出典（まつ毛）:
[PubMed 17107385](https://pubmed.ncbi.nlm.nih.gov/17107385) ／
[NCBI Bookshelf NBK537278](https://www.ncbi.nlm.nih.gov/books/NBK537278) ／
[Wikipedia: Eyelash](https://en.wikipedia.org/wiki/Eyelash) ／
[PMC6147748](https://pmc.ncbi.nlm.nih.gov/articles/PMC6147748) ／
[Br J Dermatol 162(2):304](https://academic.oup.com/bjd/article/162/2/304/6642272)

出典（二重）:
[PMC9509013](https://pmc.ncbi.nlm.nih.gov/articles/PMC9509013) ／
[PMC8568474](https://pmc.ncbi.nlm.nih.gov/articles/PMC8568474) ／
[PMC6137047](https://pmc.ncbi.nlm.nih.gov/articles/PMC6137047) ／
[PMC11164708](https://pmc.ncbi.nlm.nih.gov/articles/PMC11164708)

## 3. 回るスカート

- 回転するスカートは、上下に波打つのではなく、**鋭い山と緩い谷**をもつ回転する模様をつくる。遠心力とコリオリの力の釣り合いで説明できる。
- 反映: 布シミュレーションに遠心力・コリオリ・空気抵抗を入れ、3つのローブが裾に向かって遅れて付くようにした。襞は腰から裾へ斜めに流れる。

出典: [Guven, Hanna, Müller 2013（arXiv:1306.2619）](https://arxiv.org/abs/1306.2619) ／ [Virginia Tech News](https://news.vt.edu/articles/2013/12/120413-engineering-understandingdynamics.html)

## 4. 4つの素材

| 素材 | 分かったこと | 作品への反映 |
|---|---|---|
| 絹（サテン） | 糸が長く浮く（織り目が少ない）ため、平織や綾織より艶が強い。光沢は「鏡のような反射と拡散の比」で定義される。反射の山は襞の曲がりが最も強い所に出る | 異方性GGXで、襞の稜線に細長い光が走るようにした。最初は拡散が強すぎて綿に見えたので、鏡面側の比率を上げて作り直した |
| 星屑 | — （天体写真ではなく刺繍の発想で設計） | 渦巻き状の帯に沿って発光粒・星形スパンコールの密度を変え、金糸で星座を縫った。チュールは光を拾う薄い膜 |
| 花びら | 花弁の表皮は円錐形の細胞が並び、レンズとして色素に光を集めて**色を濃く**見せる一方、反射光を均等に散らして**艶を抑え、ビロードのように**見せる | 花弁の材質は鏡面を弱く、柔らかいシーンを強くし、裏から光が透けるようにした。付け根は濃く、縁は淡い |
| 氷 | 雪の結晶は温度と湿度で板状にも柱状にもなる。枝は拡散による不安定で伸び、さらに横枝が付く | 柱状（六角柱の氷片）、樹枝状（雪の結晶7種）、板状（霜の薄片）の3種類を全部使った |

出典（絹）:
[Irawan & Marschner, Cornell](https://w1.graphics.cornell.edu/pubs/2006/IM06.pdf) ／
[Microcylinder cloth model, UCSD](https://datarepo.eng.ucsd.edu/visiondata/obisker/public_html/cloth/microcylinder-sg13.pdf) ／
[PMC8132013](https://pmc.ncbi.nlm.nih.gov/articles/PMC8132013) ／
[CAMEO: Satin weave](https://cameo.mfa.org/wiki/Satin_weave)

出典（花びら）:
[PMC3170151](https://pmc.ncbi.nlm.nih.gov/articles/PMC3170151) ／
[Faraday Discussions 2020, 223](https://pubs.rsc.org/en/content/articlepdf/2020/fd/d0fd00055h) ／
[Wilts et al. 2018, New Phytologist](https://cdn.unifr.ch/ami-db/uploads/file/94a219e3-68c8-4820-a0ce-c7fd91797893/Wilts_et_al-2018-New_Phytologist.pdf) ／
[Kew: Plant colours are not all about pigments](https://www.kew.org/blogs/kew-science/plant-colours-are-not-all-about-pigments)

出典（氷）:
[Libbrecht（arXiv:1910.09067）](https://arxiv.org/pdf/1910.09067) ／
[Libbrecht（arXiv:1910.06389）](https://arxiv.org/pdf/1910.06389) ／
[Caltech: dendrites](https://www.its.caltech.edu/~atomic/snowcrystals/dendrites/dendrite.htm) ／
[UBC: snow crystal habits](https://eoas.ubc.ca/courses/atsc113/snow/met_concepts/07-met_concepts/07kl-snow-crystal-habits/)

衣装づくりの参考: [W Magazine: Elle Fanning の Dior（花びらを1枚ずつ縫い付け）](https://wmagazine.com/gallery/dior-couture-cannes-elle-fanning) ／ [Interview: Dior 2017年春夏の天体モチーフ](https://interviewmagazine.com/fashion/dior-haute-couture-spring-2017)

## 5. 分からなかったこと・資料から外れた所

- **絹のシャルムーズそのものを測った反射データ**は見つかりませんでした（見つかった測定例はポリエステル）。艶の強さは見た目で決めています。
- 雪の結晶の横枝を60度にしたのは、六方晶の対称性からの一般的な知識です。今回の検索では、その角度を直接述べた資料は確認できていません。
- **薔薇の花弁の「付け根が濃く縁が淡い」濃淡**は、品種差が大きく、裏付けの資料はありません。絵としての選択です。
- 花びらのドレスの標準的な枚数や重ね方の数値資料も見つかりませんでした。約6千7百枚という数は、隙間なく鱗状に重なる密度から逆算したものです。
