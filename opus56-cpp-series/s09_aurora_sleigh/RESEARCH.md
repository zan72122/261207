# RESEARCH — 調べたことと、絵への反映

写真はすべて**目で見比べるためだけ**に使い、画像・テクスチャとして取り込んでいません（リポジトリにも入れていません）。
数値は出典の要約から取り、`→` の右に「どのファイルの何に使ったか」を書いています。

## 1. オーロラ（高度・色・形）

| 事実 | 出典 | 反映 |
|---|---|---|
| 緑の発光のピークは平均 114.8 km、青は 116.6 km | Ann. Geophys. 41, 1 (2023) <https://angeo.copernicus.org/articles/41/1/2023/> / <https://eprints.soton.ac.uk/472847> | `sky.cpp` `profile()`：緑の山を 109 km から立ち上げ、上へ長く尾を引かせる |
| 赤（酸素）は緑より上に出る | NASA Earth Observatory <https://science.nasa.gov/earth/earth-observatory/auroras-dancing-in-the-night/> | 170〜235 km にバラ色、その下に青紫 |
| 桃・マゼンタの下縁は窒素の光。およそ 80〜100 km で、降り込む電子の勢いが強い時だけ出る。95 km より下では緑は出ない | U.S. National Park Service <https://www.nps.gov/articles/-articles-aps-v8-i1-c9.htm>、<https://en.wikipedia.org/wiki/Aurora> | `fringeProfile()`：98 km を中心に、**電子流束が濃い場所だけ**桃色を足す。初稿は全長に桃色を付けて「輪郭線」に見えたので直した |
| 弧の厚みは細いもので 100 m 程度。折れ、渦、光条が重なる | Univ. of Alaska Geophysical Institute <https://www.gi.alaska.edu/alaska-science-forum/auroral-arcs-and-bands> | 帯の曲線に波長の違う 3 種の襞（ひだ）と 3 段の光条ノイズ |
| 足跡（2D の電子流束）×高度の発光分布という体積の組み立て | O. S. Lawlor, J. Genetti, *Interactive Volume Rendering Aurora on the GPU*, WSCG 2011 <https://otik.zcu.cz/bitstream/11025/1242/1/Lawlor.pdf> | 考え方だけを借り、曲線・色・積分器は自作。92〜385 km を視線ごとに積分 |

写真で確かめたこと（James Southorn, CC BY 2.0, Flickr 9884841644）：下端は比較的はっきり、上端は空へ溶ける。光条は遠近で一点へ向かって傾く。

## 2. 凍った湖（黒い氷・割れ目・泡・霜の花）

- 湖の氷は下へ向かってゆっくり育つと気泡が抜けて透明になる（congelation ice）。白い氷は気泡のせい。  
  <https://en.wikipedia.org/wiki/Congelation_ice>、<https://www.worldatlas.com/> の clear lake ice の解説  
  → `lake.cpp`：屈折率 1.31 の透明な板。反射と屈折の光路を最初の交点で両方追い、鏡像と深みを同時に出す
- 湖底から上がるメタンの泡が段になって凍り込む。USGS <https://www.usgs.gov/media/images/methane-bubbles-trapped-thermokarst-lake-ice>、NPR (R. Krulwich)  
  → 氷の中に積み重なる平たい円盤
- 霜の花は 3〜4 cm の群れで育つ樹枝状の結晶。静かで厳しい寒さの、薄い新しい氷に出る。  
  <https://en.wikipedia.org/wiki/Frost_flower_(sea_ice)>、Style & Worster 2009（氷面からの昇華による説明）  
  → 60° の側枝をもつ羽根結晶 6 種を群れで配置。霜の写真（Tim, CC BY 2.0, Flickr 4244584423）と見比べた

## 3. ホッキョクギツネ

