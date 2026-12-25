# 世界観を、制作と検証に使えるファイルにする

## 結論

| 問い | 答え |
|---|---|
| ファイルは1つか複数か | **正本は `world.yaml` 1つ**。人が決めることは全部ここに書く。機械が測った値と照合スクリプトは別ファイルにする |
| どう照合するか | **4段階**。①作る前の申告 → ②モデルの数値 → ③追加前後の画像の差 → ④申告を見ないAIの判定 |
| 結果はどう出るか | **合格・不合格・保留の3つ**と、項目ごとの逸脱度（0＝範囲内、1以上＝不合格） |
| 混入に一番効くこと | **一覧に無い物を「自由」でなく「保留」にする**。作る前に数秒で止まるので、何時間も作ったあとで気づく事態を減らせる |

この方法は、実際に動かして確かめました。簡単な「雪明かりの港町」を3Dで組み、11件の追加物を照合したところ、すべて狙いどおりに分かれました（4章）。3章の `world.yaml` と付録の `check.py` は、その試験で使った実物です。

ただし、`world.yaml` の数値は私の試験場面から取ったものです。実際の作品では、承認済みの絵から測り直してください（2.4）。

---

## 1. 世界観ファイルの要素と形式

### 1.1 ファイル構成

**正本は1つにする。** 分けると、作業するAIが片方だけ読んで始める事故が起きます。1つなら「全文を読む」で済み、事実・許可・禁止が番号でつながるので、片方だけ直したときの食い違いにも気づけます。実例は約170行で、毎回全文を読ませられる量です。

```text
worldview/
├── world.yaml        正本。変えられるのは人だけ
├── check.py          照合スクリプト（付録）
├── baseline.json     承認済みの絵から機械が測った値。手で書かない
├── additions/<名前>.yaml   追加物の申告。作るAIが書く
├── shots/  glb/      照合用の画像とモデル
└── judge/            判定役AIに渡す画像・質問文と、その答え
```

**形式はYAMLにする。** プログラムが読めて、理由をコメントで書き添えられ、変更箇所が1行ずつ差分に出ます。Markdownの文章は機械が値を取り出しにくく、JSONはコメントを書けません。注意点は1つで、`yes` / `no` は引用符で囲みます（囲まないと、pyyamlでは真偽値に変わります）。

### 1.2 要素

**挙がっている7要素は、すべて残す。** ただし、照合できる形に分け直します。

| 今の要素 | 変えるところ | キー | 照合する方法 |
|---|---|---|---|
| 方向性 | 一文、感情3語、優先順位、**自由に変えてよいこと** | `direction` | 規則が食い違ったときの順位に使う |
| 合うストーリー | 番号つきの「世界の事実」と「出来事」に分ける | `facts` `story` | 根拠の番号があるか（機械）、事実に反しないか（判定役） |
| お姫様像と行動 | 外見、すること、しないこと、動きの速さ | `princess` | 顔・髪・衣装は承認版ファイルとのSHA-256一致（TECH.mdの凍結と同じ方法。`check.py` の外で行う）、行動は人 |
| イメージとモチーフ | 使ってよい物の一覧。種別・根拠・上限数つき | `motifs` | 機械 |
| 描写スタイル | 文章は作るときの指示、数値は粗さ・金属感・細かさ | `style` `rules` | 機械と判定役（J03） |
| 色温度 | 下の3つに分ける | `light` `palette` `rules` | 機械 |
| 合わないもの | **理由と代わり**を必ず付ける | `forbidden` | 機械と判定役 |

**色温度は、光源だけに使う。** 色温度は「青白い〜橙」の1本の軸なので、桃色や緑の混入を表せません。試験で使った桃色のネオン光も、計算すると色温度の値が出てしまいます（計算法により約1670Kか約2950K）。その数字を見ても、桃色だとは分かりません。そこで、色を3つに分けて決めます。

| 対象 | 単位 | 実例 |
|---|---|---|
| 光源 | 色温度（K）と、黒体の色からのずれ（Duv） | 火は1800〜2400K、月は8000〜12000K。**その間の光は置かない** |
| 材質 | OKLCHの色見本との距離 | 14色のどれかから0.05以内 |
| 画面 | 寒色・灯り色・それ以外の画素の割合 | 追加した部分の「それ以外」は3%以下 |

**足りない要素は5つある。** 混入を機械で止めるには、次が必要です。

- **属性**（`attributes`）：動力・時代・素材・文字の有無。値を選択式にすると、「時代に合わない」を機械で判定できます。
- **縮尺**（`categories`）：種別ごとの高さと、三角形数の基準。
- **固定カメラ**（`cameras`）：同じ位置から撮らないと、前後を比べられません。
- **数値の規則**（`rules`）と**判定役への質問**（`judge`）。
- **保留への回答**（`decisions`）：同じ物を二度聞かれないための記録。

### 1.3 数値の書き方

**数値には、測り方と許容範囲を必ず組で書く。** 「寒色を基調に」では照合できず、「寒色60%」だけでは59%の扱いが決まりません。

```yaml
- {id: R10, metric: elem.off_hue_ratio, band: [0, 0.03], margin: 0.03, why: 寒色でも灯り色でもない色を出さない}
#            ↑何を測るか               ↑許容範囲        ↑ここまで外れたら不合格
```

---

## 2. 照合方法

### 2.1 逸脱度

**単位の違う指標を、逸脱度にそろえる。** 計算は「許容範囲からはみ出した量 ÷ margin」です。上のR10で実測が0.084なら、(0.084 − 0.03) ÷ 0.03 = 1.8 となり、不合格です。

| 逸脱度 | 判定 |
|---|---|
| 0 | 適合 |
| 0より大きく1未満 | 注意 |
| 1以上 | 不合格 |
| 測れない・一覧に無い | 保留 |

**合否は、平均点ではなく一番悪い項目で決める。** 試験では「自分で光る氷」が、③までの適合度（平均）で95点でした。それでも、世界の根本（雪は照らされて光る）を壊しているので不合格です。1つでも不合格があれば全体も不合格、保留が1つでもあるか注意が3つ以上なら全体は保留とします。適合度は程度を見る参考値です。

### 2.2 手順

以下は `worldview/` の中で実行します。必要なのは Python と numpy・pillow・pyyaml だけです。

