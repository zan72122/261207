# RESEARCH — 実物資料と、作品への使い方

「何を調べ、どの数字をどこに使ったか」を残す。数字は出典の範囲内で使い、資料が見つからず想像で補った所は **想像** と明記する。

## 1. 参照画像（リポジトリ内）

| 画像 | 読み取ったこと | 使った場所 |
|---|---|---|
| `opus56-icepalace/reference/benchmark_hall.jpg` | 青緑に沈む影と、右から白く飛ぶ氷レンガの壁。組紐模様の尖頭アーチ。雪床には熊手の筋、雪壁には匙で削ったような浅い凹み | `hall.rs`（組紐・レンガ窓・雪床）、`ice.rs`（`snow_wall` / `snow_floor`） |
| `opus56-icepalace/reference/benchmark_unicorn.jpg` | 切り出した氷塊を積んだ柱（水平の継ぎ目、縦の流れ筋）。白い雪氷のユニコーンが、下半分だけ澄んだ青い氷の台座に伏せる。奥は逆光の氷レンガ窓 | `unicorn.rs`、`ice.rs`（`unicorn_mat` / `pedestal`）、`hall.rs`（`column`） |

## 2. 氷の建築

- 氷塊の寸法: 川から切り出す塊は最大約2t、柱に使う塊は 40×40×220cm・約324kg。
  - Icehotel「About」 https://www.icehotel.com/about-icehotel
  - Icehotel「Harvest time」 https://www.icehotel.com/harvest-time-swedens-30th-icehotel
  - Wikipedia “Icehotel (Jukkasjärvi)” https://en.wikipedia.org/wiki/Icehotel_(Jukkasj%C3%A4rvi)
  - Smithsonian Magazine の Icehotel 記事
  - → 柱の幅と、水平の継ぎ目の間隔に使用。
- 躯体は氷ではなく雪と氷の混合物「snice」を型枠に吹き付けて作る（同上）。
  - → 壁と天井は屈折体にせず、散乱の強い雪の材質にした。氷にするのは柱・縁・窓・彫刻だけ。

## 3. 氷の色

- 可視域では青〜紫の吸収が最小で、赤に向かって急に増える。厚い氷ほど青いのはこのため。
  - Warren & Brandt (2008) の光学定数表 https://atmos.washington.edu/ice_optical_constants/
  - Warren (2019) “Optical properties of ice and snow” https://pmc.ncbi.nlm.nih.gov/articles/PMC6501920/
  - → 屈折率 1.31。色は表面に塗らず「厚さ d を通ったときに見える色」を OKLCH で指定し、そこから吸収係数を逆算（`color::absorb`）。薄い所は白く、厚い所だけ青くなる。
- 気泡の多い氷は散乱で白く濁る（同上の総説）。
  - → 媒質ごとに濁りの分布（芯が白く、外が澄む）を与え、デルタ追跡で散乱させた。

## 4. 顔

- 女性の瞼裂幅 27〜30mm、内眼角間 32.8〜39mm、瞼裂高 8.5〜10.3mm。日本人若年女性で 28.7mm / 39.2mm の報告。
  - PMC9029890 / PMC3482776 / PMC10371930 / PMC8783922 / PMC4200424 / PMC5586704（いずれも https://pmc.ncbi.nlm.nih.gov/articles/ 以下）
  - 『人類学雑誌』56-4 https://www.jstage.jst.go.jp/article/jsma1939/56/4/56_4_393
  - → 目の寸法は実測の範囲内に収めた。「大きすぎる目」を避けるための物差し。
- まつ毛: 上 90〜160本・7〜8mm、下 75〜80本・5〜6mm。
  - NCBI Bookshelf NBK537278 https://www.ncbi.nlm.nih.gov/books/NBK537278/
  - Wikipedia “Eyelash” https://en.wikipedia.org/wiki/Eyelash
  - PMC6147748
  - → 本数と長さをこの範囲で1本ずつ生やした（`face.rs::lashes`）。
- 肌: 表面反射（IOR 1.4 前後）＋内部散乱。赤い光ほど深く潜る。
  - Chiang, Kutz, Burley (2016) “Practical and Controllable Subsurface Scattering for Production Path Tracing”（見た目の色→単一散乱アルベドの式）
  - → `path.rs::walk_skin`。

## 5. 髪

- Chiang, Bitterli, Tappan, Burley (2016) “A Practical and Controllable Hair and Fur Model for Production Path Tracing”
  - → 1本ごとに R / TT / TRT の3経路を持つ散乱。`bsdf.rs::Hair`。
- 太さは実物の毛髪（直径およそ 0.05〜0.1mm）に合わせ、半径 0.040〜0.058mm で生やした。

## 6. 馬の比率（ユニコーン）

- 体長は頭の約2.5倍、き甲の高さも約2.5倍。首は体長の約1/3。
  - University of Minnesota Extension “Conformation of the horse” https://extension.umn.edu/
  - University of Georgia Extension B1400
  - PMC10367726
  - → `unicorn.rs` の骨格寸法。
- 伏せた姿勢の寸法資料は見つからなかった。脚のたたみ方は参照写真に合わせた **想像**。角・巻き毛のたてがみも **想像**。

## 7. 春の花

形の特徴は一般的な植物の知識に基づく。寸法は実物のおよその大きさで、測定資料には当たっていない（**想像を含む**）。
- スノードロップ: 外花被3枚が内花被3枚を囲み、内側の先に緑の斑。
- クロッカス: 6枚の花被が杯形。葉の中央に白い筋。
- アネモネ: 茎の途中に切れ込んだ総苞、濃い色の芯。
- プリムラ: ちりめん状の葉のロゼット、花の中心に黄色い目。

## 8. 描画の方法

式の出どころの一覧。論文そのものは今回開いておらず、既に知っている式を実装して単体テスト（エネルギー保存・一様性など）で確かめた。4章の Chiang (SSS)、5章の Chiang (髪) も同じ。

- Möller & Trumbore (1997) 三角形交差／Owen (1995) の撹拌 Sobol 列／Veach (1997) 多重重点的標本化
- Heitz (2018) “Sampling the GGX Distribution of Visible Normals”（鏡面の標本化）
- Woodcock 他 (1965) デルタ追跡（濁った氷）
- Jensen (1996) フォトンマップ（太陽の集光だけに使用）
- Müller 他 (2007) Position Based Dynamics／Macklin 他 (2016) XPBD（布と髪の芯）
- Ottosson (2020) OKLab / OKLCH https://bottosson.github.io/posts/oklab/

## 9. 外部データ

- 人物の基礎形状: MakeHuman / MPFB2 の CC0 データ（PyPI `anny` 0.6.2 に同梱のもの。Face Units pack は Mika Suominen 作、CC0）。`data/makehuman_cc0/`。第1ラウンド C++ 版と同じ条件。
- それ以外の形・柄・材質・光は、すべてこのリポジトリの Rust コードで生成。写真や既製テクスチャは使っていない。
