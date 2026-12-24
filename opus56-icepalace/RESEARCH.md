# RESEARCH — シーンA「朝の広間」の資料と設計判断

- 調べ方：Web検索（英語）で資料を探し、要点を検索結果の抜粋で確認した。**論文や記事の全文は精読していない**ため、下の「要点」は抜粋で読めた範囲に限る
- 各項目の「使い方」＝設計（色・形・配置・材質）への反映。「誇張・想像」＝資料から外した、または資料が無いまま作った点

## 1. 物差しの原画（reference/）
| 原画 | 読み取ったこと | 使い方 |
|---|---|---|
| benchmark_hall.jpg | 雪と氷のブロック壁、尖り気味の太いアーチ、透明氷の柱、右から差す自然光、雪床の細かい凹凸 | 正面大アーチ＋両脇の柱、右手前からの朝日、氷ブロックの目地、雪床の粒立ち |
| benchmark_unicorn.jpg | 伏せ姿勢のユニコーン氷彫刻、濡れたような強い映り込み、縁に集まる青緑、たてがみの束、台座と一体 | 彫刻の姿勢・たてがみの束取り・台座、縁ほど濃い青緑 |

## 2. 氷
- 要点：純粋な氷の吸収は390〜400nm付近が最小で、赤ほど強く吸収される。氷の青は散乱ではなく吸収で生まれ、厚いほど青くなる。屈折率は約1.31
  - [Warren et al. 2006 可視・近紫外の氷の吸収](https://atmos.uw.edu/~sgwgroup/DC/pubs/absorptionPaper/WarrenEtAl2006.pdf) ／ [Warren 2018 雪と氷の光学特性](https://www.math.utah.edu/~golden/resources/anthony_jajeh/Warren_Optical_Props_ice_and_snow_Phil_trans_2018.pdf) ／ [アラスカ大学 Blue snow and ice](https://www.gi.alaska.edu/alaska-science-forum/blue-snow-and-ice)
- 使い方：氷のシェーダは厚みに比例した波長別の吸収（赤＞緑＞青）＋屈折率1.31の表面反射と二面屈折。色を塗らず、厚みが青緑を作る
- 要点：アイスホテルは、川から切り出した透明な氷塊と、雪と氷の混合物“snice”で毎年建て直す
  - [ICEHOTEL 公式](https://www.icehotel.com/about-icehotel) ／ [Smithsonian Magazine](https://www.smithsonianmag.com/travel/making-remaking-ice-hotel-180954387/)
- 使い方：壁とアーチ＝白く不透明な snice、柱・彫刻＝透明氷、という材質の描き分け
- **誇張**：実物の吸収は数十cmでは目に見えないほど弱い。原画の青緑に合わせて吸収係数を大幅に強めている（係数は目視で合わせた）

## 3. 彫刻
- ユニコーン（馬体）：[馬の体形の計測研究](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10367726/) ／ [馬の比率の描き方](https://artnerds.substack.com/p/drawing-horses-general-proportions) ／ [ミネソタ大学 馬の体形](https://extension.umn.edu/horse-care-and-management/conformation-horse)。頭の長さを単位にした首・胴・脚の比を使用。**伏せ姿勢の計測資料は見つからず、原画の写真から起こした**
- 白鳥：コブハクチョウの全長は約125〜170cm、翼を半ば上げ首を反らす姿勢は busking という威嚇・帆走の姿勢（[Wikipedia Mute swan](https://en.wikipedia.org/wiki/Mute_swan) ／ [All About Birds](https://www.allaboutbirds.org/guide/Mute_Swan/id)）。翼を上げた輪郭に使用。**首と胴の比の資料は見つからず想像**。氷彫刻として実物より小さく、翼は開き気味に誇張
- 睡蓮：がく片はふつう4、花弁は7〜40枚で内側ほど小さく雄しべへ移行、花径2〜30cm（[SEINet Nymphaeaceae](https://biokic3.rc.asu.edu/seinet/ecoflora/portal/taxa/index.php?tid=4462) ／ [NC State Extension](https://plants.ces.ncsu.edu/plants/nymphaea)）。内側ほど小さく立つ花弁の輪に使用。**寸法は約1mの彫刻へ拡大した想像**
- 溶け方（角が先に丸まる→細部が消える→中心へ痩せる→沈む）は**一般的な観察からの想像**で、計測資料には当たっていない。速さは「60秒以内に1体」という遊びの条件で決めた

## 4. 早春の花（小さな本物の花）
- [早春の球根](https://www.promessedefleurs.ie/gardening-tips/ficheconseil/early-flowering-bulbs-they-herald-spring/) ／ [スノードロップ](https://www.gardenia.net/plant-variety/Galanthus-Snowdrops) ／ [ミズーリ植物園 春の球根](https://www.missouribotanicalgarden.org/gardens-gardening/your-garden/help-for-the-home-gardener/advice-tips-resources/visual-guides/spring-bulbs)
- 要点：スノードロップ10〜25cm（うつむく白い花）、クロッカス8〜15cm、シラー約15cm（青い星形）、セツブンソウの仲間7.5〜20cm（黄、緑の襟）。雪解けとともに咲く
- 使い方：スノードロップ、クロッカス（紫・黄・白）、シラー、黄花セツブンソウ、アネモネの7種＋草・クローバーを立体で造形。花の寸法は上の範囲の下〜中ほど、色はOKLCH
- 後から足した花木（2回目の検索）
  - 桜の若木：ソメイヨシノは花径3〜3.5cm・5弁・葉より先に4輪前後の房で咲く、樹皮はなめらかな赤みの灰色で大きな横長の皮目（[Wikipedia](https://en.wikipedia.org/wiki/Prunus_%C3%97_yedoensis) ／ [Virginia Tech 樹木カード](https://dendro.cnre.vt.edu/DENDROLOGY/carddetail.cfm?ID=312) ／ [NC State Extension](https://plants.ces.ncsu.edu/plants/prunus-x-yedoensis/common-name/yoshino-cherry/)）。5弁・房咲き・葉より先・横縞の樹皮に使用。花径はNC State が「1インチ未満」としており資料同士で食い違う。**花弁の先の切れ込みは一般知識で、今回の検索では出典が見つからなかった**
  - 水仙：筒・6枚の花被片・中央の副花冠（ラッパ）という作り（[Wikipedia Narcissus](https://en.wikipedia.org/wiki/Narcissus_(plant))）。**草丈、およびチューリップの寸法と形は出典なし（一般知識と目視）**
- **想像**：アネモネの寸法、数秒で咲く速さ、草とクローバーの混ざり方

## 5. プリンセス
- 素体：[MakeHuman](https://github.com/makehumancommunity/makehuman)（素体・ターゲット・リグは CC0。同梱 `vendor/makehuman/LICENSE.CC0.md`）。顔は自作の彫刻（眼窩・まぶた・鼻・唇）を重ねた
- 表情の差分（`vendor/makehuman/faceunits/`）：[Anny](https://pypi.org/project/anny/)（NAVER、Apache-2.0）の配布物に同梱されていたもの。**元のライセンスがCC0かは確認できなかった**ため、Apache-2.0 として帰属を明記する
- 肌：[Pre-integrated skin shading](https://simonstechblog.blogspot.com/2015/02/pre-integrated-skin-shading.html) ／ [GPU Gems 3 第14章](https://developer.nvidia.com/gpugems/GPUGems3/gpugems3_ch14.html) ／ [Separable SSS](https://graphics.unizar.es/papers/Separable-Subsurface-Scattering.pdf)。赤が最も遠くまで回り込む→明暗の境目を赤く、曲率が高い鼻・耳ほど強く
- 髪：[Scheuermann 2004](https://history.siggraph.org/wp-content/uploads/2022/12/2004-Talks-Scheuermann_Practical-Real-Time-Hair-Rendering-and-Shading.pdf) ／ [Marschner et al. 2003](https://w1.graphics.cornell.edu/pubs/2003/MJC+03.pdf)。毛先側と根元側へずれた2本のハイライト（色のない1本目、髪色の2本目）
- 瞬き：成人で毎分約10〜17回、1回100〜400ms（[Cleveland Clinic](https://my.clevelandclinic.org/health/body/blinking) ／ [Kwon et al. 2013](https://discovery-pp.ucl.ac.uk/1396599/1/J._R._Soc._Interface-2013-Kwon-.pdf) ／ [Wikipedia Blinking](https://en.wikipedia.org/wiki/Blinking)）。1回0.20秒、数秒おき・不規則に使用
- 布：[XPBD（Macklin, Müller, Chentanez 2016）](https://matthias-research.github.io/pages/publications/XPBD.pdf)。スカートの縦・横・斜め・曲げの拘束に使用
- ドレス：骨入りの身頃とV字に下がる胴の線、別布の上スカート、詰め物でふくらませたパフスリーブ（[V&A 1885年頃の舞踏会服](https://collections.vam.ac.uk/item/O117727/ball-gown-unknown) ／ [FIT 1860年の夜会服](https://fashionhistory.fitnyc.edu/1860-cream-silk-evening-dress/) ／ [ASU Shaping the Romantic Era](https://asufidmmuseum.asu.edu/learn/articles/shaping-romantic-era)）。**花びら形の重ねスカート、金の蔓刺繍、ティアラは想像**（特定の時代・既存キャラクターの複製ではない）
- 歩き方・手の振り方・視線は**資料なしの手付け**

## 6. 蝶
- 蝶の羽ばたきは低周波・大振幅で、毎秒約10回程度。羽を打ち合わせる clap が推進に効く（[Clap mechanism, PMC7879755](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7879755/)）。大きく打っては滑空する動きに使用。**羽の模様と、ゆっくりめの羽ばたきは想像**
- 翅脈：前翅・後翅それぞれに中室があり、そこから脈が枝分かれする（[DELTA Pieris](https://www.delta-intkey.com/britin/pap/www/pieris.htm) ／ [Butterfly Circle 翅脈の解説](https://butterflycircle.blogspot.com/2018_11_03_archive.html)）。中室から外縁へ広がる脈の描き方に使用。輪郭の点列と色は**特定の種の実測ではなく、シロチョウ・シジミチョウ風の想像**

## 7. 色・描画
- OKLab/OKLCH：[Björn Ottosson 2020](https://bottosson.github.io/posts/oklab/)。全色を `src/color.js` の `oklch()` で定義し、純白・純黒・彩度0は例外で弾く
- WebGL on iOS：iOS 16.4以前は `OES_texture_float_linear` を誤って「対応」と報告するという報告がある（検索で同時に出た WebKit Bugzilla の [254094](https://bugs.webkit.org/show_bug.cgi?id=254094)・[253172](https://bugs.webkit.org/show_bug.cgi?id=253172)・[247240](https://bugs.webkit.org/show_bug.cgi?id=247240) のいずれか。番号は特定できていない）。安全側に倒し、32bit浮動小数テクスチャは最近傍のみで使い、線形補間は半精度だけにした
- iPad Pro 2020（A12Z）の塗りつぶし性能の公開資料は見つからなかった。**実機のfpsは未計測**

## 7b. 形を作る方法（ビルド時の道具）
| 方法 | 出典 | 使った所 |
|---|---|---|
| 双対輪郭法 | [Ju, Losasso, Schaefer, Warren 2002](https://www.cs.wustl.edu/~taoju/research/dualContour.pdf) | 広間の柱・目地の角を、粗い格子でも立てる（`native/common.h`） |
| 二次誤差による間引き | [Garland & Heckbert 1997](https://www.cs.cmu.edu/~garland/quadrics/) | 平らな所だけ三角形を減らす（`native/common.h`） |
| 体積を保つならし（λ｜μ） | [Taubin 1995](https://history.siggraph.org/?p=118754) | 彫刻の彫り跡、顔の涙袋とほうれい線（`native/sculpt.cpp`、`tools/face_design.py`） |
| 空間充填法 | [Runions, Lane, Prusinkiewicz 2007](https://algorithmicbotany.org/papers/colonization.egwnp2007.html) | 桜の若木の枝ぶり（`src/tree.js`） |

いずれも要旨と手法の骨子を参照して自作した。論文の式をそのまま再現したという保証はない。水面の平面反射、ガイドの毛から束を補間する髪は、広く知られた手法を資料に当たらず実装した

## 7c. 作り直しの周回で追加した資料（3・4回目の検索。検索結果の抜粋で確認した範囲）
| 要点 | 出典 | 使った所 |
|---|---|---|
| 画素座標から作る安い縞状ノイズを、渦巻き状の標本点と組み合わせて影の半影をなめらかにする（交互勾配ノイズ） | [Jimenez 2014](https://www.iryoku.com/next-generation-post-processing-in-call-of-duty-advanced-warfare/) ／ [demofox の解説](https://blog.demofox.org/2022/01/01/interleaved-gradient-noise-a-different-kind-of-low-discrepancy-sequence/) | 影のにじみ（`src/common.js`）。**隣り合う2×2画素で分担して読み、値を平均する部分は自作** |
| 流れの向きの地図で波の模様を流し、半周期ずらした2層を混ぜて巻き戻りを隠す | [Vlachos 2010 Water Flow in Portal 2](https://www.advances.realtimerendering.com/s2010/Vlachos-Waterflow(SIGGRAPH%202010%20Advanced%20RealTime%20Rendering%20Course).pdf) | 小川の水面。向きの地図は手描きではなく、WASMの水の計算が出す速度を使う |
| 氷の芯の白濁は、外から凍るとき空気と不純物が中心へ追いやられて残った気泡。一方向に凍らせると透明になる | [Purdue 大学](https://engineering.purdue.edu/MSE/aboutus/gotmaterials/Other/yoder.html) ／ [Hackaday 透明氷](https://hackaday.com/2023/05/24/the-art-and-science-of-making-beautiful-transparent-ice) | 氷の柱：透明な外側と、芯の細い気泡。**縦に伸びた糸のような気泡の並びは出典が見つからず想像** |
| 誘電体の反射率と全反射。臨界角は sinθ=n₂/n₁。氷(1.31)→空気では約49.8度（計算値） | [HyperPhysics フレネルの式](https://hyperphysics.gsu.edu/hbase/phyopt/freseq.html) ／ [テキサス大学 全反射](https://farside.ph.utexas.edu/teaching/315/Waveshtml/node60.html) | 氷の裏面で「抜ける光」と「跳ね返る光」を角度でなめらかに混ぜる |
| 本物の笑顔（デュシェンヌ）は、口角を上げる筋肉に、頬を持ち上げて目を細める筋肉が加わる | [Etcoff ほか 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC7835207) ／ [Healthline](https://healthline.com/health/duchenne-smile) | 笑うとき、頬と下まぶたを一緒に上げる |
| 睡蓮の葉は丸く、中心まで届くV字の切れ込みがあり、中心から6〜27本の薄い脈が放射状に走る。裏は紫がかる | [Go Botany](https://gobotany.nativeplanttrust.org/species/nymphaea/odorata/) ／ [ミズーリ州自然保護局](https://mdc.mo.gov/discover-nature/field-guide/water-lilies) | 池の葉の形・切れ込み・脈・縁の色 |
| 傾いた面のしずくは、前側の接触角が大きく後ろ側が小さい。この差がある間はとどまり、超えると動きだす | [Frenkel の論文の英訳](https://arxiv.org/pdf/physics/0503051) | 彫刻を伝うしずくの、丸い頭と細い尾。**寸法と速さは想像** |
| 指の骨は、末節を x とすると中節が 1.3x、基節が 2.6x ほどになるという報告（人差し指・中指・薬指） | 検索結果の要約にあった「Littler の比」。**どの論文の数値かは特定できていない**（候補：[HAND 誌の論文](https://link.springer.com/doi/10.1007/s11552-014-9679-x)） | 手の作り直し。**作品の中節は基節の約0.64倍で、この報告（0.5倍）より長い**。皮膚の上から見た節の長さに寄せた手付けの値で、実測の再現ではない |
| 爪の根元の白い半月（爪半月）は爪母の見えている部分。桃色の爪床と白い先端の間に、約1〜1.5mmの色の濃い帯がある | [PubMed The lunula](https://pubmed.ncbi.nlm.nih.gov/8647987/) ／ [Cleveland Clinic](https://my.clevelandclinic.org/health/body/nail-anatomy) | 爪の描き分け（甘皮・半月・桃色・先の白） |
| 睡蓮の花びらは8枚以上がらせん状に付き、広い披針形から倒卵形。星形の品種では24〜32枚 | [SEINet Nymphaeaceae](https://biokic3.rc.asu.edu/seinet/ecoflora/portal/taxa/index.php?tid=4462) ／ [NParks](https://www.nparks.gov.sg/florafaunaweb/flora/8/7/8735) | 氷の睡蓮の花びら（中ほどがふくらみ、先が細くなる形）。**先のとがり具合は出典が見つからず想像** |
| 氷のホテルでは、川から切り出した気泡もひびも少ない澄んだ氷の塊を積み、雪と氷を混ぜた「スナイス」を目地に使う | [ICEHOTEL](https://www.icehotel.com/the-story) ／ [Wikipedia](https://en.wikipedia.org/wiki/Icehotel_(Jukkasj%C3%A4rvi)) ／ [HowStuffWorks](https://howstuffworks.com/ice-hotel.htm) | 窓の氷れんがと白い目地。**れんがの寸法のばらつき・段の波打ち・縦の引っかきは、原画の写真を見て起こした**（文献の裏づけなし） |
| 水を含んだ雪は、丸い粒が氷の橋でつながった塊（clustered rounded grains）になり、とけて凍ることをくり返すと多結晶の粒や硬い殻になる | [積雪の国際分類 2009（UNESCO）](https://unesdoc.unesco.org/ark:/48223/pf0000186462) ／ [Colbeck の分類](https://www.inscc.utah.edu/~campbell/snowdynamics/reading/Colbeck.pdf) （検索結果の抜粋で確認） | 雪の溶け縁を、つるりとした膜から「粒の集まりと、粒で欠ける縁」へ作り直した。**粒の大きさ（約4〜10mm）は出典で確認できず、見た目で決めた** |
| 金糸の刺繍は、金属の糸や撚り紐を布の上に置いて細い糸で留め（コーチング）、葉などは下に詰め物をして盛り上げる | [王立刺繍学校の見本布 1912年](https://collections.royal-needlework.org.uk/object-rsn-302) ／ [EGA](https://egausa.org/embroidery-techniques-from-around-the-world-goldwork/) （検索結果の抜粋で確認） | 裾の蔓と葉、花びら飾りの縁の撚り紐を、高さと糸目のある形に。**ドレスの裾に使った実例は見つからず、柄と配置は想像** |

自作（出典なし）：彫刻の溶け姿（溶ける順を決める骨組みの木と、部品の切り口のふた）、薄れる台のレンズ形、雪の溶け縁と岸の小石、苔のこぶ、水際の濡れ色、石をよける浅い水、桜の樹皮の凹凸。馬の**伏せ姿勢の脚のたたみ方は、2回検索しても直接の資料が見つからず**、原画の写真と一般的な骨格から起こした

## 8. 資料なし（想像で作ったもの）
広間全体の間取り、ダイヤモンドダストの量、花の咲く間隔、プリンセスの経路、髪飾り、氷柱の並び

**氷の像が光と蝶に変わる変身**：像は姿を保ったまま、雪 → 澄んだ氷 → 桃・藤・空色の真珠光 → 霧のように薄れて、光の粒と蝶になる。実物の氷はこのようには消えない。初めは「痩せて沈む」「眠る姿で伏せる」など実物寄りの溶け方を4通り作ったが、横たわって崩れる動物に見え、5歳児に見せる絵として不向きと判断して捨てた。氷の縁に虹色がのる現象（薄い膜の干渉）だけを色の手がかりにし、流れと時間配分は想像で決めた。溶けた水が床を伝い、届いた場所から花が咲くという筋は BRIEF のとおり。
奥の大窓から人物の手前へ伸びる柔らかい影、桜の枝影の濃さも、実測値ではなく目視で決めた。
