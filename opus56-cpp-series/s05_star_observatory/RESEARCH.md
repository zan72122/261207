# RESEARCH — 実物資料と出典

調べた資料は「形・寸法・色の根拠」としてだけ使い、写真や図版の画素は描画に一切入れていません。
確認の深さを偽らないため、各項に **確認方法** を付けています。

- 〔画像を閲覧〕 … 画像ファイルを取得し、目で形を読み取った
- 〔検索要約〕 … ウェブ検索が返した要約・抜粋で数値を確認した(ページ全文は、このセッションの通信制限で開けていない)

## 1. ガラス瓶(星を入れる瓶の形)

Smithsonian Open Access(CC0)の画像を公式配信元 S3 から取得。〔画像を閲覧〕
`https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/nmah/<ID>.jpg`

| ID | 写っているもの | 読み取って使ったこと |
|---|---|---|
| NMAH-AHB2010q04411 | 薬種瓶(IALAPP の銘)。円筒胴・くびれ・広い高台・大きく反った口 | 主役の瓶の断面(高台 → くびれ → 胴 → 反り口) |
| NMAH-AHB2010q04544-000001 | 同形の薬種瓶(太陽と鳥の絵付け) | 高台の厚みと、胴の裾の丸み |
| NMAH-AHB2011q05138 | 赤い覆いのついた小ぶりの薬種瓶 | 棚の瓶の「背の高い薬瓶」の比率、蓋の載り方 |
| NMAH-AHB2010q04440 | 角形の薬種瓶(CROC MART ANT ST の銘) | 火で丸めた薄い口縁、厚い底の見え方 |
| NMAH-AHB2010q04541-000001 | 細首の角瓶 | 細い首と、薄く張り出した口 |
| NMAH-AHB2010q04485 | 注ぎ口つきの瓶(フィレンツェ瓶) | 吹きガラスの薄緑が底ほど濃くなること |
| NMAH-JN2025-01144-000001 | マトラス(長首の丸フラスコ) | 丸フラスコ形の胴、気泡、緑の濃淡 |
| NMAH-AHB2015q047673 | 首に輪のあるデカンタとガラス栓 | ガラス栓のつまみ |

絵付けの図柄は写していない。棚の瓶の紙ラベルは自作の簡単な模様で、文字は入れていない。

実装への反映: 肉厚 2.4〜2.8 mm の閉じた回転体(外壁・口縁・内壁・厚い底)を5種類。厚い部分だけがうっすら海緑色になるよう、色は面ではなく媒質の吸収係数で付けた。

## 2. 真鍮の望遠鏡・赤道儀

| 出典 | 確認方法 | 使ったこと |
|---|---|---|
| NMAH-AHB2009q11406(Ramsden, London の真鍮望遠鏡、Smithsonian CC0、上と同じ配信元) | 〔画像を閲覧〕 | 経年した真鍮の緑がかった金色、ローレット(滑り止め)付きの環、段のある引き出し筒 |
| Science Museum Group, Cooke 6.5 in 屈折望遠鏡 <https://collection.sciencemuseumgroup.org.uk/objects/co56150> | 〔検索要約〕 | 口径と筒の比率、赤道儀の構成 |
| 同, Cooke 6¼ in・焦点距離 74 in、先細の鉄柱と極軸部 <https://collection.sciencemuseumgroup.org.uk/objects/co8005471/upper-section-of-tapering-pillar-with-polar-axis-of-equatorial-mounting> | 〔検索要約〕 | 先細の鋳鉄柱、柱頭に載る極軸 |
| 同, 運転用おもり <https://collection.sciencemuseumgroup.org.uk/objects/co8911173/weight-for-cooke-refracting-telescope> | 〔検索要約〕 | 釣り合いおもりの扱い |
| Royal Museums Greenwich, Cooke refractor <https://rmg.co.uk/collections/objects/rmgc-object-203720>、Refractor telescope <https://rmg.co.uk/collections/objects/rmgc-object-11096> | 〔検索要約〕 | 真鍮小型屈折の部品構成 |
| Royal Astronomical Society, Equatorial refractor <https://ras.ac.uk/library/instruments/equatorial-refractor> | 〔検索要約〕 | ドイツ式赤道儀の軸配置 |

