# RESEARCH — 調べた資料と、設計にどう使ったか

文章資料は Web 検索で要点を確認した（検索結果の要約で確認したものを含み、論文本文をすべて通読したわけではない）。
写真は、この環境から写真サイトへ接続できなかったため、公有の肖像写真 1 点だけを手元で並べて測った。

## 1. 顔（最優先）

| 項目 | 資料の値 | この作品 | 出典 |
|---|---|---|---|
| 目の横幅（瞼裂長） | 二重の若い女性で平均 25.5 mm。ほかの集団では約 22.7〜26 mm | 27.0 mm | [韓国人女性の計測](https://doaj.org/article/d576e8226be94335b9aec6816f27c8f6)、[PMC10371930](https://pmc.ncbi.nlm.nih.gov/articles/PMC10371930)、[PubMed 10365046](https://pubmed.ncbi.nlm.nih.gov/10365046/) |
| 目の開き（瞼裂高） | 二重の若い女性で平均 9.9 mm。ほかの集団では約 8.6〜11.9 mm | 11.2 mm（見上げる表情なので範囲の上側） | 同上、[PMC5586704](https://pmc.ncbi.nlm.nih.gov/articles/PMC5586704)、[PMC3730197](https://pmc.ncbi.nlm.nih.gov/articles/PMC3730197) |
| 二重の線の高さ | 集団により約 4〜8 mm。美容外科の設計値は約 7 mm 以下 | まつ毛の上 3.0（目頭側）〜8.2 mm（最も高い所） | [上まぶたの溝の比較](https://doaj.org/article/8827b095cb124a9784f9dbc3d8e6c2f7)、[PRS Global Open 2024](https://doaj.org/article/c7081e0edcfa43d5b86802cc9e2a27d9) |
| まつ毛 | 上 90〜160 本・8〜12 mm、下 75〜80 本・5〜8 mm、太さ約 0.06〜0.07 mm | 上 約 190 本・3〜9 mm、下 75 本・2〜5 mm、上は太さ 0.12〜0.16 mm（マスカラを塗った想定で太くした） | [PubMed 17107385](https://pubmed.ncbi.nlm.nih.gov/17107385/)、[NCBI Bookshelf NBK537278](https://www.ncbi.nlm.nih.gov/books/NBK537278/)、[Wikipedia: Eyelash](https://en.wikipedia.org/wiki/Eyelash) |

- 瞳の向き: 実物の目は、視線と瞳の中心軸がわずかにずれている（カッパ角）。ふつうは瞳がこめかみ側へ寄り、正面を見ても寄り目に見えない → 両目の瞳を視線より 4.5 度外へ向けた。向きは資料で確認したが、4.5 度という値は見た目で決めたもので、資料の平均値ではない。[EyeWiki: Optical Axes and Angle Kappa](https://eyewiki.aao.org/Optical_Axes_and_Angle_Kappa)、[EyeWiki: Pseudostrabismus](https://eyewiki.aao.org/Pseudostrabismus)
- 目頭の肉（涙丘）: 高さ約 5 mm・幅約 3 mm → 見える幅を約 3.5 mm に縮めた（初稿は 5 mm を超え、充血して見えた）。[Eye (Nature)](https://www.nature.com/articles/eye2008316)
- 目の寸法は、モーフ適用後のメッシュから頂点間距離を計算して確かめた（`src/princess.cpp` と同じ配合を別スクリプトで再計算）。
- 肌の色: NASA の公有肖像写真（Eileen Collins、PyPI の [scikit-image](https://pypi.org/project/scikit-image/) に同梱の `astronaut.png`）の頬と額を OKLCH で測定した。頬は L 0.69〜0.81、C 0.047〜0.049、色相 56〜62。初期の自作の頬は L 0.59、C 0.071、色相 33 で「暗く赤すぎる」と分かり、基本色を L 0.880 / C 0.045 / h 57 に直した。写真は測定にだけ使い、作品には貼っていない。
- 髪の質感モデル: Chiang ほか 2016 [A Practical and Controllable Hair and Fur Model for Production Path Tracing](https://diglib.eg.org/handle/10.1111/cgf12830)

## 2. 虹色の波紋

- 薄膜干渉では膜の厚さで色が決まり、厚さが変わると虹の順序が繰り返す → 輪ごとに赤〜紫を 1 周させ、外へ行くほど周期を広げた。[HyperPhysics: oil film](https://hyperphysics.gsu.edu/hbase/phyopt/oilfilm.html)、[Wikipedia: Thin-film interference](https://en.wikipedia.org/wiki/Thin-film_interference)、[Swarthmore Chromatic Cabinet](https://chromaticcabinet.swarthmore.edu/?p=121)
- 水面波は波長 約 1.7 cm で位相速度が最小（約 23 cm/s）になり、短い波ほど先へ進む → つま先付近の波長を 3.4 cm から始めた。外側ほど波長を伸ばしたのは、全景で輪が読めるようにするための演出であり、実際の分散の再現ではない。[Wikipedia: Capillary wave](https://en.wikipedia.org/wiki/Capillary_wave)、[arXiv:1001.4715](https://arxiv.org/pdf/1001.4715)

## 3. 水たまりの鏡像と構図

- カメラを水面すれすれまで下げると小さな水たまりが湖のように見え、静かな水面ほど鏡像が強い → 全景は高さ 0.50 m、王国の寄りは 0.21 m から、城とプリンセスを少し見上げて撮った。[Digital Photography School](https://digital-photography-school.com/?p=71997)、[500px ISO](https://iso.500px.com/6-photography-tips-making-puddles-look-epic)、[iPhone Photography School](https://iphonephotographyschool.com/puddle-water-reflections/)、[SLR Lounge](https://www.slrlounge.com/10-tips-for-better-water-reflection-photography/)

## 4. 王国の城

- ノイシュヴァンシュタイン城: 最も高い塔は約 65 m、長さ約 150 m、円錐屋根の塔が段々に重なる → 高い塔 1 本を頂点に、低い塔と門楼を段状に並べる骨格だけを参考にした（写しではない）。[公式サイト](https://www.neuschwanstein.de/englisch/palace/history.htm)、[Illustrarch](https://illustrarch.com/history-heritage/78420-neuschwanstein-castle-architecture.html)、[Culture Trip](https://theculturetrip.com/europe/germany/articles/the-story-behind-germanys-neuschwanstein-castle)

## 5. 色の定義

- 全色を OKLCH（明度・彩度・色相）で書き、自作の変換で線形 RGB に直す。[Wikipedia: Oklab color space](https://en.wikipedia.org/wiki/Oklab_color_space)

## 6. 素材データ（作品に使ったもの）

- 人体の基礎メッシュ・変形目標・骨格: MakeHuman の CC0 データ（`data/makehuman_cc0/LICENSE.md`）。
- 写真・画像テクスチャ・スプライトは使っていない。
