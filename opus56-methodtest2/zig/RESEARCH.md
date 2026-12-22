# RESEARCH — 使った資料と、それを何に使ったか

調査方法について先に正直に書きます。この Cloud 環境のネットワークは許可制で、下の外部ページの多くは**本文を直接開けませんでした**(pmc.ncbi.nlm.nih.gov、atmos.uw.edu、science.howstuffworks.com、gi.alaska.edu は名前解決で失敗)。
そのため各項目に確認の度合いを付けます。

- **[実見]** … リポジトリ内にあり、画像そのものを見て比較した
- **[検索]** … 検索結果の要約で内容を確認した。本文は未読
- **[知識]** … 実装者(AI)の既有知識で実装した。今回、出典の本文とは照合していない

## 1. 原画ベンチマーク [実見]

| 資料 | 読み取ったこと | 使った所 |
|---|---|---|
| `opus56-icepalace/reference/benchmark_hall.jpg` | 雪壁の細かい鱗状の削り跡、尖頭アーチの中の組紐、柱頭の歯飾り、青緑に透ける厚い氷、白く光る氷煉瓦の大壁(段ごとに明るさが違い、目地は細く暗い。窓は画面で一番明るい) | `arch.zig` の `archWall`/`Knot`/`snowRelief`、`mats.zig` の `.snow` と `.brick`、奥の大窓 |
| `opus56-icepalace/reference/benchmark_unicorn.jpg` | 白く曇った伏せ姿のユニコーン、彫り残した岩状の座、その下の透明で青い氷塊 | `sculpt.zig` の `unicorn`/`rock`/`pedestal`。曇った彫刻と澄んだ台座の対比 |

原画は比較のためだけに見ており、画素を取り込んだ所はありません。

## 2. 氷

- 可視域の氷の吸収は短波長ほど小さく、赤が先に失われるので厚い氷は青い。Warren & Brandt (2008) の光学定数表、可視域は Warren, Brandt & Grenfell (2006) に基づく。[検索]
  <https://atmos.uw.edu/ice_optical_constants/> ・ <https://www.doi.org/10.1364/AO.45.005320> ・ <https://tc.copernicus.org/articles/10/2655/2016/>(Picard ら 2016。青側の値は不確かさが大きいとの指摘)
  - **作品での扱い**: 実測値そのものは使っていません。純氷の吸収は 1m 程度の厚みではごく弱く、そのままでは台座がほぼ無色になります。`palette.zig` の `ice_through`(60cm でこの色になる)から吸収係数を comptime で逆算し、**色の順序(赤が先に消える)は物理に従い、強さは絵のために誇張**しています。
- 氷像の白さは表面の細かな傷と内部の気泡の散乱、澄んだ氷は水を循環させ気泡を逃がして凍らせたもの。火で炙ると表層が溶け、曇りが透明に戻る。[検索]
  <https://science.howstuffworks.com/innovation/everyday-innovations/ice-sculpting.htm> ・ <https://gi.alaska.edu/alaska-science-forum/principles-growing-clear-ice> ・ <https://www.wikipedia.org/wiki/Ice_carving>
  - **作品での扱い**: この事実がそのまま「触れて溶ける」表現の核です。彫刻に溶けの度合い(`melt`)を焼き込み、乾いた所は霜(拡散+散乱)、溶けた所は粗さ 0 の澄んだ氷へ連続的に移します。

## 3. 人物

- 顔面計測は Farkas の計測体系(内眼角幅、眼裂長、鼻幅、口幅など)の枠組みで寸法を決めた。[知識] 検索では原典の女性平均値(mm)を確認できず、比率の表だけが見つかりました(外眼角間距離に対し、眼 約0.32、鼻 約0.42、口 約0.59。母集団は要約からは不明)。[検索]
  <https://pmc.ncbi.nlm.nih.gov/articles/PMC4841054/table/Tab2> ・ <https://pmc.ncbi.nlm.nih.gov/articles/PMC9029890>
  - **作品での扱い**: 目の寸法は実寸から外さない(拡大して「大きな目」にしない)ことを原則にし、まぶたの開き・虹彩の見え方・まつ毛で印象を作っています。
- 肌: 皮下散乱はランダムウォーク法。[知識]
- 髪: Chiang, Bitterli, Tappan, Burley (2016)「A Practical and Controllable Hair and Fur Model for Production Path Tracing」, CGF 35, 275–283。高次の内部反射を 1 ローブにまとめ、方位方向の粗さにロジスティック分布を使う。[検索]
  <https://diglib.eg.org/handle/10.1111/cgf12830> ・ <https://disneyanimation.com/publications/a-practical-and-controllable-hair-and-fur-model-for-production-path-tracing>

## 4. ユニコーン・白鳥

- 馬の頭: 頬骨弓から前へ続く稜(facial crest)が目立つ、眼窩は完全な骨の輪、鼻孔は腹側が本物。[検索]
  <https://open.lib.umn.edu/largeanimalanatomy/chapter/neck-head/>
  - 稜は `uhead` の頬の線、眼窩はまぶたの彫りに反映。伏せ姿の脚の畳み方は検索で資料が得られず、原画ベンチマークの姿勢と [知識] によります。
- 白鳥の首・翼の形は [知識]。

## 5. 描画

- 粗い誘電体: Walter, Marschner, Li, Torrance (2007)「Microfacet Models for Refraction through Rough Surfaces」(GGX の導入)。[検索]
  <https://www.cs.cornell.edu/~srm/publications/EGSR07-btdf.html>
- 雑音除去: Bitterli ら (2016)「Nonlinearly Weighted First-order Regression for Denoising Monte Carlo Renderings」, CGF 35(4), 107–117。特徴量は当てはめにだけ使い、重みは画素の色から決める。[検索] 実装はこの考え方に沿った簡略版で、協調フィルタや帯域の自動選択の細部は原論文どおりではありません。
  <https://www.cs.dartmouth.edu/~wjarosz/publications/bitterli16nonlinearly.html>
- トーンマップ: AgX(Troy Sobotka)の考え方に沿った曲線。Blender 4 系の AgX とは一致しない。[検索]
  <https://github.com/EaryChow/AgX>
- 色空間: OKLab / OKLCH(Björn Ottosson, 2020)。[検索]
  <https://en.wikipedia.org/wiki/Oklab_color_space>

## 6. Zig

- 言語仕様 <https://ziglang.org/documentation/master>(comptime、`@setEvalBranchQuota`、`@Vector`、`@embedFile`)。[検索]
- comptime の速度・メモリの数字はすべて**この環境での実測**で、METHOD.md に条件つきで載せています。

## 7. 使っていないもの

写真素材・テクスチャ画像・配布 3D モデル・人体メッシュ・HDRI は使っていません。形・色・模様はすべてソースの式と制御点から作っています。
