# 本物の録音との照らし合わせ（担当 A11）

問い1「物の種類ごとに『らしい音』を作り分けられるか」に、耳の代わりの測定で答える。**録音はこのリポジトリにもゲームにも入れていない。** 残したのは、出どころ・許諾・特徴の数値だけ。

## 録音の出どころ
| 出どころ | 素材 | 許諾 |
|---|---|---|
| [VCSL](https://github.com/sgossner/VCSL)（Versilian Community Sample Library） | 木・金属・太鼓・豆 | CC0 |
| [ESC-50](https://github.com/karolpiczak/ESC-50) の water_drops 40本 | 水 | 全体は CC BY-NC 3.0。1本ごとの許諾（CC0・CC BY・CC BY-NC）と作者は `refs.json` に記録 |
| [Dirt-Samples](https://github.com/tidalcycles/Dirt-Samples) の glasstap・bottle・bubble | ガラス・水 | README に許諾の記載なし。測るだけに使い、配らない |
@@COMMONS@@
1本ごとの一覧は `refs.json`（出どころ・許諾・切り出した位置・特徴の数値）。

## やり方
1. `render.mjs`：いまの `js/snd/material.js` と `core.js` で、素材 × 高さ（walk の全段）× 強さ4つ × 種2つ、と連打中の音（短く・やわらかく）を1音ずつ書き出す。残響も出口の曲線も、ゲームと同じ
2. `features.py`：録音にも作った音にも同じ処理。前後の無音を切り、山を1にそろえ、1.5秒までを見て、32個の特徴にする
3. `refs.py`：録音を ffmpeg で読み、特徴に直す。水は1本に何滴も入っているので、立ち上がりで切り出す（強い順に4つまで）
4. `judge.py split`：出どころ（楽器・録音した人）ごとに、名前の順で1つおきに**調整用**と**検査用**へ。`split.json` に固定
5. `judge.py tune`：調整用だけの要約 → `results/ref_tune.json`。判定の方法（線形判別、しぼり0.3、特徴10個）もここで決め、以後は変えない
6. `judge.py final`：(a)(b) と、録音だけでの正解率（判定の力）→ `results/likeness.json`

```
T=<使い捨て置き場>
tools/slot.sh node measure/ref/render.mjs $T/syn
python3 -I -B measure/ref/refs.py $T <VCSLの一覧.json> [追加の一覧.json …]
python3 -I -B measure/ref/judge.py final $T
```

## この測定の限界
- 人の耳ではない。「本物の録音の近くに入るか」を見るだけで、「気持ちよいか」「5歳児に木と聞こえるか」は分からない
- 録音の出どころが少なく、録音どうしでも当たらないことがある。**(b) は必ず `likeness.json` の「線引きの力」と並べて読む**
- 録音は、部屋の響き・マイクの距離・雑音・切り方もちがう。素材のちがいと録り方のちがいを、分けきれていない
- 木の録音は楽器（クラベス・木琴など）で、積み木を机に当てた音ではない
- (a) は、作った音どうしのばらつきが小さいので、もともと高く出る。人が聞き分けられる証拠にはならない