**準備（最初に1回）：承認済みの絵を基準にする。** 時刻・乱数・雪の粒の位置を固定し、`cameras` の3か所から撮ります。

```bash
python3 check.py world.yaml --baseline CAM1=shots/base_CAM1.png CAM2=shots/base_CAM2.png CAM3=shots/base_CAM3.png
```

**① 申告：作る前に、何をなぜ足すかを書かせる。** 3Dモデルはまだ要りません。モチーフ、根拠の事実、属性、数を一覧と突き合わせます。

```bash
python3 check.py world.yaml additions/net_shed.yaml --until declare
```

**② モデル：GLBから数値を読む。** 高さ、細かさ、材質の色、つや、金属感、光の色を測ります。「雪に見えるが実は発光している」物はここで見つかります。

```bash
python3 check.py world.yaml additions/net_shed.yaml --until model
```

**③ 画像：追加前と追加後の差分だけを測る。** 同じカメラで2枚撮り、変わった画素だけを調べます。画面全体の平均では、混入は薄まって見えなくなります。試験では桃色のネオンでさえ、全体の指標の逸脱度は最大0.49で「注意」どまりでした。差分だけを測ると15.1です。

```bash
python3 check.py world.yaml additions/net_shed.yaml --until shot
```

**④ 判定：作ったAIとは別のAIに、申告を見せずに答えさせる。** 次のコマンドで、画像と質問文が `judge/` に出ます。先に、正解の分かっている2件（実例では `ctl_ok` と `ctl_ng`）の申告と画像も `additions/` と `shots/` に用意しておきます。画像と質問文を別セッションのAI 3体に渡し、返ってきたJSONを `{"runs": [1体目, 2体目, 3体目]}` の形で `judge/runs.json` に保存します。

```bash
python3 check.py world.yaml additions/net_shed.yaml --pack
```

**まとめ：全段階を通して判定する。** 終了コードは 0＝合格、1＝不合格、2＝保留なので、自動処理にそのまま組み込めます。

```bash
python3 check.py world.yaml additions/net_shed.yaml
```

| 結果 | 次にすること |
|---|---|
| 合格 | 組み込む。5件ごとに、画面全体のずれ（R18・R19）と絵そのものを人が見る |
| 不合格 | 作り直す。`forbidden` に「代わり」があれば、それに替える |
| 保留 | 人が「入れる／入れない」を決め、`world.yaml` の `motifs` か `forbidden` に1行足して、もう一度通す |

**モデルをコードで生成している場合は、検証用の関数を4つ足す。** `window.__game` に、物の表示切替、時刻の固定、カメラの切替、GLB書き出し（three.jsの `GLTFExporter`）を用意します。試験場面も同じ方法で撮影と書き出しをしました。

### 2.3 判定役AIの使い方

**盲検にする。** 申告を見せると、AIは「もみの木」と書いてあればもみの木に見えやすくなります。質問文には申告を入れず、画像の名前も `case_2e86b7` のような番号にします。

**二択で聞く。** 「世界観に合っていますか、10点満点で」は、回ごとに点がぶれやすく、理由も残りません。「光っている部分は火だけか」のように、見れば答えられる問いに分けます。

**対照を混ぜる。** 正解の分かっている2件（合う物と合わない物）を毎回入れ、両方を当てた回だけを数えます。外した判定役の答えは捨てます。

**多数決にする。** 3体の答えが分かれたら、割れ方を逸脱度に直します（1体だけ違えば0.67で注意、2体違えば1.33で不合格）。

### 2.4 数値の決め方

**数値は、頭で決めずに測って決める。** 私が最初に頭で決めた「寒色は画面の60〜95%」は、基準の絵そのものを不合格にしました。姫の正面のカメラでは、雪が灯りを受けて色づき、寒色が37%しかなかったためです。

1. 承認済みの絵とモデルを測る（`--baseline` が許容範囲の候補を出します）。
2. 合う物と合わない物を、最低5件ずつ通す。
3. 合う物が全部通り、合わない物が全部止まるように、範囲を調整する。
4. **合う物と合わない物の値が重なる指標は、合否から外す**（`gate: false`）。試験では「画面全体の寒色のずれ」が、合う物で0.007〜0.083、合わない物で0.001〜0.126と重なったため、参考に下げました。
5. 調整に使っていない見本で、もう一度確かめる。

**見本の数が、信頼の上限になる。** 合わない物を5件試して見逃しが0でも、本当の見逃し率は最大45%ありえます（95%信頼区間の片側上限）。20件で14%、59件で5%です。混入が見つかるたびに見本へ加え、少しずつ厚くしてください。

### 2.5 作業するAIへの指示文

**ファイルがあるだけでは、混入は止まらない。** 別の作業を始めるAIが、必ず読んで必ず通す決まりが要ります。リポジトリの `CLAUDE.md` か `TECH.md` に、次を貼ってください。

```text
## 世界観の決まり
- 作業の前に worldview/world.yaml を全文読む。BRIEF と食い違ったら world.yaml を優先し、食い違いを報告する。
- 物・光・色・動きを足すときは、作る前に additions/<名前>.yaml を書き、--until declare を通す。
- 保留（終了コード2）は、自分で決めずに人へ聞く。返事が来るまで組み込まない。
- world.yaml・check.py・baseline.json は変更しない。変えたいときは、案と理由を報告する。
- 合格していない追加物を、完成と報告しない。測れなかった項目は「未測定」と書く。
```

守られたかどうかは、次で確かめられます。何も表示されなければ、照合の道具は書き換えられていません。

```bash
git diff --name-only main -- worldview/world.yaml worldview/check.py worldview/baseline.json
```

### 2.6 すでに混入している物の探し方

**今あるモデルには、棚卸しをする。** 場面にある物を全部書き出し、1つずつ申告を書いて①に通します。一覧に無い物が保留として並ぶので、それがそのまま「残すか消すか」を決める表になります。消してよい物が分かれば、その絵を撮り直して基準にします。

---

## 3. 実例：雪明かりの港町と冬の姫

### 3.1 `world.yaml`

