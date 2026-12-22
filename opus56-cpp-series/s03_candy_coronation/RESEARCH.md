# RESEARCH — 参照した資料と、そこから何を決めたか

資料は「目で見て比べる」「数値の当たりを付ける」ためだけに使いました。**写真・画像はプログラムに一切読み込ませておらず、リポジトリにも置いていません。**

## 1. 実物写真（Open Images Dataset V7 経由、いずれも Flickr・CC BY 2.0）

Wikimedia・Flickr・Unsplash はこの制作環境のネットワーク設定で直接開けなかったため、Google の [Open Images](https://storage.googleapis.com/openimages/web/index.html) の配布画像を拡大して観察しました。作者名とページは同データセットの公式メタデータ（`image_ids_and_rotation.csv`）で確認しています。

| 見た物 | 作者 / ページ | 観察したこと | 反映先 |
|---|---|---|---|
| グミベア（逆光） | [Gabriel S. Delgado C.](https://www.flickr.com/photos/neogabox/2742308468) | 逆光では縁より**芯が光る**。色は厚い所ほど濃く、ハイライトは小さく鋭い。床に色の付いた光が落ちる | `gRed` ほか 6 色のグミ：表面の霜は 7%、内部は前方散乱の強いゲル。太陽フォトンマップで床に色光 |
| 綿あめ | [Patrik Jones](https://www.flickr.com/photos/laprimadonna/4551207562)、[Almendra Cohen](https://www.flickr.com/photos/fresafragolafraise/5149142423) | 雲のような塊ではなく、**巻き取られた層**と毛羽。輪郭は半透明の筋になる | `clouds.cpp`：塊の距離場に沿って引き伸ばした筋状ノイズで密度を削る |
| ボンボンショコラ | [Arnold Gatilao](https://www.flickr.com/photos/arndog/7100602903)、[Sarah Altamimi](https://www.flickr.com/photos/kbriya2_3shi8h/5266885373) | 艶は鏡面ではなく「幅の広い柔らかい反射＋細い芯」。表面にごく浅いうねり。飾り線は細く盛り上がる | `choc*`：蝋質の地＋カカオバターの透明層の二層反射、`candy.cpp` のドリズル |
| ケーキを垂れるチョコレート | [Arnold Gatilao](https://www.flickr.com/photos/arndog/1396058738) | 垂れは**長さがまちまち**で、先端が丸く太り、根元同士は弧でつながる | `sweets.h` の `DripRow` / `glazeThick`（段・柱頭・柱の垂れ全部に使用） |
| チョコレートシロップ | [Katie Taylor](https://www.flickr.com/photos/66252478@N02/6956184981) | 溜まりの縁に丸い盛り上がりがあり、縁だけ細く光る | `ganache` の縁の断面 |
| グレーズドーナツ | [Elsie Hui](https://www.flickr.com/photos/elsiehui/15419244658) | 砂糖衣は半透明で、下地の色を拾う | ゼリーの絨毯（下に桃色の砂糖衣を敷いて透かす） |

顔とまつ毛・冠の一般的な見え方を確かめるため、同データセットの一覧画像（まつ毛・ティアラの分類）も眺めました。特定の人物を似せる目的では使っていません。

## 2. 文献・Web

検索結果の要約から数値や事実を拾いました。全文を精読したものではありません。

| 知りたかったこと | 出典 | 使い方 |
|---|---|---|
| 引き飴の艶はどう出るか | [so good magazine：Paco Torreblanca の解説](https://www.sogoodmagazine.com/pastry-blog/pastry-chef-articles/types-decorative-sugar-their-cooking-processes-paco-torreblanca/)（75〜80 °C で 20〜30 回折り畳むと艶が出る） | 冠の表面に、引いた方向へ伸びるごく浅い筋を付けた |
| 引き飴のサテン光沢、吹き飴 | [Escoffier：Sugar Sculpting Explained](https://www.escoffier.edu/blog/baking-pastry/sugar-sculpting-explained/)、[bake magazine：pulled sugar](https://www.bakemag.com/articles/206-pulled-sugar-recipe)（空気の層が光沢を生む。150〜157 °C まで煮る） | ステッキとアーチは、筋方向に反射が伸びる異方性の艶＋透明層 |
| 飴はなぜ垂れるか | [硬い飴の結晶化と吸湿の総説（PMC11214042）](https://pmc.ncbi.nlm.nih.gov/articles/PMC11214042/)、[METU の研究](https://open.metu.edu.tr/bitstream/handle/11511/111091/J%20Sci%20Food%20Agric%20-%202024%20-%20Kuzu%20-%20Investigating%20the%20crystallinity%20of%20hard%20candies%20prepared%20and%20stored%20at%20different.pdf)（飴はガラス状の非晶質で、空気中の水分を吸ってべたつく） | 「冠は割れるのではなく、**しずしずと軟らかくなって糸を引く**」という溶け方に決めた |
| チョコレートの艶 | [Nature Communications 2021（PMC8408162）](https://pmc.ncbi.nlm.nih.gov/articles/PMC8408162)（カカオバターの V 型結晶が艶と質感を決める） | 「調温に成功した」艶として、くすみのない透明層を採用 |
| 綿あめの糸の太さ | [Physics World](https://physicsworld.com/?p=96169)（約 50 µm、髪の毛ほど） | マントの綿あめの縁取りは、太さ 0.17 mm の巻き毛を 1 本ずつ生成（実物より太い。遠目に消えないための誇張） |
| 目の寸法 | 女性の眼裂の横幅は約 29〜30 mm、縦は約 9〜11.6 mm（[PMC3562989](https://pmc.ncbi.nlm.nih.gov/articles/PMC3562989)・[PMC10371930](https://pmc.ncbi.nlm.nih.gov/articles/PMC10371930) などを含む検索結果の要約） | `faceMetrics()` が造形のたびに mm で実測し、目の幅 29.6 mm に合わせた |
| OKLCH の変換式 | [colour-science の Oklab 実装](https://github.com/colour-science/colour/blob/develop/colour/models/oklab.py)（Björn Ottosson の定義に基づく） | `core.h` の `oklch()`、現像、色の検査 |

飴の屈折率 1.50 は一般的な糖ガラスの目安として置いた値で、出典を見つけられませんでした。

## 3. 実装の土台にした理論

レンダラーは手法比較テスト（C++ 担当）の自作実装を引き継いでいます。基礎になっている公開手法は次のとおりです。

- 多重重点サンプリング（Veach）、マイクロファセット反射 GGX と可視法線サンプリング（Heitz）、毛髪 BSDF（Chiang ほか 2016）、ランダムウォーク SSS、デルタ追跡、フォトンマップ（Jensen）、位置ベースの布（PBD、Müller ほか）と細かい時間刻み（Macklin ほか）、Catmull-Clark 細分割、Surface Nets。
- 今回追加した雲の多重散乱では、4 回目以降の散乱を「等方散乱＋弱めた密度」に置き換える相似則の近似を使っています。
