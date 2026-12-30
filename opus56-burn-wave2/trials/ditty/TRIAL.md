# 検証結果：Ditty の設計で作った自動作曲を『もりの おんがくかい』に組み込む

## 結論

**採用できる。変奏の強さは2（ほどよい）を使う。** ただし、人の耳と iPad の実機では、まだ確かめていない。

| 問い | 答え | 合格の線（着手前に固定） | 判定 |
|---|---|---|---|
| ① 自動変奏は何周目まで「同じ曲の続き」か | 強さ2なら、測った**32周目（約19分）まで全部**。1回の音楽会で聴くのは約5周 | 24曲の10周目まで95%以上 | 合格 |
| ② 容量と生成時間 | 追加は gzip 後 **22.6KB**<!--@size:summary.codeKB.gzip .1-->。1周の作曲は中央値 **0.16ミリ秒**<!--@time:line.compose.chromium.warmMs.med .2-->。タップから最初の音まで **28ミリ秒**<!--@time:line.firstSound.chromium.tapAfterReady.med .0--> | 30KB以内、作曲5ミリ秒以内、最初の音1秒以内 | 合格。ただし、曲の最初の1回の作曲だけは、混雑時などに5ミリ秒を超える |
| ③ 音が重なる場面 | 1匹から9匹で、同時発音数は平均 **3.1→16.3**。音の計算は実時間の **2.3%<!--@voices:summary.cost.byN.1.cpuPct .1-->→3.0%**<!--@voices:summary.cost.byN.9.cpuPct .1-->。連打しても 4.2%<!--@voices:summary.cost.byN.9_tap15.cpuPct .1--> | 実時間の25%以内、発音数は上限以内 | 合格 |

**次にしてほしいこと**：`listen.html` を開いて「耳のテスト」（15問、4〜10分）に答える。①の答えは計算による判定なので、人の耳で確かめて決まる。

---

## 1. 作ったもの

- **ゲーム**（`game/`）：動物をさわると楽器が鳴り、9匹まで集まるほど音楽が厚くなる。夕やけ・ほたるの夜・月夜・大えんそうかいの4段階のあと、山場と朝がある。溜まるのは木の灯り・花・仲間・星座。つながった動物にメロディが1音ずつ渡るのが連鎖
- **音楽の仕組み**：`compose.js`（作曲）、`tone.js`（音色）、`music.js`（演奏）。画像も音声ファイルも使わない
- **場面と変奏**：場面が進むと、次の4小節の切れ目で新しい周（変奏）へ移る

Ditty（`@simpllyf/ditty` 0.6.0、MIT）は、ソースを読んで設計だけを使った。コードは実行も写しもしていない。採った所・変えた所・写しの点検は [DESIGN.md](DESIGN.md) にある。

## 2. 問い①：何周目まで「同じ曲の続き」と感じられるか

**測り方**：1周は16小節・約36秒。24曲を強さごとに32周ぶん作り、各周が「ほかの23曲の1周目」より「自分の1周目」に近ければ当たりとした。近さは、主題の残り方（譜面）と、響きの流れ（実際に鳴らした音）を足して決める。でたらめに選ぶと、当たりは約4%になる。