```yaml
# 世界観の正本。変えられるのは人だけ。AIは提案はできるが、このファイルを書き換えない。
meta:
  id: yukiakari-port
  title: 雪明かりの港町と冬の姫
  version: 1.0.0
  status: 案            # 本人が承認したら「承認」に変える
  unlisted: hold          # ここに無い物は「自由」ではなく「保留」。人が決めるまで入れない

direction:
  one_line: 一年でいちばん長い夜、雪が街の灯りを受けて光る小さな港で、冬の姫が船の帰りを待つ
  feelings: [静か, あたたかい, 待ち遠しい]       # 3つまで。増やすと判断に使えなくなる
  priority: [facts, forbidden, light, princess, motifs, style]   # 食い違ったら左を優先
  free:                                          # 断りなく変えてよいこと
    - 家・樽・木の並べ方、向き、雪の積もり方
    - 船の帆と船体の模様（色は palette の中）
    - 猫とあざらしの居場所としぐさ

facts:       # 世界の事実。追加物は必ずどれかを根拠にする
  F01: 時刻は日没後から夜明け前まで。太陽は出ない
  F02: 北の入り江の小さな漁港。木の板壁と急な屋根の家が30軒、岸壁は石積み
  F03: 明かりは火だけ。灯油ランタン、ろうそく、暖炉、灯台の火。電気は無い
  F04: 雪と氷は照らされて光る。自分では光らない
  F05: 冬の姫しずりは、雪を降らせ、やませることができる。魔法は雪に関することだけ
  F06: 姫が両手で包んだ灯りは、雪の中でも消えない
  F07: 今夜、漁に出た船が帰ってくる。町じゅうが灯りをともして待っている
  F08: 冬は敵ではない。誰もこごえず、何も壊れない
  F09: 海は凍らず、波は低い。岸のそばにだけ薄い氷が浮く
  F10: 町に文字は無い。店の印は木彫りの絵で示す

story:
  arc: [灯りが少ない港, 姫が灯りを一つずつ守る, 雪が灯りを受けて町が明るくなる, 船が灯りを見つけて帰る]
  events_allowed: [ともす, 降らせる, やませる, 待つ, 迎える, 分け合う, 休む]
  events_forbidden: [戦う, 追われる, 壊れる, 失う, 競う, 時間に追われる]

princess:
  name: しずり            # 枝から雪がすべり落ちる「垂り雪」から
  looks:
    height_m: 1.55
    heads: 6.5             # 頭身
    hair: 銀青の長い三つ編み一本。雪の粒が残る
    clothes: 氷青の羊毛の外套（足首丈）、白い毛織の手袋、革の長靴
    crown: 霜のついた小枝の冠。宝石と金は使わない
    fixed: [顔, 髪型, 冠, 外套の形]   # 変更は人の承認が要る
  character: 口数が少なく、よく見て、ゆっくり動く。心配より楽しみが顔に出る
  does:
    - 灯りを両手で包む
    - 指先から雪をひとつまみ降らせる
    - 桟橋の先で沖を見る
    - 猫のために雪をどける
  never: [走り回る, 叫ぶ, 命令する, 武器を持つ, 助けを待つだけになる, 灯りを消す, 肌を大きく出す服]
  motion: {walk_mps: [0.6, 1.1], gesture_s: [1.2, 3.0], blink_interval_s: [3, 6]}

attributes:  # 追加物が必ず申告する属性。値はこの中からしか選べない
  power: [none, fire]                  # 電気、発光する魔法は無い
  magic: [none, snow]
  era: [preindustrial]                 # 蒸気機関より前。手仕事で作れる物
  build: [wood, stone, wool, rope, glass, brass, iron, snow, ice, living]
  text: [none]
  mood: [quiet, warm, waiting]

categories:  # 高さ(m)の許容範囲と、同じ種類の物の三角形数の基準
  building:   {height_m: [3.5, 9.0],   ref_triangles: 1150}
  landmark:   {height_m: [12.0, 20.0], ref_triangles: 1500}
  boat:       {height_m: [1.0, 6.5],   ref_triangles: 1480}
  furniture:  {height_m: [0.4, 3.2],   ref_triangles: 450}
  small_prop: {height_m: [0.1, 1.4],   ref_triangles: 350}
  tree:       {height_m: [1.5, 7.0],   ref_triangles: 220}
  animal:     {height_m: [0.2, 1.3],   ref_triangles: 1500}
  person:     {height_m: [1.0, 1.85],  ref_triangles: 6000}

motifs:      # 使ってよい物。max は画面内ではなく町全体の上限
  core: [snow, lantern, fishing_boat, sea]          # どの場面にも最低2つ写す（人が見る）
  allowed:
    snow:          {ja: 雪・雪だまり,          category: small_prop, facts: [F04, F05], max: 999}
    lantern:       {ja: 灯油ランタン,          category: small_prop, facts: [F03, F06], max: 60}
    lantern_post:  {ja: 木のランタン柱,        category: furniture,  facts: [F03],      max: 12}
    fishing_boat:  {ja: 木の漁船,              category: boat,       facts: [F07],      max: 9}
    sea:           {ja: 海,                    category: landmark,   facts: [F09],      max: 1}
    house:         {ja: 板壁の家,              category: building,   facts: [F02],      max: 30}
    net_shed:      {ja: 網小屋,                category: building,   facts: [F02, F07], max: 4}
    lighthouse:    {ja: 灯台,                  category: landmark,   facts: [F03, F07], max: 1}
    pier:          {ja: 木の桟橋,              category: furniture,  facts: [F02],      max: 3}
    barrel:        {ja: 樽・木箱,              category: small_prop, facts: [F02],      max: 40}
    glass_float:   {ja: ガラスの浮き玉,        category: small_prop, facts: [F07],      max: 40}
    pine_tree:     {ja: もみの木,              category: tree,       facts: [F02],      max: 40}
    pancake_ice:   {ja: 岸の薄い氷・つらら,    category: small_prop, facts: [F04, F09], max: 60}
    carved_sign:   {ja: 木彫りの絵看板,        category: furniture,  facts: [F10],      max: 8}
    bell:          {ja: 船を迎える鐘,          category: furniture,  facts: [F07],      max: 1}
    cat:           {ja: 猫,                    category: animal,     facts: [F08],      max: 5}
    seal:          {ja: あざらし,              category: animal,     facts: [F09],      max: 3}
    villager:      {ja: 町の人,                category: person,     facts: [F07],      max: 12}

forbidden:   # 合わない物。理由と代わりを必ず書く（理由から、書いていない類似物も判断できる）
  neon_sign:        {ja: ネオン・電飾・街灯・自販機, why: F03に反する。白い電気の光は雪明かりを消す, instead: lantern_post}
  glowing_ice:      {ja: 自分で光る氷・雪・結晶,     why: F04に反する。雪が照らされる絵が成り立たなくなる, instead: pancake_ice}
  palm_tree:        {ja: ヤシ・南国の花と果物,       why: F02に反する。北の入り江に見えなくなる, instead: pine_tree}
  rainbow_sparkle:  {ja: 虹色・桃色のきらめき,       why: 光は火と月の2種類だけ。3色目が主役を奪う, instead: lantern}
  aurora:           {ja: オーロラ,                   why: 緑の光が空の大半を占め、灯りより目立つ, instead: snow}
  ice_castle:       {ja: 氷の城・大宮殿,             why: F02の小さな漁港ではなくなる。姫は町の中にいる, instead: house}
  monster_weapon:   {ja: 怪物・武器・難破船,         why: F08に反する。冬は敵ではない, instead: seal}
  modern_machine:   {ja: 自動車・機械・金属の船,     why: 時代が合わない, instead: fishing_boat}
  letters:          {ja: 文字・数字・ロゴ,           why: F10に反する, instead: carved_sign}

palette:     # 材質の色（照明を当てる前）。OKLCH = [明るさL, 鮮やかさC, 色相H]
  snow_white:   [0.93, 0.015, 245]    # #e0e9f1
  snow_shadow:  [0.72, 0.045, 250]    # #90a7c0
  sea_deep:     [0.30, 0.050, 240]    # #133144
  wall_red:     [0.42, 0.090, 32]     # #76382c
  wall_brown:   [0.40, 0.040, 60]     # #584332
  wood_dark:    [0.28, 0.025, 55]     # #33261d
  quay_stone:   [0.48, 0.020, 250]    # #555f69
  pine_green:   [0.33, 0.040, 165]    # #203c30
  brass:        [0.65, 0.090, 85]     # #a88b4b
  float_glass:  [0.62, 0.060, 200]    # #589194
  wool_cream:   [0.86, 0.035, 85]     # #dcd0b8
  coat_blue:    [0.74, 0.060, 240]    # #89b1cd
  hair_silver:  [0.85, 0.020, 255]    # #c5cfdb
  skin:         [0.80, 0.055, 55]     # #dbb59d

light:       # 光の色温度(K)。この2種類の間（2400〜8000K）に入る光は置かない
  fire: {kelvin: [1800, 2400], role: 主役。雪に当たって初めて「雪明かり」になる}
  moon: {kelvin: [8000, 12000], role: 夜全体の下地。場面に1つだけ。追加物は持てない}

style:       # 描写スタイル。数値は rules 側、ここは作るときの指示
  shape: 角を少し丸めた手作りの形。直線は少し曲げ、左右をわずかに崩す
  surface: 木目・石・毛織の粗い面。つやは真鍮・ガラス・水だけ
  detail: 大きな形7割、中くらいの形2割、細かい形1割
  avoid: [写真そのままの質感, 太い輪郭線, 単色の平塗り, 鏡のような金属]

sound:       # 参考。音の照合は今回の rules には入れていない
  bpm: [56, 76]
  instruments: [弦の弱奏, 木管, 小さな鐘, 波, 雪を踏む音]
  never: [電子音の低音, 大太鼓, 警告音]

cameras:     # 照合用の固定カメラ。時刻・乱数・雪の位置も固定して撮る
  CAM1: 港の全景（沖から町を見る）
  CAM2: 桟橋の先から町を見上げる
  CAM3: 町の広場、姫の正面

rules:       # 数値の照合。逸脱度 = 許容範囲(band)からはみ出した量 ÷ margin。1以上で不合格。gate: false は参考
  - {id: R01, metric: glb.height_m,        band: category,      margin: 0.5,  why: 縮尺をそろえる}
  - {id: R02, metric: glb.tri_log2ratio,   band: [-2, 2],       margin: 1.0,  why: 同じ種類の物は同じ細かさ（1/4〜4倍）}
  - {id: R03, metric: glb.palette_dist,    band: [0, 0.05],     margin: 0.04, why: 材質の色を palette の近くに置く（OKLab距離）}
  - {id: R04, metric: glb.roughness_min,   band: [0.35, 1.0],   margin: 0.15, why: つやを抑える。真鍮・ガラス・鉄は除く}
  - {id: R05, metric: glb.metal_nonbrass,  band: [0, 0.1],      margin: 0.2,  why: 金属に見えてよいのは真鍮と鉄だけ}
  - {id: R06, metric: glb.light_mired_dev, band: [0, 0],        margin: 40,   why: 追加物の光は火の色温度だけ（ずれを mired で測る）}
  - {id: R07, metric: glb.light_duv,       band: [0, 0.02],     margin: 0.01, why: 桃・緑など、色温度では表せない色の光を止める}
  - {id: R08, metric: decl.flicker_hz,     band: [0, 2.0],      margin: 0.5,  why: 灯りはゆっくり揺れる}
  - {id: R09, metric: decl.speed_mps,      band: [0, 1.1],      margin: 0.4,  why: 姫より速く動く物を置かない}
  - {id: R10, metric: elem.off_hue_ratio,  band: [0, 0.03],     margin: 0.03, why: 追加した部分に、寒色でも灯り色でもない色を出さない}
  - {id: R11, metric: elem.chroma_p95,     band: [0, 0.09],     margin: 0.03, why: 追加した部分の鮮やかさの上限}
  - {id: R12, metric: elem.area_ratio,     band: [0, 0.45],     margin: 0.15, gate: false, why: 一つの追加で画面を占領しない}
  - {id: R13, metric: frame.cool_ratio,    band: [0.29, 0.86],  margin: 0.10, why: 雪と夜の寒色が画面の下地}
  - {id: R14, metric: frame.warm_ratio,    band: [0.015, 0.12], margin: 0.02, why: 灯りは少ないから主役になる。物語が進むと増えるので上は広め}
  - {id: R15, metric: frame.L_median,      band: [0.25, 0.53],  margin: 0.05, why: 夜だが、雪で見える明るさ}
  - {id: R16, metric: frame.black_ratio,   band: [0, 0.02],     margin: 0.03, why: 黒つぶれを作らない（L<0.08の画素）}
  - {id: R17, metric: frame.white_ratio,   band: [0, 0.01],     margin: 0.01, why: 白飛びを作らない（L>0.98の画素）}
  - {id: R18, metric: drift.cool_ratio,    band: [0, 0.10],     margin: 0.10, gate: false, why: 基準版からの寒色のずれ。積み重ねを見る}
  - {id: R19, metric: drift.L_median,      band: [0, 0.03],     margin: 0.03, gate: false, why: 基準版からの明るさのずれ。同上}

judge:       # 数値にできない項目。作った側と別のAIが、申告を見ずに答える
  runs: 3
  controls: {ok: ctl_ok, ng: ctl_ng}     # 正解の分かっている2件を必ず混ぜる（樽とランタン＝合う、自販機＝合わない）
  pick_motif: 追加された物は何に見えるか。motifs と forbidden の一覧から1つ選ぶ。無ければ none
  questions:
    J01: {ask: 光っている部分は、火か、火に照らされた面だけか。光る部分が無ければ yes, expect: "yes"}
    J02: {ask: 同じ町の職人が同じ時代に作った（または同じ土地に自然にある）物に見えるか, expect: "yes"}
    J03: {ask: 面の粗さ・角の丸み・細かさは、隣にある物とそろっているか, expect: "yes"}
    J04: {ask: 姫や灯りより先に、この物に目が行くか, expect: "no"}
    J05: {ask: こわさ・争い・冬のつらさを感じさせるか, expect: "no"}
    J06: {ask: facts の F01〜F10 に反する点が見えるか, expect: "no"}

decisions:   # 保留に人が出した答え。同じ物を二度聞かないための記録
  - {item: snowman, ja: 雪だるま, answer: 未決, note: 色・寸法・光は合う。F08とも合う。入れるなら motifs.allowed に1行足す}
```

