# 資料調査 — 宝石の雨が降る温室

画像の転用はしていない。寸法・比率・物性値・構造だけを読み取り、形はすべて C++ で起こした。
「未確認」と書いた値は、出典を見つけられず自分の判断で決めたもの。

## 1. 温室
| 採用したこと | 出典 |
|---|---|
| 曲面の主リブ、鉄骨＋手吹きの小割りガラス、中央の高い身廊という構成。主リブの間隔 12ft6in（約3.8m）、主リブは約42ftの9インチ材 | [Grace's Guide: Palm House, Kew](https://www.gracesguide.co.uk/Palm_House,_Kew_Gardens) / [Wikipedia: Palm House, Kew Gardens](https://en.wikipedia.org/wiki/Palm_House,_Kew_Gardens) / [MIT Dome](https://dome.mit.edu/handle/1721.3/111511) |
| 八角形タイル＋小さな菱形（点）の床。八角 151mm＋点 53mm、または 106mm＋37mm。赤・緑・青・バフ・白 | [Building Conservation: Victorian tiles](https://www.buildingconservation.com/articles/tiles/tiles.htm) / [Original Style](https://www.originalstyle.com/) |
| 柑橘の箱（オランジュリー・タブ）：角柱に玉飾り、板張りの四角い箱。現代の複製は 65〜84cm 角 | [Château de Versailles: Orangery](https://en.chateauversailles.fr/discover/estate/gardens/orangery) / [V&A: caisse carrée](https://collections.vam.ac.uk/item/O72448/caisse-carree-or-caisse-a-plant-pot-sevres-porcelain-factory) / [1stDibs: Versailles planters](https://www.1stdibs.com/answers/what-are-versailles-planters/) |
| 釣鐘ガラス（クロッシュ）：手吹き一体、頂部に摘み、裾が少し開く、緑がかった素地。高さ 25〜44cm | 1stDibs・Antiques Atlas・Chairish の業者記載（学術資料ではない） |

キューの高さは資料ごとに違うため採用していない。ガラス桟の太さは未確認。この場面の温室は実在の建物の再現ではなく、幅6.6m・奥行15m の小さな温室として設計し直した。

## 2. 宝石
| 採用したこと | 出典 |
|---|---|
| 屈折率：コランダム（ルビー・サファイア）1.762–1.778、ダイヤ 2.42、スピネル 1.712–1.782、トパーズ 1.607–1.627、エメラルド 1.560–1.605、水晶 1.544–1.553。分散：コランダム .018、スピネル .020、ダイヤ .044 | [IGS: refractive index table](https://www.gemsociety.org/article/table-refractive-index-double-refraction-gems/) / [UC Berkeley: dispersion](http://nature.berkeley.edu/classes/eps2/wisc/dis.html) / [GemSelect](https://www.gemselect.com/) |
| ラウンドブリリアント：テーブル 53–58%、クラウン角 34.5°、パビリオン角 40.75° | [GIA: anatomy of a round brilliant](https://www.gia.edu/diamond-cut/diamond-cut-anatomy-round-brilliant) / [Wikipedia: Brilliant](https://en.wikipedia.org/wiki/Brilliant_(diamond_cut)) |
| 雨粒＝ブリオレット：しずく形で、テーブルもガードルもなく全面が三角の面 | [Wikipedia: Briolette](https://en.wikipedia.org/wiki/Briolette) / [Lang Antiques](https://www.langantiques.com/university/briolette-cut/) / [GIA: Gems & Gemology](https://www.gia.edu/gems-gemology/spring-21-gemnews-hole-drilled-by-hand-in-briolette) |

演出のための変更：分散は実物の約1.6倍。色は Beer–Lambert 吸収で付け、果実の大きさの石は吸収を弱めて暗く沈まないようにした。複屈折は扱っていない。

## 3. 顔（目・まぶた・まつ毛・髪）
| 採用したこと | 出典 |
|---|---|
| 瞼裂の長さ約 23–28mm、高さ約 8–12mm、MRD1 3.5±0.8mm。本作は計測値で幅 27.4mm・高さ 12.1mm（高さは資料の上限をわずかに超える） | [PMC10371930](https://pmc.ncbi.nlm.nih.gov/articles/PMC10371930/) / [PMC5586704](https://pmc.ncbi.nlm.nih.gov/articles/PMC5586704/) |
| 二重の幅：正面視で見えるまぶたの板（pretarsal show）は平均 2.3〜4.0mm、二重線の高さ 4〜7mm 程度（民族差・測定法の差が大きい） | [PMC4536062](https://pmc.ncbi.nlm.nih.gov/articles/PMC4536062/) / [PMC5665901](https://pmc.ncbi.nlm.nih.gov/articles/PMC5665901) / [Univ. Malaya の3D計測](https://eprints.um.edu.my/18989/1/The_Prevalence_of_Double_Eyelid_and_the_3D_Measurement_of_Orbital_Soft_Tissue_in_Malays_and_Chinese.pdf) |
| まつ毛：上 90–160本（5–6列）、下 75–80本（3–4列）、上 7–8mm、下 5–6mm | [NCBI Bookshelf NBK537278](https://www.ncbi.nlm.nih.gov/books/NBK537278/) / [Wikipedia: Eyelash](https://en.wikipedia.org/wiki/Eyelash) |
| 頭髪：平均約 223本/cm²（175–300）、太さ 80µm 台（集団により差） | [PubMed 6626463](https://pubmed.ncbi.nlm.nih.gov/6626463) / [BioNumbers 116431](https://bionumbers.hms.harvard.edu/bionumber.aspx?id=116431) / [PMC7035527](https://pmc.ncbi.nlm.nih.gov/articles/PMC7035527) |
| 目頭の作り：涙丘は目頭にある小さな桃色のふくらみ、その外側に結膜の三日月形のひだ（半月ひだ） | [Wikipedia: Lacrimal caruncle](https://en.wikipedia.org/wiki/Lacrimal_caruncle) / [Wikipedia: Plica semilunaris](https://en.wikipedia.org/wiki/Plica_semilunaris_of_conjunctiva) / [Univ. of Michigan Kellogg Eye Center](https://kellogg.umich.edu/theeyeshaveit/anatomy/external-eye.html) |
| まぶたの縁は厚さ約 2mm で、内側の角が眼球に触れている（本作では縁の裏から結膜の膜を張って眼球につないだ） | [PMC3077527](https://pmc.ncbi.nlm.nih.gov/articles/PMC3077527) / [NCBI Bookshelf NBK482304](https://www.ncbi.nlm.nih.gov/books/NBK482304/) |

涙丘の寸法（約 3mm）、眼球と角膜の曲率、虹彩径 11.8mm 相当という比率は未確認。まつ毛は最長 10.2mm で資料より長い（演出）。上まつ毛の本数は 230 本を3本ずつの束で生やし、実物より多い（化粧をした目の見え方に合わせた）。頭髪は約10万本（編み込みと小房を含めて曲線 676 万線分）で、9本ずつの細い束（ウィスプ）→副束→房という階層。

## 4. 籠
| 採用したこと | 出典 |
|---|---|
| 縦の芯（stakes）、交互編み（randing）、3本縄編みの帯（waling）、編み込みの縁、縄巻きの持ち手 | [Western Carolina Univ. Craft Revival: basket glossary](https://www.wcu.edu/library/DigitalCollections/CraftRevival/crafts/glossary_baskets.html) / [Wikipedia: Basket weaving](https://en.wikipedia.org/wiki/Basket_weaving) |

## 5. レンダリング手法（公開文献にもとづく実装）
- 毛髪 BSDF：Chiang et al. 2016 “A Practical and Controllable Hair and Fur Model for Production Path Tracing”
- GGX の可視法線サンプリング：Heitz 2018 / Owen スクランブル Sobol：Laine–Karras、Burley 2020
- 肌：ランダムウォーク SSS（Chiang, Kutz, Burley 2016 の係数反転）
- 集光：太陽からのフォトンマップ（Jensen）
- 堆積と布：XPBD（Macklin et al. 2016）
- 枝：空間コロニー法（Runions et al. 2007）
- 色：OKLab / OKLCH（Björn Ottosson 2020）
- 人体の基礎形状：MakeHuman CC0 アセット（`data/makehuman_cc0/LICENSE.md`）