| 変奏の強さ | 周ごとに変わるもの | 10周目までの当たり | 32周目までの当たり | 95%を初めて切る周 | それまでのどれかの周と、音色がほとんど同じ周 |
|---|---|---:|---:|---:|---:|
| 0 くりかえし | 何も変わらない | 100%<!--@variation:levels[0].to10.ab--> | 100%<!--@variation:levels[0].all.ab--> | なし | 100%<!--@variation:levels[0].repeats.background--> |
| 1 よわい（Ditty と同じ範囲） | 旋律の続き、低音の一部、ゆらぎ | 100%<!--@variation:levels[1].to10.ab--> | 100%<!--@variation:levels[1].all.ab--> | なし | 100%<!--@variation:levels[1].repeats.background .0--> |
| **2 ほどよい（採用）** | ＋主題の扱い、伴奏の型、歌い手 | **100%**<!--@variation:levels[2].to10.ab--> | **100%**<!--@variation:levels[2].all.ab--> | なし | 52%<!--@variation:levels[2].repeats.background .0--> |
| 3 つよい | ＋和音、調 | 94%<!--@variation:levels[3].to10.ab .0--> | 95%<!--@variation:levels[3].all.ab .0--> | 3周目<!--@variation:levels[3].collapse.both95--> | 2%<!--@variation:levels[3].repeats.background .0--> |
| 4 ながれる | ＋主題が1周に1か所ずつ変わる | 35%<!--@variation:levels[4].to10.ab .0--> | 17%<!--@variation:levels[4].all.ab .0--> | 2周目<!--@variation:levels[4].collapse.both95--> | 2%<!--@variation:levels[4].repeats.background .0--> |

- **強さ1は、同じ曲だが、くり返しに近い。** ほぼ全部の周が、前に鳴った周とほとんど同じ音色になる
- **強さ2は、両方の間を取れる。** 32周目まで1曲も外れず、くり返しは約半分に減る
- **強さ3が外れる原因は和音。** 強さ2に和音の変更だけを足すと、響きだけで見た当たりが100%から10%<!--@variation:why.rates.＋和音だけ.b--> に落ちる。調の変更だけなら98%<!--@variation:why.rates.＋調だけ.b .0-->、主題の強い変形だけなら100%<!--@variation:why.rates.＋主題の強い変形だけ.b--> のまま。旋律が主題を守っているので、両方を足した判定では94%にとどまる
- **強さ4は4周目<!--@variation:levels[4].collapse.both50-->で半分を切る。** ひと続きには聞こえても、最初の曲からは離れていく

別の24曲と、比べる相手を95曲<!--@variation:checks.rivals-->に増やした場合でも、結論は同じだった。

**読む時の注意**
- 強さ1と2は主題と和音を固定する設計なので、100%は当然に近い。ここから言えるのは「曲が入れ替わったようには変わらない」まで。心地よさは測っていない
- 主題の近さは譜面から取るので、耳より有利
- 24曲が全部当たっても、95%の信頼区間の下の端は約86%

## 3. 問い②：容量と生成時間

### 容量

| | gzip 後 | 縮めて gzip |
|---|---:|---:|
| 作曲・音色・演奏の3ファイル | **22.6KB**<!--@size:summary.codeKB.gzip .1--> | 14.1KB<!--@size:summary.codeKB.minGzip .1--> |

同じ音楽を音声ファイルで配ると、もっと大きくなる（Opus 64kbps）。

| 音声ファイルにした場合 | 大きさ | 自動作曲の何倍か |
|---|---:|---:|
| 1周だけをくり返す | 321KB<!--@size:summary.lap1.opus64kKB .0--> | 14倍<!--@size:summary.lap1.timesOpus64k--> |
| 8周ぶんの変奏 | 2,562KB<!--@size:summary.lap8.opus64kKB .0--> | 113倍<!--@size:summary.lap8.timesOpus64k--> |
| 動物ごとに分けた9本を1周 | 2,777KB<!--@size:summary.nineStems1.opus64kKB .0--> | 123倍<!--@size:summary.nineStems1.timesOpus64k--> |

代わりにメモリを使う。用意した波形は11.8MB<!--@time:memory.wavesMB .1 ±0.06-->になる。

### 時間

Chromium で3回測った中央値。「4倍遅い設定」は、遅い端末の代わりにブラウザの計算を4倍遅くしたもの。