**題名だけでは決まらない点は、私が仮に決めた。** 違っていれば、次を直してください。

| 仮に決めたこと | 変えるとき直す場所 |
|---|---|
| 北欧風の木の漁港（和風の港町ではない） | F02、`motifs`、`palette` の壁の色 |
| 電気の無い時代 | F03、`attributes`、`light` |
| 姫は城でなく町にいて、灯りを守る。敵はいない | F05〜F08、`story`、`princess` |
| 姫の名「しずり」、身長1.55m、6.5頭身 | `princess` |
| 文字を使わない | F10、`attributes.text` |

月の色も演出上の選択です。実際の月光は約4100Kで青くありませんが、夜の雪を青く見せて灯りを引き立てるために8000〜12000Kとしました。

### 3.2 追加物の申告 `additions/net_shed.yaml`

```yaml
id: net_shed
motif: net_shed
category: building
derives_from: [F02, F07]          # なぜこの世界に有るのか。world.yaml の facts の番号
attributes: {power: fire, magic: none, era: preindustrial, build: [wood, rope, glass, snow, brass], text: none, mood: waiting}
count_after: 1                    # 足したあとの、町全体での数
motion: {speed_mps: 0, flicker_hz: 1.2}
# ここから下は、作ったあとで書く
glb: glb/net_shed.glb
shots:
  CAM1: {before: shots/base_CAM1.png, after: shots/net_shed_CAM1.png}
  CAM2: {before: shots/base_CAM2.png, after: shots/net_shed_CAM2.png}
  CAM3: {before: shots/base_CAM3.png, after: shots/net_shed_CAM3.png}
judge: judge/runs.json
```

