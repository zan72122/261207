# RESEARCH — 実物資料と、それをどこに使ったか

## 調べ方についての正直な注記

この作業環境のネットワークでは、資料ページの本文と写真を直接開けなかった（Wikipedia、PubMed、Flickr、Unsplash などは接続が拒否された）。
そのため、以下は **Web 検索が返した要約文に書かれていた事実** だけを使っている。ページ本文や写真を目で見て確認したものではない。
数値は「検索要約に出てきた値」であり、一次文献の表を自分で照合したものではない。

画像・写真・テクスチャは一切取り込んでいない。人体のモーフ基礎データだけは MakeHuman の CC0 データ（`data/makehuman_cc0/LICENSE.md`）を使っている。

## 1. 水晶の洞窟

| 分かったこと | 使った場所 | 出典 |
|---|---|---|
| ナイカ鉱山「結晶の洞窟」は約 10×30 m の馬蹄形。床・壁・天井から、白く半透明のセレナイト（石膏）の巨大な柱が斜めに伸びる。長さは最大 11〜12 m ほど | 奥を斜めに横切る青白い柱（`cave.cpp` の `bs`、`seleniteMesh`）。まっすぐ並べず、床と壁と天井から斜めに交差させた | [Wikipedia: Cave of the Crystals / Naica Mine](https://en.wikipedia.com/wiki/Cave_of_the_Crystals)、[National Geographic](https://www.nationalgeographic.com/science/article/giant-crystal-cave-mexico-mystery-solved) |
| 水晶は六角柱と菱面体の先端を持つ。先端の 6 面は大きさが揃わず、1 面が大きくなりやすい | `quartzMesh`：六角柱の面ごとに距離をばらつかせ、先端面も不揃いにした | [galleries.com: Quartz](https://galleries.com/minerals/silicate/quartz/quartz.htm) |
| 柱面には、結晶の軸に直角な横筋（条線）が出る | `materials.cpp` の `crystal`：柱面だけに横筋の微細な凹凸 | 同上 |
| 晶洞の水晶は片端で岩に付き、根元が白く濁り、先が澄むことが多い | 媒質の濁り `veil` と根元側の散乱を強めた | 同上 |
| 紫水晶の色は先端の菱面体面に平行な帯や、内部の「ファントム」として偏る | `crystalMedium` の `zone` と成長帯 | [Mineralogy (NOVA)](https://blogs.nvcc.edu/mineralogy/?p=137)、[FossilEra: Amethyst](https://www.fossilera.com/pages/amethyst-purple-quartz-that-became-a-legend) |

## 2. 光の分散（虹）

| 分かったこと | 使った場所 | 出典 |
|---|---|---|
| プリズムは波長ごとに屈折角が違い、青がより強く曲がる。色の分離は離れるほど広がる | 波長を連続でサンプリングし、屈折率を波長の関数にした（`render.cpp` の `Spectrum`） | [Spectroscopy Online: Prisms](https://www.spectroscopyonline.com/view/prisms) |

**誇張の開示**：水晶の屈折率は約 1.544、可視域での差は約 0.0135 とした（知識による値）。大水晶だけは差を 0.070、つまり **実物の約 5 倍** にしている。
実物の値では、洞窟の中の 2〜3 m では虹がほとんど開かない。霧の中の光束の明るさにも演出用の倍率（`beamGain`）を掛けている。光の向き・分かれ方・砂の上の光だまりは、実際に光線を屈折させて計算した結果である。

## 3. ドラゴンの赤ちゃん

| 分かったこと | 使った場所 | 出典 |
|---|---|---|
| 「ベビースキーマ」：大きな頭、丸い顔、高く張り出した額、大きな目、小さな鼻と口が、可愛さと世話をしたい気持ちを高める | 頭を体に対して 1.2 倍、首をほぼ無くし、目を顔の下寄りに離して配置（`dragon.cpp`） | [Glocker et al., PMC3260535](https://pmc.ncbi.nlm.nih.gov/articles/PMC3260535)、[PMC4019884](https://pmc.ncbi.nlm.nih.gov/articles/PMC4019884) |
| コウモリの翼は、肩と手首の間、指の間、第 5 指と体の間に膜が張る。薄い膜は逆光で血管が見える | 翼の骨格（ひじ・手首・指）と膜の張り方、透過光で見える枝分かれした脈 | [Animal Diversity Web: Bat Wings](https://animaldiversity.org/collections/mammal_anatomy/bat_wings/)、[Wikipedia: Patagium](https://en.wikipedia.org/wiki/Patagium) |
| ヒョウモントカゲモドキは動くまぶたを持ち、皮膚に粒状のうろこがある | まぶたのある目、細かい粒状の肌（とがったうろこにしない） | [Wikipedia: Leopard gecko](https://www.wikipedia.com/wiki/Leopard_gecko)、[Exo Terra](https://exo-terra.com/explore/care-guides/eublepharis-macularius/) |

## 4. 宝石キャンディ（琥珀糖）

| 分かったこと | 使った場所 | 出典 |
|---|---|---|
| 琥珀糖は寒天と砂糖を煮詰めて乾かした菓子。表面だけ砂糖が再結晶してしゃりっとし、中は透明で柔らかい | 手のひらの粒：澄んだ中身＋白く曇った砂糖の殻（`candy.cpp` の `kohaku`） | [macaroni](https://macaro-ni.jp/154778)、[農畜産業振興機構](https://alic.go.jp/koho/kikaku03_001683.html) |
| 淡い色ほど透明感が残る。包丁や手で不揃いに切る・割る | 淡い 2 色のぼかし、面の数と大きさが不揃いの多面体 | [るるぶKids](https://kids.rurubu.jp/article/199183)、[ウォーカープラス](https://www.walkerplus.com/article/1044242/) |

指でつまんでいる 1 粒だけは、遠目にも読めるよう、飴細工風の透明なブリリアント形にした（内部に小さな気泡入り）。

## 5. 顔・まつ毛・髪

| 分かったこと | 使った場所 | 出典 |
|---|---|---|
| まぶたの開きは縦 10 mm × 横 30 mm 前後。ある研究の女性平均は 11.58 × 29.90 mm、瞳孔間距離 62.59 mm | 目を実寸からやや大きい程度に留めた。人形のような巨大な目にしない | [Int. Ophthalmology 2023](https://link.springer.com/article/10.1007/s10792-023-02669-3)、[Wikipedia: Palpebral fissure](https://www.wikipedia.org/wiki/Palpebral_fissure) |
| 上まつ毛は 90〜160 本で長さ 7〜8 mm（12 mm 以下）、下は 75〜80 本 | 上は目尻側を長く最大約 10.8 mm、下は短く細く。本数は化粧をした密度として実数より多い | [Wikipedia: Eyelash](https://www.wikipedia.com/wiki/Eyelash)、[NCBI NBK537278](https://www.ncbi.nlm.nih.gov/books/NBK537278/) |
| 二重の線の高さは、白人女性の例で約 7.3 mm | まぶたの折れ線を実際の凹凸として彫った（`lidRelief`） | [PMC5665901](https://pmc.ncbi.nlm.nih.gov/articles/PMC5665901/table/Tab2) |
| 顔の「三分割・五分割」などの規範は、実際の顔では厳密には成り立たないことが多い | 比率は目安に留め、左右の笑みの強さもわずかに変えた | [Head & Face Medicine 2015](https://head-face-med.biomedcentral.com/articles/10.1186/s13005-015-0064-y) |
| 毛髪の反射は、表面反射（R）・透過（TT）・内部で一度反射した光（TRT）の 3 成分に分かれる | 髪・眉・まつ毛の散乱モデル（`bsdf.h`） | [Marschner et al. 2003](http://www.graphics.cornell.edu/pubs/2003/MJC+03.pdf) |
| 明るい金髪の色は、毛と毛の間の多重散乱で決まる | 1 本ずつの毛を実際の曲線として置き、多重散乱を追跡 | [Yan et al.](https://sites.cs.ucsb.edu/~lingqi/publications/paper_fur.pdf) |

## 6. 方法の土台

| 使ったもの | 出典 |
|---|---|
| 手法比較テストの C++ 版（同じリポジトリの `opus56-methodtest/cpp/`）のパストレーサー、人体のリグ、布の計算、髪の生成 | リポジトリ内 |
| 人体の基礎形状・モーフ・骨格・マスク | MakeHuman CC0 データ（`data/makehuman_cc0/`） |
| 光線と形状の交差判定 | Intel Embree 4 |
| 仕上げのノイズ除去 | Intel Open Image Denoise 2.5.1 |