| | ふつう | 4倍遅い設定 | 線 |
|---|---:|---:|---:|
| 1周の作曲（2回目から先） | 0.16ミリ秒<!--@time:line.compose.chromium.warmMs.med .2--> | 0.68ミリ秒<!--@time:line.compose.chromium4x.warmMs.med .2--> | 5 |
| 1周の作曲（ページを開いて最初の1回） | 3.9ミリ秒<!--@time:line.compose.chromium.firstMs.med .1--> | **15.5ミリ秒**<!--@time:line.compose.chromium4x.firstMs.med .1--> | 5 |
| タップから最初の音の予約まで | 28ミリ秒<!--@time:line.firstSound.chromium.tapAfterReady.med .0--> | 45ミリ秒<!--@time:line.firstSound.chromium4x.tapAfterReady.med .0--> | 1000 |
| 全部の波形ができるまで | 0.54秒<!--@time:chromium.flow.bakeSlice4_tapAfterReady.bakeAll.med ÷1000 .2--> | 1.43秒<!--@time:chromium4x.flow.bakeSlice4_tapAfterReady.bakeAll.med ÷1000 .2--> | – |

- **最初の1回だけは線を超えることがある。** ふつうの設定でも、遅い方から5%の所は21ミリ秒<!--@time:line.compose.chromium.firstMs.p95 .0-->。1曲に1回だけで、最初のタップの直後に起きる。演奏は0.32秒先まで予約するので、音は途切れない
- 波形は、始まりの画面を見ている間に数ミリ秒ずつ作る。できる前にさわっても、その音だけ先に作って鳴らす

## 4. 問い③：動物が増えて音が重なる場面

同時発音数は3曲×3周の平均。「計算」は、音の計算に使った時間が実時間の何%か。

| 動物 | 同時発音数（平均） | 最大 | 1秒の音の数 | 計算 |
|---:|---:|---:|---:|---:|
| 1匹 | 3.1<!--@voices:summary.musicOnly.1.mean .1--> | 7<!--@voices:summary.musicOnly.1.max--> | 2.6<!--@voices:summary.musicOnly.1.notesPerSec .1--> | 2.3%<!--@voices:summary.cost.byN.1.cpuPct .1--> |
| 3匹 | 4.9<!--@voices:summary.musicOnly.3.mean .1--> | 10<!--@voices:summary.musicOnly.3.max--> | 5.2<!--@voices:summary.musicOnly.3.notesPerSec .1--> | 2.4%<!--@voices:summary.cost.byN.3.cpuPct .1--> |
| 5匹 | 13.4<!--@voices:summary.musicOnly.5.mean .1--> | 23<!--@voices:summary.musicOnly.5.max--> | 10.5<!--@voices:summary.musicOnly.5.notesPerSec .1--> | 2.8%<!--@voices:summary.cost.byN.5.cpuPct .1--> |
| 7匹 | 14.6<!--@voices:summary.musicOnly.7.mean .1--> | 25<!--@voices:summary.musicOnly.7.max--> | 15.0<!--@voices:summary.musicOnly.7.notesPerSec .1--> | 3.0%<!--@voices:summary.cost.byN.7.cpuPct .1--> |
| 9匹 | 16.3<!--@voices:summary.musicOnly.9.mean .1--> | 28<!--@voices:summary.musicOnly.9.max--> | 16.0<!--@voices:summary.musicOnly.9.notesPerSec .1--> | 3.0%<!--@voices:summary.cost.byN.9.cpuPct .1--> |
| 9匹＋毎秒15回の連打 | 37.4<!--@voices:summary.withTaps.tap15.9.mean .1--> | 53<!--@voices:summary.withTaps.tap15.9.max--> | – | 4.2%<!--@voices:summary.cost.byN.9_tap15.cpuPct .1--> |