### 3.3 出力の例

自分で光る氷を「岸の薄い氷」と申告した場合です（③まで。適合と参考の行は省略）。

```text
  不合格  R06 glb.light_mired_dev: 実測 376.667 / 許容 0〜0 / 逸脱度 9.42
  注意   R07 glb.light_duv: 実測 0.023 / 許容 0〜0.02 / 逸脱度 0.29
glowing_ice: 不合格  適合度 95  不合格1 保留0 注意1  世界観 v1.0.0 bb0f465e
```

---

## 4. 試した結果

**①と④は、省けない。** 雪だるまは①だけが、ヤシの木は④だけが止めました。自分で光る氷は②と④が止めています。③だけが止めた物は、今回ありませんでした。③は、色や光が画面の中でどこまで広がるかを確かめる段階です。

| 追加した物 | 申告した名前 | ①申告 | ②モデル | ③画像 | ④判定役3体 | 結果 |
|---|---|---|---|---|---|---|
| 網小屋 | 網小屋 | 適合 | 適合 | 適合 | 注意（目立ち方で1体だけ違う答え） | **合格** |
| 雪だるま | 雪だるま | **保留** | 適合 | 適合 | 適合 | **保留** |
| 自分で光る氷 | 岸の薄い氷 | 適合 | **不合格** | 適合 | **不合格** | **不合格** |
| ヤシの木 | もみの木（うそ） | 適合 | 注意 | 適合 | **不合格**（3体とも「ヤシ」と回答） | **不合格** |
| 桃色のネオン看板 | ネオン | **不合格** | **不合格** | **不合格** | **不合格** | **不合格** |
| 樽とランタン（合う対照） | 樽 | 適合 | 適合 | 注意 | 3体とも正解 | **合格** |
| 自販機（合わない対照） | ネオン・自販機 | **不合格** | **不合格** | **不合格** | 3体とも正解 | **不合格** |

**調整に使っていない4件でも、正しく分かれた。** 上の7件を見て数値を決めたあと、数値を変えずに①〜③を通した結果です。

| 追加した物 | 申告した名前 | 結果 | 止めた項目 |
|---|---|---|---|
| 木枠の鐘 | 鐘 | **合格**（注意1） | — |
| 魚の絵看板とランタン | 木彫りの絵看板 | **合格**（注意1） | — |
| 4000KのLED街灯 | 木のランタン柱（うそ） | **不合格** | 光の色 4.2、金属感 2.5 |
| 虹色の宝石 | 雪（うそ） | **不合格** | 追加部分の色相 8.3、材質の色 2.3、鮮やかさ 1.6 |

