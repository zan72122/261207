# RESEARCH — 調べた資料と、どこに使ったか

調べ方について: この作業環境は許可されたホストにしか接続できず、多くのページ本文を開けなかった。
そのため下の「確認の度合い」を必ず付けた。

- **原画**: リポジトリ内の画像を実際に見て確かめた
- **要約**: ウェブ検索の結果に出た要約・抜粋で数値を確かめた（ページ本文は開いていない）
- **知識**: 検索で裏が取れず、一般知識として使った（数値の正しさは保証しない）

## 1. 氷の宮殿（原画2点）

| 見たもの | 分かったこと | 使った場所 |
|---|---|---|
| `opus56-icepalace/reference/benchmark_hall.jpg`（原画） | 雪の壁は白に近い薄荷色で無光沢、氷の家具は青緑で濡れたように光る。奥は光る氷煉瓦の大壁。尖頭アーチと組紐の透かし彫り。床に熊手の筋 | 壁と氷の材質の対比、`panelE()` の氷煉瓦、`tracery()` の組紐、`floorSnow()` の熊手目 |
| `opus56-icepalace/reference/benchmark_unicorn.jpg`（原画） | 伏せたユニコーンは白く不透明、台座は三層（垂れた布のような雪氷／青く澄んだ氷塊／薄い敷板）。手前に継ぎ目のある巨大な氷の角柱 | `unicorn()` の姿勢、`pedestal()` の三層、`columns()` の継ぎ目と霜 |
| Icehotel（スウェーデン）<https://www.icehotel.com/the-story>（要約） | 川の氷と雪氷を使い、毎冬つくり春に溶けて川へ還る | 「溶けて水に還り、春が来る」という場面の筋立て |
| 氷彫刻 <https://en.wikipedia.org/wiki/Ice_sculpture>（要約） | 不純物や気泡の少ない氷ほど透明。彫り跡は白く見える | 彫りの溝だけ霜を濃くする `gFrost` |

## 2. 氷・水の光学

| 項目 | 値 | 出典 | 度合い |
|---|---|---|---|
| 氷の屈折率 | 1.31 | Warren & Brandt 2008 <https://atmos.uw.edu/ice_optical_constants/> | 要約 |
| 氷の色 | 赤ほど強く吸収し、厚いほど青緑になる | 同上 | 要約。実際の係数より大きく誇張して、数十cmの厚みでも色が見えるようにした |
| つららの波打ち | 波長 8〜12mm でほぼ一定 | Worster 2024 <https://link.springer.com/article/10.1007/s10665-024-10336-4>、Ueno <https://arxiv.org/pdf/1103.5208>、Chen & Morris <https://arxiv.org/pdf/1301.4734> | 要約 |

つららの節は上の波長より粗い（約6cm周期）。遠目で読める大きさを優先した。

## 3. 人の顔と身体

| 項目 | 値 | 出典 | 度合い |
|---|---|---|---|
| 女性24名の顔の計測 | 瞳孔間 61.7±2.0mm、顔幅 138.9±5.2mm、鼻幅 35.3±2.1mm、顔高 110.9±5.2mm | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3897424/> | 要約 |
| 目まわりの計測 | まぶたの開きと目頭・目尻の位置 | <https://pmc.ncbi.nlm.nih.gov/articles/PMC9116947/>、<https://pubmed.ncbi.nlm.nih.gov/26703056/> | 要約 |
| まつ毛 | 上 90〜160本・7〜8mm、下 75〜80本・5〜6mm | NBK537278（NCBI Bookshelf）、<https://en.wikipedia.org/wiki/Eyelash> | 要約 |
| 肌の散乱距離、角膜の屈折率 1.336 前後 | — | — | 知識 |

反映した値: 眼球の中心間隔 53.6mm（実測平均の瞳孔間より狭い。目の開きの幅は 26mm で、開口の中心間隔は 53.4mm）、
虹彩の半径 6.4mm、上まつ毛 60本前後・4〜9mm。目は人形のように拡大せず、実寸に近づける方針を採った。

**骨格の目標形状**: 頭と胸の大きな起伏は、MakeHuman の人体モデルから標本点を取り、数式の係数を当てはめる「測定対象」として使った。
体型変化のデータは CC0 の表記、土台のメッシュは npm の `makehuman-data` 0.0.2 に入っていた写しで、その添付情報は AGPL3 の表記だった
（本家は後に CC0 へ移したと検索で確認。要約）。**メッシュそのものは成果物に含めていない**。詳細は METHOD.md。

## 4. 髪・肌の描き方

| 項目 | 出典 | 度合い |
|---|---|---|
| 毛を「色の付いた円柱」とみなし、反射R・透過TT・内部反射TRT に分ける | Marschner ほか 2003 <https://graphics.stanford.edu/papers/hair/> | 要約 |
| 肌の中を光がランダムに歩く方式と、見た目の色から散乱率を逆算する考え方 | Chiang, Kutz, Burley 2016 <https://media.disneyanimation.com/uploads/production/publication_asset/153/asset/siggraph2016SSS.pdf> | 考え方は要約、逆算式の係数は知識 |

## 5. 動物と花

| 項目 | 分かったこと | 出典 | 度合い |
|---|---|---|---|
| 白鳥の構え | 首を後ろへ引き、翼を半ば持ち上げて内側の羽根を弓なりにする | <https://en.wikipedia.org/wiki/Mute_swan>、<https://audubon.org/field-guide/bird/mute-swan>、<https://scottishwildlifetrust.org.uk/?p=854707> | 要約 |
| アネモネ | 花径 3〜8cm、花びら 5〜8枚、中心は黒い。草丈 10〜45cm（資料で幅がある） | <https://www.wikiwand.com/en/Anemone_coronaria>、<https://plants.ces.ncsu.edu/plants/anemone-coronaria/>、<https://pacificbulbsociety.org/pbswiki/index.php/Anemone_coronaria> | 要約 |
| クロッカス・チューリップ・スノードロップ・プリムラの寸法 | — | — | 知識 |

花の中心は、原色の黒を避ける約束に合わせて黄色にした（実物のアネモネとは違う）。

## 6. 距離関数と色

| 項目 | 出典 | 度合い |
|---|---|---|
| smooth-min、基本形の距離、楕円体の近似距離 | Inigo Quilez <https://iquilezles.org/articles/smin/>、<https://iquilezles.org/articles/distfunctions/>、<https://iquilezles.org/articles/ellipsoids/> | 要約 |
| OKLab / OKLCH の変換行列 | Björn Ottosson <https://bottosson.github.io/posts/oklab/> | 要約 |