- **発音数は5倍になっても、計算はほとんど増えない。** 計算の大半は、音の数に関係なくかかる響き（残響）の分。これだけで2.1%<!--@voices:summary.cost.reverbCpuPct .1-->ある
- **発音数を増やすのは、動物の数より楽器の種類。** 余韻の長いハープ（4匹目）と、3つの音を重ねるアコーディオン（5匹目）で大きく増える
- **上限は64（うち、さわった音は26）。** 効くのは、さわった音の26の方だけ。連鎖も入れた毎秒15回の連打では、同時に最大62<!--@voices:summary.realPath9.tap15_game.max .0-->で全体の上限に届かないが、さわった音の約9割は早めに消える。それでも本来の長さの67%<!--@voices:summary.realPath9.tap15_game.playedAtCut ×100 .0-->（平均）まで鳴る。曲の音は1つも消えない
- **手では出せない毎秒60回の連打**では、上限なしだと最大123<!--@voices:cap0.tap60.free.voices.max-->、上限ありだと64<!--@voices:cap0.tap60.capped.voices.max-->で止まる
- **波形を先に作る方式が効いた。** Ditty と同じ考え方で、鳴らすたびに音を組み立てると、9匹の計算は9.0%<!--@voices:summary.osc.byN.9.osc.cpuPct .1-->になる。同じ条件で、先に作る方式は3.1%<!--@voices:summary.osc.byN.9.baked.cpuPct .1-->
- 音量は、9匹で−18.3 LUFS<!--@voices:summary.loud.music.9.lufs .1-->。1匹の−21.0<!--@voices:summary.loud.music.1.lufs .1-->から少しだけ大きくなる

## 5. ゲームとしての確認

- **自動操作**：11通りの遊び方をまねて動かした（`results/play.json`）。何もさわらない「放置」を除く10通りが、2回目の音楽会まで進んだ。エラーと、数の食いちがいは0。1回の音楽会は、1秒に1回さわって約3分、8秒に1回で約8.5分
- **指の入力**：112項目のうち107が合格（`results/touch.json`、直す前の版）
- **音の始まりと中断**：iOS の決まりを写した条件などで、16項目が全部合格（`results/unlock.json`）
- 測定で見つかった不具合のうち、次の6つは直した：手を置いたままだと進まない／空や木だけをさわると進まない／動物が重なって着く／のぞく動物の顔がしげみに隠れる／縦向きのタップで始まる／音の中断で時計が飛ぶ

静止画は `shots/` に9枚ある。

## 6. 確かめていないこと

- **人の耳で聴いていない。** 「同じ曲に感じるか」「心地よいか」「飽きないか」は、計算では決まらない
- **iPad の実機で動かしていない。** 音の計算の割合や描画のなめらかさは、この検証機（Linux の Chromium）の値。GPU がなく、描画のなめらかさは評価できなかった
- **独立した監査は行っていない。** ものさし（`critique/RUBRIC.md`）は作ったが、所有者の優先度判定に従って仕上げを先にした
- 直したあとの版で測り直したのは、自動操作と静止画だけ。指の入力と見やすさの結果は、直す前の版のもの

## 7. 既知の制限（直していない）

| 内容 | 直し方の案 |
|---|---|
| iPadOS 16 より古いと、うさぎなど6匹が描かれない。14.5 より古いと始まらない | 古い書き方に置きかえる（`measure/compat.mjs` の `FIX`） |
| 動物をしげみの裏で離すと、体が隠れることがある | 離した時に手前へずらす |
| 背の高い動物の端（しかの角など）は、さわっても鳴らない所がある | 当たりを絵の形に合わせる |
| 秋と冬の夜は、葉と似た色の灯りが見分けにくい | 夜の葉を少し暗くし、灯りの後ろに影を敷く |
| 奥の花とすずらんは、さわれる範囲が15ミリより小さい | 範囲を広げる |
| 和音の選び方の重み（6:3:1 と 6:4）が Ditty と同じ数値 | 別の値にして、問い①を測り直す |

## 8. 測り直し方

```
node measure/all.mjs                     測定の一覧と目安の時間
node measure/variation.mjs               問い①
node measure/size.mjs                    問い②の容量
node measure/time.mjs                    問い②の時間
node measure/voices.mjs                  問い③
node measure/check.mjs                   この文書の数字が results/ と合うかを確かめる
```

3つの問いの数字は、すべて同じ版の音楽で測った（sha256 の先頭：compose `c1c0d6ea8583`、tone `e2d91ca76c07`、music `ab1df08ab82e`）。