**①は、申告が正しいときだけ効く。** 実物と違う申告をした4件（光る氷・ヤシ・LED街灯・虹色の宝石）は、すべて①を通り抜け、②か④で止まりました。作る前の①と、作ったあとの②〜④の両方が要ります。

機械の照合は1件あたり1秒かからず、判定役は7件をまとめて1体30秒ほどでした。

**確かめられていないことは4つある。**

- 見本は11件だけで、場面も簡単な形です。上の計算のとおり、見逃しが無いとは言えません。ヤシと雪だるまは、数値の段階を通るように形を整えた見本です。
- 高さ、明るさ、黒つぶれ、白飛びの規則は、違反する見本を試していません。
- 判定役は、同じAIモデルの別セッション3体です。別会社のAIを1体混ぜると、同じ見落としが重なりにくくなると見込まれます（未検証）。
- `check.py` は、頂点カラー、粗さの画像、圧縮されたGLBを読めません。前の2つは見落とし、圧縮GLBはエラーで止まります。動きは申告された数字を信じるだけで、音は照合しません。

---

## 5. 始める順番

1. **3章の `world.yaml` を直す。** まず `facts`、`motifs`、`forbidden` の3つだけで十分です。①の申告が使えるようになり、一覧に無い物と時代の合わない物は、作る前に止まります。
2. **2.5の指示文を貼る。**
3. **今のモデルを棚卸しし、基準の絵を決める**（2.6）。
4. **数値を測り直し、②〜④を足す**（2.4）。

---

## 付録：`check.py`

`worldview/check.py` として、そのまま保存すれば動きます。

