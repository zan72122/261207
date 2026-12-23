# RESEARCH — 実物資料と、それをどこに使ったか

## 調べ方についての正直な注記

初めの版は、ネットワークの制限のため **Web 検索が返した要約文** だけを頼りに作った。その後に接続が許可されたので、次の 2 つを行った。

1. **本文との照合**：Wikipedia の 7 記事（Cave of the Crystals、Quartz、Amethyst、Eyelash、Palpebral fissure、Leopard gecko、Patagium）を直接開き、数値と記述を確かめた。表の中で「✔ 本文で確認」と書いた行がこれに当たる。洞窟の大きさは要約の値が違っていたので直した。
2. **実物写真との見比べ**：7 節の写真を完成画と並べ、違うところを直した。

「✔」の無い行は、今も検索の要約だけが根拠で、ページ本文を自分の目で確かめていない。

写真は見比べるためだけに使い、画像・写真・テクスチャは作品に一切取り込んでいない。人体のモーフ基礎データだけは MakeHuman の CC0 データ（`data/makehuman_cc0/LICENSE.md`）を使っている。

## 1. 水晶の洞窟

| 分かったこと | 使った場所 | 出典 |
|---|---|---|
| ナイカ鉱山「結晶の洞窟」は馬蹄形の空洞で、長さ約 109 m。床の結晶の塊から、セレナイト（石膏）の巨大な柱が突き出す。最大の柱は 11.4 m（✔ 本文で確認） | 奥を斜めに横切る青白い柱（`cave.cpp` の `bs`、`seleniteMesh`）。まっすぐ並べず、床と壁と天井から斜めに交差させた | [Wikipedia: Cave of the Crystals](https://en.wikipedia.org/wiki/Cave_of_the_Crystals) |
| 水晶は六角柱と、六角錐に見える菱面体の先端を持つ（✔ 本文で確認）。先端の 6 面は大きさが揃わず、1 面が大きくなりやすい | `quartzMesh`：六角柱の面ごとに距離をばらつかせ、先端面も不揃いにした | [galleries.com: Quartz](https://galleries.com/minerals/silicate/quartz/quartz.htm) |
| 柱面には、結晶の軸に直角な横筋（条線）が出る | `materials.cpp` の `crystal`：柱面だけに横筋の微細な凹凸。写真では目立たなかったので、ごく弱くした | 同上 |
| 晶洞の水晶は片端で岩に付き、先端は片側だけにできる（✔ 本文で確認）。根元が白く濁り、先が澄むことが多い（写真で確認） | 根元だけを濁らせ、先端は澄ませた | [Wikipedia: Quartz](https://en.wikipedia.org/wiki/Quartz) |
| 紫水晶の色は先端側で最も濃い（✔ 本文で確認）。先端の面に平行な帯や、内部の「ファントム」としても偏る | `crystalMedium` の `zone` と成長帯 | [Wikipedia: Amethyst](https://en.wikipedia.org/wiki/Amethyst)、[Mineralogy (NOVA)](https://blogs.nvcc.edu/mineralogy/?p=137)、[FossilEra: Amethyst](https://www.fossilera.com/pages/amethyst-purple-quartz-that-became-a-legend) |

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
| コウモリの翼は、首と第 1 指の間、指の間、最後の指と後ろ足の間に膜が張る（✔ 本文で確認） | 翼の骨格（ひじ・手首・指）と膜の張り方、枝分かれした脈、細い繊維、淡い縁 | [Animal Diversity Web: Bat Wings](https://animaldiversity.org/collections/mammal_anatomy/bat_wings/)、[Wikipedia: Patagium](https://en.wikipedia.org/wiki/Patagium) |
| ヒョウモントカゲモドキは動くまぶたを持つ（✔ 本文で確認）。皮膚は細かい粒状で、まぶたの縁は淡いクリーム色に盛り上がる（写真で確認） | 淡い縁のあるまぶた、細かい粒状の肌（とがったうろこにしない） | [Wikipedia: Leopard gecko](https://en.wikipedia.org/wiki/Leopard_gecko)、[Exo Terra](https://exo-terra.com/explore/care-guides/eublepharis-macularius/) |

## 4. 宝石キャンディ（琥珀糖）

| 分かったこと | 使った場所 | 出典 |
|---|---|---|
| 琥珀糖は寒天と砂糖を煮詰めて乾かした菓子。表面だけ砂糖が再結晶してしゃりっとし、中は透明で柔らかい | 手のひらの粒：澄んだ中身＋白く曇った砂糖の殻（`candy.cpp` の `kohaku`） | [macaroni](https://macaro-ni.jp/154778)、[農畜産業振興機構](https://alic.go.jp/koho/kikaku03_001683.html) |
| 淡い色ほど透明感が残る。包丁や手で不揃いに切る・割る | 淡い 2 色のぼかし、面の数と大きさが不揃いの多面体 | [るるぶKids](https://kids.rurubu.jp/article/199183)、[ウォーカープラス](https://www.walkerplus.com/article/1044242/) |

指でつまんでいる 1 粒だけは、遠目にも読めるよう、飴細工風の透明なブリリアント形にした（内部に小さな気泡入り）。

## 5. 顔・まつ毛・髪

| 分かったこと | 使った場所 | 出典 |
|---|---|---|
| まぶたの開きは縦 10 mm × 横 30 mm 前後（✔ 本文で確認）。ある研究の女性平均は 11.58 × 29.90 mm、瞳孔間距離 62.59 mm | 目を実寸からやや大きい程度に留めた。人形のような巨大な目にしない | [Int. Ophthalmology 2023](https://link.springer.com/article/10.1007/s10792-023-02669-3)、[Wikipedia: Palpebral fissure](https://en.wikipedia.org/wiki/Palpebral_fissure) |
| 上まつ毛は 90〜160 本、長さはふつう 7〜8 mm で 10 mm を超えることは少ない。下は 75〜80 本（✔ 本文で確認） | 上は目尻側を長く、一番長い毛で約 13 mm。マスカラをした姿として、長さも本数も実物より多い。数本ずつ毛先を寄せ、長さをふぞろいにした | [Wikipedia: Eyelash](https://en.wikipedia.org/wiki/Eyelash)、[NCBI NBK537278](https://www.ncbi.nlm.nih.gov/books/NBK537278/) |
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

## 7. 見比べた実物写真

作品には取り込んでいない。並べて見て、違いを直すためだけに使った。

| 写真 | 見て分かったこと | 直したところ |
|---|---|---|
| [水晶の群晶](https://commons.wikimedia.org/wiki/File:Quartz_Br%C3%A9sil.jpg)（Didier Descouens、CC BY-SA 4.0） | 先端は澄んで明暗が鋭い。白い濁りは根元だけ。中に銀色に光る割れ目がある。株元は小さな結晶で埋まる | 全体の濁りをやめて根元だけに。薄い空気の層を結晶の中に入れ、全反射で銀色に光らせた。気泡の並ぶ面と、株元の小さな結晶も追加 |
| [ナイカの結晶の洞窟](https://commons.wikimedia.org/wiki/File:Cristales_cueva_de_Naica.JPG)（Alexander Van Driessche、CC BY 3.0） | 柱は数本の結晶が平行に束になり、先端は段違い。表面に縦の段と雲のような曇り。根元に板状の結晶が群がる | 1 本の角柱だった柱を束に作り直し、段と曇りを加え、根元に短い板状の結晶を置いた |
| [ヒョウモントカゲモドキ](https://commons.wikimedia.org/wiki/File:Leopard_gecko_wink.jpg)（ProtoBit、CC0） | まぶたの縁が紐のように盛り上がり、皮膚より淡いクリーム色 | ドラゴンのまぶたに同じ縁を彫った。上は太め、下は細め |
| [コウモリの翼](https://commons.wikimedia.org/wiki/File:Lasiurus_blossevillii_wing.jpg)（USFWS、パブリックドメイン） | 膜に細い繊維が平行に走り、縁は淡い紐状。骨のきわは厚い | 等高線のようだった脈を枝分かれに作り替え、繊維・縁・骨ぎわの厚みを加えた |
| [人のまつ毛](https://commons.wikimedia.org/wiki/File:Human_eyelashes.jpg)（Rapidreflex、CC BY-SA 4.0） | 数本ずつ毛先が寄り、長さはふぞろい。反りは緩やか。下まぶたの縁が涙で光る。肌は細かく光を散らす | ブラシのようにそろっていたまつ毛を植え直し、涙の細い線を加え、肌のつやを強めた |
