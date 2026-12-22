# RESEARCH — 雪の結晶の舞踏会

調べた事実と、それを画のどこに使ったかの記録。

**資料の読み方についての断り**: この作業環境のネットワーク許可では、下記のウェブページの大半を直接開けなかった（DNS で拒否）。
そのため、数値は**検索エンジンが返した抜粋・要約**から採ったもので、「本文確認済み」と書いた項目以外は原典の本文を読んでいない。
複数の結果で値が食い違ったものは、食い違いのまま範囲で記す。

## 1. 雪の結晶の成長

| 事実 | 出典 | 使った所 |
|---|---|---|
| 六方格子の上で「拡散 → 凍結 → 付着 → 融解」を繰り返す写像で、角板・扇形・樹枝状など実物の型がほぼ出る | J. Gravner, D. Griffeath, "Modeling snow crystal growth II", *Physica D* 237(3), 385–404 (2008) https://doi.org/10.1016/j.physd.2007.09.008 ／ https://mk.bcgsc.ca/snowflakes/paper/modeling-snow-crystal-growth-2.pdf ／ https://arxiv.org/pdf/0711.4020 | `src/snowflake.cpp` の `growFlake()` |
| 上の写像の更新式（どの順で境界質量・結晶質量を移すか） | snowfake 0.2.2（Apache-2.0）https://pypi.org/project/snowfake/0.2.2 — **ソースを読んで式を確認**。コードは流用せず C++ で書き直した | 同上 |
| 扇形角板は、隣り合う柱面の間の角へ向かう稜が目立つ。樹枝状は6本の主枝に側枝。星形板は薄く平ら | https://www.snowcrystals.com/guide/guide.html | 48 種を育てて一覧（`tools/flake_sheet`）で見比べ、43 種を選抜 |

成長中の環境（水蒸気量 ρ、付着しやすさ β・α・θ、融解 μ・γ）は実際の雪が雲の中で通る環境の変化にあたる。途中で環境を 1〜3 回切り替え、1 種ごとに履歴を変えた。窓・吊った結晶・掌・床・行灯に使った 37 種はすべて別の形で、ドレスの刺繍と降る小さな粒は、これらの種を小さくして繰り返し使う。

## 2. 顔

| 事実 | 出典 | 使った所 |
|---|---|---|
| 瞼裂の長さ（目の横幅）女性 約 25.4–26.0 mm、縦 8.5–11.9 mm（報告差あり）、内眼角間 約 32.8–38.3 mm、瞳孔間 女性 約 63.6 mm。「内眼角間＝目の横幅」の 1:1:1 は理想比であって平均ではない | PMC10371930, PMC3482776, PMC9029890, PMC3730197（いずれも https://pmc.ncbi.nlm.nih.gov/articles/…） | `tools/face_measure` で顔の模型を測り、横 25.6 mm・縦 11.6 mm とした（どちらも左の範囲内）。内眼角間は 30.1 mm で、**左の範囲より狭い**。目元が間延びして見えないよう、見た目で選んだ値 |
| 虹彩の横径 約 11.7–11.8 mm。縁に濃い輪（リンバルリング）、瞳孔寄りに捲縮輪 | https://arxiv.org/abs/1906.09149 , PMC8284630, https://en.wikipedia.org/wiki/Iris_(anatomy) | `buildEyes()` |
| 二重の折れ目の高さ（瞼縁から）：中国系 4.0–6.1 mm、マレー系 6.1–8.3 mm、女性の目安 7 mm 前後。目を開くと折れ目の上の皮膚がかぶさり、見える幅はこれより狭い | PMC5665901, PMC6571304, PMC4536062 | `lidFold()`：折れ目の上の皮膚を外へ膨らませ、下へかぶせる |
| まつ毛：上 90–160 本・7–8 mm（3–10 mm）、下 75–80 本・5–6 mm | https://pubmed.ncbi.nlm.nih.gov/17107385/ , https://en.wikipedia.org/wiki/Eyelash , https://www.ncbi.nlm.nih.gov/books/NBK537278/ | `buildLashes()`：上 約 150 本を 3〜4 本ずつ毛先で束ね、目頭 約 4 mm → 目尻寄り 最長 約 12 mm（資料よりやや長い。マスカラの演出）、下 約 75 本 |
| 髪：密度 175–300 本/cm²（平均 223）、前頭部は約 154 本/cm² と薄く、生え際ほど細い軟毛の割合が高い。径 約 69–75 µm | https://bionumbers.hms.harvard.edu/bionumber.aspx?id=116431 , PMC7035527, DOI 10.2147/CCID.S394045 | `buildHair()`：生え際 2 cm で密度と太さを徐々に上げ、産毛を足した |

人物写真（配布用の顔データセット見本など）は、肌のてかり方・まつ毛の束・髪の艶の出方という**一般的な見え方の比較**だけに使った。特定の人物に似せていない。画像は成果物に含めていない。

## 3. 氷

| 事実 | 出典 | 使った所 |
|---|---|---|
| 氷の青は赤い光が吸われるため。厚いほど青い。白く見えるのは気泡 | https://www.whoi.edu/know-your-ocean/did-you-know/why-is-glacier-ice-blue , https://www.gi.alaska.edu/alaska-science-forum/blue-snow-and-ice , https://webexhibits.org/causesofcolor/5C.html | 媒質 `dIce` `dFlake` の吸収（赤ほど大きい）と、むらのある散乱 |
| 亀裂の面は内側で光をはね返して白く見える | 同上 | 床：縦に走る亀裂の面 6 系統と、三つの深さの気泡を、屈折した視線で読む |
| 屈折率 1.31 | 一般に知られた値。出典の本文は未確認 | 氷・結晶の誘電体 |

## 4. 会場と衣装

| 事実 | 出典 | 使った所 |
|---|---|---|
| スウェーデンの ICEHOTEL には、手作りの氷の結晶 220 個を使ったシャンデリアが長さ約 30 m の主広間に下がった年がある。氷はトルネ川から切り出す | https://www.frommers.com/blogs/passportable/very-cool-take-a-look-inside-this-winter-s-incredible-icehotel-in-sweden/ , https://www.icehotel.com/the-story | 「結晶の形に育った氷を吊る」という見立て、氷滴とビーズの連、氷のランタン |
| 逆光の氷は縁が明るく、影は青緑に沈む | リポジトリ内の見本 `opus56-icepalace/reference/benchmark_hall.jpg`（**画像を直接確認**） | 壁を暗く沈め、窓と結晶の縁を明るくする配分 |
| 舞踏会のドレスは、芯地・ボーン・裾のホースヘアブレードで形を保つ | https://www.jovani.com/blog/formal-events/couture-dress-construction/ , https://historicalsewing.com/?p=828 | 裾を細い芯で支え、布の計算ではパニエの形を芯にした |

## 5. 土台にした素材と計算手法

- 人体：MakeHuman の基本メッシュとモーフ（CC0）。`data/makehuman_cc0/` に同梱。
- 髪の光：M. J.-Y. Chiang et al., "A Practical and Controllable Hair and Fur Model for Production Path Tracing" (2016) の式を実装（土台の `opus56-methodtest/cpp` から継承）。
- 布：XPBD（Macklin ほか, 2016）の小刻み更新を実装（同じく継承し、回転する踊り手の座標系へ拡張）。
- 交差判定 Intel Embree 4、ノイズ除去 Intel Open Image Denoise 2.5。画を作る部分はすべて自作。