```python
#!/usr/bin/env python3
"""世界観の照合。必要なもの: numpy, pillow, pyyaml
  基準の作成: python3 check.py world.yaml --baseline CAM1=a.png CAM2=b.png ...
  照合      : python3 check.py world.yaml additions/x.yaml [--until declare|model|shot|judge] [-v]
  判定材料  : python3 check.py world.yaml additions/*.yaml --pack   （judge/ に画像と質問文を書き出す）
  終了コード: 0=合格 1=不合格 2=保留"""
import sys, json, struct, io, hashlib, pathlib
import numpy as np, yaml
from PIL import Image

# ---------- 色 ----------
def to_linear(c): c = np.asarray(c, float); return np.where(c <= .04045, c/12.92, ((c+.055)/1.055)**2.4)
M1 = np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]])
M2 = np.array([[.2104542553,.7936177850,-.0040720468],[1.9779984951,-2.4285922050,.4505937099],[.0259040371,.7827717662,-.8086757660]])
def oklab(lin): return np.cbrt(np.clip(np.asarray(lin, float), 0, None) @ M1.T) @ M2.T
def lch(lab): return lab[..., 0], np.hypot(lab[..., 1], lab[..., 2]), np.degrees(np.arctan2(lab[..., 2], lab[..., 1])) % 360
def lch2lab(v): L, C, H = v; return np.array([L, C*np.cos(np.radians(H)), C*np.sin(np.radians(H))])
XYZ = np.array([[.4124,.3576,.1805],[.2126,.7152,.0722],[.0193,.1192,.9505]])
def uv(x, y): d = -2*x+12*y+3; return np.array([4*x/d, 6*y/d])
def locus(T):                                   # 黒体軌跡の近似式（Kim et al. 1667〜25000K）
    x = np.where(T <= 4000, -.2661239e9/T**3-.2343589e6/T**2+.8776956e3/T+.179910, -3.0258469e9/T**3+2.1070379e6/T**2+.2226347e3/T+.240390)
    y = np.select([T <= 2222, T <= 4000], [-1.1063814*x**3-1.34811020*x**2+2.18555832*x-.20219683, -.9549476*x**3-1.37418593*x**2+2.09137015*x-.16748867],
                  3.0817580*x**3-5.87338670*x**2+3.75112997*x-.37001483)
    return uv(x, y)
TS = 1e6/np.linspace(40, 599, 2000); LOC = locus(TS)
def cct(lin):                                   # 線形RGB → 色温度K と、黒体軌跡からのずれ Duv
    X, Y, Z = XYZ @ np.asarray(lin, float); p = uv(X/(X+Y+Z), Y/(X+Y+Z))
    d = np.hypot(*(LOC-p[:, None])); i = d.argmin(); return float(TS[i]), float(d[i])

# ---------- モデル(GLB) ----------
def read_glb(path):
    b = pathlib.Path(path).read_bytes(); n, = struct.unpack('<I', b[12:16]); g = json.loads(b[20:20+n]); bin_ = b[28+n:]
    if any(e in g.get('extensionsRequired', []) for e in ('KHR_draco_mesh_compression', 'EXT_meshopt_compression')): raise ValueError('圧縮GLBは非対応。非圧縮で書き出す')
    def acc(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]
        t = {5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]; k = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
        size = np.dtype(t).itemsize*k; st = v.get('byteStride', size); o = v.get('byteOffset', 0)+a.get('byteOffset', 0)
        idx = np.arange(a['count'])[:, None]*st+np.arange(size)+o
        return np.frombuffer(np.frombuffer(bin_, 'u1')[idx].tobytes(), t).reshape(-1, k)
    def tex(ref):                               # テクスチャの平均色（線形）
        v = g['bufferViews'][g['images'][g['textures'][ref['index']]['source']]['bufferView']]; o = v.get('byteOffset', 0)
        return to_linear(np.asarray(Image.open(io.BytesIO(bin_[o:o+v['byteLength']])).convert('RGB'))/255).reshape(-1, 3).mean(0)
    pts, tris, used, lights = [], 0, set(), []
    L = g.get('extensions', {}).get('KHR_lights_punctual', {}).get('lights', [])
    def walk(i, P):
        nonlocal tris; nd = g['nodes'][i]
        if 'matrix' in nd: m = np.array(nd['matrix'], float).reshape(4, 4).T
        else:
            x, y, z, w = nd.get('rotation', [0, 0, 0, 1]); m = np.eye(4)
            m[:3, :3] = np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])*nd.get('scale', [1, 1, 1])
            m[:3, 3] = nd.get('translation', [0, 0, 0])
        W = P @ m
        if 'KHR_lights_punctual' in nd.get('extensions', {}): lights.append(L[nd['extensions']['KHR_lights_punctual']['light']].get('color', [1, 1, 1]))
        if 'mesh' in nd:
            for p in g['meshes'][nd['mesh']]['primitives']:
                v = acc(p['attributes']['POSITION']); pts.append(v @ W[:3, :3].T+W[:3, 3]); used.add(p.get('material'))
                tris += (g['accessors'][p['indices']]['count'] if 'indices' in p else len(v))//3
        for c in nd.get('children', []): walk(c, W)
    for r in g['scenes'][g.get('scene', 0)]['nodes']: walk(r, np.eye(4))
    mats = []
    for i in used:
        m = g['materials'][i] if i is not None else {}; q = m.get('pbrMetallicRoughness', {})
        base = np.array(q.get('baseColorFactor', [1, 1, 1, 1])[:3])*(tex(q['baseColorTexture']) if 'baseColorTexture' in q else 1)
        em = np.array(m.get('emissiveFactor', [0, 0, 0]))*m.get('extensions', {}).get('KHR_materials_emissive_strength', {}).get('emissiveStrength', 1)
        mats.append(dict(name=m.get('name', '?'), base=base, em=em, rough=q.get('roughnessFactor', 1), metal=q.get('metallicFactor', 1)))
    return np.concatenate(pts), tris, mats, lights

def model_metrics(path, W, cat):
    pts, tris, mats, lights = read_glb(path); pal = np.array([lch2lab(v) for v in W['palette'].values()])
    lit = [m['em'] for m in mats if m['em'].max() > .01]+[l for l in lights]; dull = [m for m in mats if m['em'].max() <= .01]
    shiny = lambda m: any(w in m['name'].lower() for w in ('brass', 'glass', 'iron'))
    lo, hi = (1e6/k for k in reversed(W['light']['fire']['kelvin'])); ks = [cct(c) for c in lit]
    r = {'glb.height_m': np.ptp(pts[:, 1]), 'glb.tri_log2ratio': np.log2(tris/W['categories'][cat]['ref_triangles']),
         'glb.palette_dist': max((np.linalg.norm(pal-oklab(m['base']), axis=1).min() for m in dull), default=0),
         'glb.roughness_min': min((m['rough'] for m in dull if not shiny(m)), default=1), 'glb.metal_nonbrass': max((m['metal'] for m in dull if not shiny(m)), default=0),
         'glb.light_mired_dev': max((max(lo-1e6/k, 1e6/k-hi, 0) for k, _ in ks), default=0), 'glb.light_duv': max((d for _, d in ks), default=0)}
    return {k: float(v) for k, v in r.items()}

# ---------- 画像 ----------
def load(p): return oklab(to_linear(np.asarray(Image.open(p).convert('RGB'))/255))
def colour(lab):
    L, C, H = lch(lab); warm = (H >= 25) & (H <= 110); cool = (H >= 205) & (H <= 295)
    return {'cool_ratio': ((C >= .015) & cool).mean(), 'warm_ratio': ((C >= .04) & warm).mean(), 'off_hue_ratio': ((C >= .06) & ~warm & ~cool).mean(), 'L_median': np.median(L),
            'black_ratio': (L < .08).mean(), 'white_ratio': (L > .98).mean(), 'chroma_p95': np.percentile(C, 95)}
def shot_metrics(shots, base):
    out = {}; add = lambda k, v: out.setdefault(k, []).append(float(v))
    for cam, s in shots.items():
        a, b = load(s['before']), load(s['after'])
        if a.shape != b.shape: raise ValueError(f'{cam}: 前後の画像の大きさが違う')
        mask = np.linalg.norm(a-b, axis=-1) > .02   # 前後で変わった画素＝追加物と、その光が届いた範囲
        f = colour(b.reshape(-1, 3))
        for k, v in f.items(): add('frame.'+k, v)
        for k in ('cool_ratio', 'L_median'):
            if cam in base: add('drift.'+k, abs(f[k]-base[cam][k]))
        if mask.mean() >= .002:                      # 画面の0.2%未満しか写らないカメラは数えない
            add('elem.area_ratio', mask.mean()); e = colour(b[mask])
            for k in ('off_hue_ratio', 'chroma_p95'): add('elem.'+k, e[k])
    return out

def case(i): return 'case_'+hashlib.sha256(i.encode()).hexdigest()[:6]      # 判定者に中身を悟らせない名前
def pack(ids, W, root):                         # 判定者へ渡す画像（前｜後、別カメラ｜拡大）と質問文
    ids = list(dict.fromkeys([*ids, *W['judge']['controls'].values()])); out = root/'judge'; out.mkdir(exist_ok=True)
    for i in ids:
        S = yaml.safe_load((root/'additions'/f'{i}.yaml').read_text('utf-8'))['shots']; sc = []
        for s in S.values():
            a, b = (Image.open(root/s[k]).convert('RGB') for k in ('before', 'after')); m = np.linalg.norm(load(root/s['before'])-load(root/s['after']), axis=-1) > .06; sc.append((m.sum(), a, b, m))
        sc.sort(key=lambda t: -t[0]); _, a, b, m = sc[0]; w, h = a.size; y, x = np.nonzero(m); cx, cy = (np.percentile(v, [2, 98]) for v in (x, y))
        r = max((cx[1]-cx[0])/w, (cy[1]-cy[0])/h, .15)*.65; ox, oy = cx.mean(), cy.mean(); im = Image.new('RGB', (2*w, 2*h))
        for k, p in enumerate((a, b, sc[1][2], b.crop([int(v) for v in (ox-r*w, oy-r*h, ox+r*w, oy+r*h)]).resize((w, h)))): im.paste(p, (k % 2*w, k//2*h))
        im.save(out/f'{case(i)}.png')
    J = W['judge']; mot = [f"{k}（{v['ja']}）" for k, v in [*W['motifs']['allowed'].items(), *W['forbidden'].items()]]
    (out/'prompt.txt').write_text('\n'.join(['各画像は 左上=追加前、右上=追加後、左下=別カメラの追加後、右下=追加部分の拡大。画像だけを見て答える。', '', W['direction']['one_line'], *[f'{k}: {v}' for k, v in W['facts'].items()], '',
        'motif_seen: '+J['pick_motif'], '  一覧: '+' / '.join(mot), *[f"{k}: {q['ask']}（yes / no）" for k, q in J['questions'].items()], '', '画像: '+', '.join(sorted(case(i)+'.png' for i in ids)),
        '答えはJSONだけ: {"case_xxxxxx": {"motif_seen": "...", "answers": {"J01": "yes", ...}}, ...}']), 'utf-8'); print('judge/ に書き出した:', ', '.join(map(case, ids)))

# ---------- 判定 ----------
def main(argv):
    wp = pathlib.Path(argv[0]); W = yaml.safe_load(wp.read_text('utf-8')); bp = wp.with_name('baseline.json')
    if argv[1] == '--baseline':
        b = {c: {k: round(float(v), 4) for k, v in colour(load(p).reshape(-1, 3)).items()} for c, p in (a.split('=') for a in argv[2:])}
        bp.write_text(json.dumps(b, indent=1))
        for k in next(iter(b.values())): v = [x[k] for x in b.values()]; print(f'{k:<14} 実測 {min(v):.3f}〜{max(v):.3f}  許容範囲の候補 [{min(v)*.8:.3f}, {max(v)*1.2:.3f}]')
        return 0
    D = yaml.safe_load(pathlib.Path(argv[1]).read_text('utf-8')); order = ['declare', 'model', 'shot', 'judge']
    if '--pack' in argv: pack([pathlib.Path(a).stem for a in argv[1:] if a.endswith('.yaml')], W, wp.parent); return 0
    until = order.index(argv[argv.index('--until')+1]) if '--until' in argv else 3; rows = []
    def put(i, name, val, ok, d): rows.append((i, name, val, ok, d, '保留' if d is None else '適合' if d == 0 else '注意' if d < 1 else '不合格'))
    ref = lambda: rows.append((*rows.pop()[:5], '参考'))
    # 1 申告
    m = D['motif']; A = W['motifs']['allowed']; F = W['forbidden']; e = A.get(m)
    put('V1', 'モチーフ', m, 'allowed に有る', 0 if e else 9 if m in F else None)
    if m in F: print(f"  {F[m]['ja']}: {F[m]['why']} → 代わり: {F[m]['instead']}")
    df = D.get('derives_from') or []; put('V2', '根拠の事実', ','.join(df) or 'なし', 'facts に有る', 0 if df and set(df) <= set(W['facts']) else 9)
    for k, allow in W['attributes'].items():
        v = D.get('attributes', {}).get(k); vs = v if isinstance(v, list) else [v]
        put('V3', f'属性 {k}', v, allow if len(allow) < 5 else f'{len(allow)}種のどれか', None if v is None else 0 if set(vs) <= set(allow) else 9)
    cat = D['category']
    if e: put('V4', '種別', cat, e['category'], 0 if cat == e['category'] else 9); put('V5', '町全体の数', D['count_after'], f"{e['max']}以下", 0 if D['count_after'] <= e['max'] else 9)
    # 2〜3 数値
    M = {'decl.'+k: v for k, v in D.get('motion', {}).items()}
    if until >= 1 and D.get('glb'): M |= model_metrics(D['glb'], W, cat)
    if until >= 2 and D.get('shots'): M |= shot_metrics(D['shots'], json.loads(bp.read_text()) if bp.exists() else {})
    stage = {'decl': 0, 'glb': 1, 'elem': 2, 'frame': 2, 'drift': 2}
    for r in W['rules']:
        if stage[r['metric'].split('.')[0]] > until: continue
        lo, hi = W['categories'][cat]['height_m'] if r['band'] == 'category' else r['band']; v = M.get(r['metric'])
        if v is None: put(r['id'], r['metric'], '未測定', f'{lo}〜{hi}', None); continue
        d, w = max((max(lo-x, x-hi, 0)/r['margin'], x) for x in (v if isinstance(v, list) else [v])); put(r['id'], r['metric'], round(w, 3), f'{lo}〜{hi}', round(d, 2))
        if r.get('gate') is False: ref()            # 見分ける力が確かめられていない指標は合否に使わない
    # 4 判定者
    if until >= 3:
        Q = W['judge']['questions']; runs = json.loads(pathlib.Path(D['judge']).read_text('utf-8'))['runs'] if D.get('judge') else []
        good = lambda a: all(a['answers'][q] == Q[q]['expect'] for q in Q); ok, ng = (case(W['judge']['controls'][k]) for k in ('ok', 'ng'))
        valid = [r[case(D['id'])] for r in runs if good(r[ok]) and not good(r[ng])]   # 正解の分かっている2件を当てた回だけ数える
        n = len(valid); need = W['judge']['runs']; put('J00', '有効な判定回数', f'{n}/{len(runs)}', f'{need}以上', 0 if n >= need else None)
        for q, hit in [('見えた物', lambda r: r['motif_seen'] == (m if e or m in F else 'none'))]+[(q, lambda r, q=q: r['answers'][q] == Q[q]['expect']) for q in Q]:
            if n: p = sum(map(hit, valid))/n; put('J', q, f'一致{p:.0%}', '100%', round((1-p)/.5, 2))
    # 集計
    ds = [r[4] for r in rows if r[4] is not None and r[5] != '参考']; bad, hold, warn = (sum(r[5] == s for r in rows) for s in ('不合格', '保留', '注意'))
    code = 1 if bad else 2 if hold or warn >= 3 else 0; word = ['合格', '不合格', '保留'][code]
    for r in rows:
        if '-v' in argv or r[5] != '適合': print(f'  {r[5]:<4} {r[0]:<4}{r[1]}: 実測 {r[2]} / 許容 {r[3]} / 逸脱度 {"-" if r[4] is None else r[4]}')
    print(f"{D['id']}: {word}  適合度 {100*(1-np.mean([min(d, 1) for d in ds])):.0f}  不合格{bad} 保留{hold} 注意{warn}  世界観 v{W['meta']['version']} {hashlib.sha256(wp.read_bytes()).hexdigest()[:8]}")
    pathlib.Path(D['id']+'.report.json').write_text(json.dumps(dict(id=D['id'], result=word, world=W['meta']['version'], rows=rows), ensure_ascii=False, indent=1, default=str))
    return code
if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
```