実装への反映: 接眼部→引き出し筒→ラック式合焦→主鏡筒→対物枠→露よけ、ファインダー、目盛環(1°刻み・5°/10°で長線)、ウォームとウォームホイール、はずみ車、釣り合いおもり、縦溝の鋳鉄柱。赤緯軸と極軸は直交、鏡筒はドームの開口を向く。

## 3. 顔の計測値と目元

| 出典 | 確認方法 | 使ったこと |
|---|---|---|
| Evaluation of soft-tissue morphology of the face in 1,050 young adults <https://pubmed.ncbi.nlm.nih.gov/10096619/> | 〔検索要約〕 | 若年成人の軟部組織計測の考え方 |
| Anthropometric facial analysis … <https://pubmed.ncbi.nlm.nih.gov/11497505/> | 〔検索要約〕 | 新古典カノン(目の幅=目の間隔 など)がそのまま実測に合わないこと |
| neo-classical facial canons … <https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4369102/>、<https://link.springer.com/doi/10.1007/s002660010029>、<https://head-face-med.biomedcentral.com/articles/10.1186/s13005-015-0064-y> | 〔検索要約〕 | 同上 |
| 計測表 <https://pmc.ncbi.nlm.nih.gov/articles/PMC3721302/table/T2> | 〔検索要約〕 | 口幅の目安(約 49 mm) |
| Eyelash, StatPearls <https://www.ncbi.nlm.nih.gov/books/NBK537278/> | 〔検索要約〕 | 上まつ毛 90〜160 本・5〜6列、下 75〜80 本、長さ 7〜8 mm(最大約 10 mm) |
| Ethnic characteristics of eyelashes <https://pubmed.ncbi.nlm.nih.gov/17107385/> | 〔検索要約〕 | 反り・密度の個人差 |

目標にした若い女性の平均値(目の幅 約 31 mm、内眼角間 約 32 mm、顔幅 約 130 mm)は Farkas 系の表として広く引かれる値を記憶から置いたもので、**原典の表は確認できていません**。
モデル側の実測は `./build/starobs --measure` で出ます。最終形の値は PROGRESS.md に記載。

実装への反映: 眼球は実寸に近い半径 13 mm。目の大きさは「白目を足して大きく見せる」のではなく、目の幅 約 31 mm・開き 約 11 mm に収め、上まぶたが虹彩の上端に、下まぶたが下端にかかるようにした。

## 4. 流れ星と星の色

| 出典 | 確認方法 | 使ったこと |
|---|---|---|
| <https://www.iflscience.com/what-do-meteors-colors-tell-us-71928>、<https://www.astronomy.com/astronomy-for-beginners/a-red-meteor/>、<https://www.scientificamerican.com/article/the-science-of-shooting-stars/> | 〔検索要約〕 | ナトリウム=橙黄、鉄=黄、マグネシウム=青緑、窒素・酸素=赤 |
| Meteor colorimetry with CMOS cameras <https://arxiv.org/pdf/2106.07403> | 〔検索要約〕 | 流星の色が組成と速度で変わること |
| OpenStax Astronomy 17.2 <https://openstax.org/books/astronomy-2e/pages/17-2-colors-of-stars>、<https://astronomynotes.com/starprop/s5.htm>、<https://courses.ems.psu.edu/astro801/book/export/html/1755> | 〔検索要約〕 | 低温の星は橙、高温の星は青白 |

実装への反映: 星は 7 色(金・琥珀・薔薇・氷・菫・薄荷・真珠)。金と琥珀を主にし、青緑・菫を差し色にした。落ちてくる軌跡は上空側が青白く、瓶に近づくほど金色になる。

## 5. ドームに飾った星座

カシオペヤ、はくちょう、北斗七星の並びを、明るい星の相対位置の記憶から簡略化して配置(天球上の正確な投影ではない装飾)。

## 6. 素材として使ったもの

- MakeHuman の基本人体メッシュ・モーフ・リグ(CC0)。`data/makehuman_cc0/LICENSE.md` 参照。
- ライブラリ: Intel Embree 4(交差判定)、oneTBB(並列)、Open Image Denoise(ノイズ除去)、zlib(PNG 圧縮)、nlohmann/json。