- 頭胴長 46〜68 cm（雌の平均 52 cm）、尾は最大 35 cm。冬毛は夏の約 2 倍の長さで、密な下毛が約 70 %。鼻面・脚・耳は短く、耳は小さく丸く厚い。足裏にも毛がある。  
  <https://en.wikipedia.org/wiki/Arctic_fox>、<https://www.ifaw.org/>、<https://www.nationalgeographic.com/>、<https://wildlifepark.novascotia.ca/>  
  → `fox.cpp`：骨格の比率、部位ごとの毛の長さ（鼻面は数 mm、襟と尾は長い）。そりを引けるよう体だけ約 2 倍の「物語の大きさ」にした（事実からの意図的な逸脱）
- 写真での観察（いずれも CC BY 2.0, Flickr）：koorosh B 5552418099 / Will Brown 5334161463 / Evan Hargus 8190020436 / Emma 6357363875 / 一元 马 5640084764 / fu xinchang 2244429174  
  丸い背の線、頬の毛で横に広い顔、黒く縁取られたアーモンド形の目、離れて付く丸い耳と内側の長い毛、逆光で光る毛先

## 4. そり

- オルバニー・カッター（James Goold、1830 年代）：ふくらんだ胴、曲げ木の前板、胴と滑り木が一体に見える曲線、金彩とピンストライプ。  
  The Henry Ford <https://www.thehenryford.org/> artifact/100683、Carriage Association of America <https://www.carriageassociationofamerica.com/the-albany-cutter-and-the-portland-cutter>、Ingenium <https://collection.ingenium.ca/>、Fountainhead Museum <https://www.fountainheadmuseum.com/>  
  → `sleigh.h` の船体の式、`sleigh.cpp` の渦巻く滑り木・唐草・ロープ状の縁飾り

## 5. 顔（目・まぶた・まつ毛）

| 事実 | 出典 | 反映 |
|---|---|---|
| 瞼裂の高さ 約 8.7±1.3 mm、幅 約 25.6±2.0 mm | PMC10371930 | 目を大きくしすぎない。目の高さ／幅の比を実測の範囲に |
| 上まぶたの溝（二重の線）はまつ毛の線から数 mm 上 | PMC5586704 | `lidRelief()`：まつ毛の線に沿う溝と、その上下の柔らかいふくらみ |
| まつ毛は上 90〜160 本・下 75〜80 本、長さは上 8〜12 mm／下 6〜9 mm | NCBI Bookshelf NBK537278、<https://en.wikipedia.org/wiki/Eyelash> | `buildLashes()`：上は約 46 束×3〜5 本、束ごとに毛先が寄る |
| まつ毛の立ち上がりとカールの角度の研究 | Na et al. 2006（PubMed 17107385） | 根元は前・やや下へ出て、途中から反り上がる曲線 |

## 6. 光と霧

- 光柱・ダイヤモンドダスト：六角の板状の氷晶が水平に漂い、街灯でも起きる <https://en.wikipedia.org/wiki/Light_pillar> → 灯りの周りだけ霧を濃くし、透かし彫りの穴の形に光の筋を出す
- 点光源の周りの霧を少ない標本で描く「等角サンプリング」：C. Kulla, M. Fajardo, *Importance Sampling Techniques for Path Tracing in Participating Media*, EGSR 2012 <https://diglib.eg.org/handle/10.1111/v31i4pp1519-1528> → `render.cpp` `inscatter()`
- 毛の反射：M. J.-Y. Chiang et al., *A Practical and Controllable Hair and Fur Model for Production Path Tracing*, Eurographics 2016 → `bsdf.h`

## 7. 使った外部データと部品

- MakeHuman の基礎メッシュ・骨組み・形状変化（CC0）。`data/makehuman_cc0/LICENSE.md` 参照。座り姿勢・表情・肌・目・まつ毛・眉・髪はこちらで作成
- Intel Embree 4（光線と形の交差）、Intel Open Image Denoise 2（ノイズ除去）、oneTBB、zlib
