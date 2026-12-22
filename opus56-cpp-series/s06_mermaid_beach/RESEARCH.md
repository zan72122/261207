# RESEARCH — 参照した資料と、絵に反映した点

写真は「見て比べる」ためだけに使いました。リポジトリにも画像にも、写真のデータは一切入っていません(貼り込み・転写・テクスチャ利用なし)。

## 1. 実写(Open Images V5 / 2018_04、いずれも CC BY 2.0)

入手元は `https://open-images-dataset.s3.amazonaws.com/{split}/{ID}.jpg`。作者名と題名は、データセットに付属する CSV の記載どおりです。

### 夕日の海・空・浜
| ID | 作者 / 題名 | 元ページ | 見た点 |
|---|---|---|---|
| e94a43262298624a | nedim chaabene / Wreck | https://www.flickr.com/photos/124075341@N03/14512903035 | 金色の帯は水平線の近くだけ。日陰の砂は冷たい色 |
| 443fcc2bb694bf59 | SuperCar-RoadTrip.fr / Cap Ferret - Arcachon | https://www.flickr.com/photos/xavier33300/11257362403 | 橙→桃→青への移り変わりの速さ |
| aef1488bedfc51c4 | Markus Spiske / beach life | https://www.flickr.com/photos/markusspiske/14418012343 | 日陰の砂がはっきり青紫 |
| 81c1ff3ca3cc8878 | Ismail Rahmat Batubara / Siluet Pemancing | https://www.flickr.com/photos/liamsismile/3666728843 | 逆光での明暗差 |
| 731ce2ec3c74ecd8 | Sankara Subramanian / The safe beach stretch | https://www.flickr.com/photos/sankaracs/4989239439 | 打ち上げ波の縁の葉形、濡れ砂との境 |
| 8fa5ad9fc2178522 | Josh Grenier / Longboat Key | https://www.flickr.com/photos/jdg32373/7508685426 | 砕けた泡の粒立ち |
| 03e3be44dddc6389 | Henry Zbyszynski / Nothing rehearsed | https://www.flickr.com/photos/hankzby/5628418657 | 横に長くつながる砕け波、濡れ砂の映り込み |
| ffad3bc70c7f51f8 | yonel alberto campos gamonal / Playa Máncora | https://www.flickr.com/photos/yonelcampos/4605590214 | 浅瀬の波の間隔 |

### 逆光の髪・顔・目元
| ID | 作者 / 題名 | 元ページ | 見た点 |
|---|---|---|---|
| 3f4d1342c84892f8 | Mathias Miranda / Horizonte 1 | https://www.flickr.com/photos/mathiasmiranda/12272221216 | 縁だけ光る髪、細い遊び毛 |
| 1fa97cc1ed206edb | Steven Leonti / Riviera Nayarit | https://www.flickr.com/photos/stevenleonti/5883915318 | 海風で流れる髪 |
| 975bf54ff600f4a1 | Bernardo Chang / IMG_4788 edit | https://www.flickr.com/photos/negative13/4826186134 | まつ毛の束と向き |
| 4784696629bd9345 | David Levine / Catchlights | https://www.flickr.com/photos/daveemma/5934761139 | 虹彩の模様と映り込みの位置 |
| 2b0da6db4ee3bfd6 | Mark A. Vargas / Captivating Bruna | https://www.flickr.com/photos/15038907@N00/239330354 | 二重の折り目の幅 |
| d5ef029d95e19bcc | Canon in 2D / Knowing | https://www.flickr.com/photos/16462767@N00/5830551182 | 目頭の肉の大きさ |
| 5f9083587b8fd3d6 | Nguyen Huu Quan / Ngọc Misa | https://www.flickr.com/photos/lamour02/4371600001 | まぶたの赤みの弱さ |
| 0f324c0043211197 | Guilherme Yagui / Untitled | https://www.flickr.com/photos/yagui7/6825110486 | 虹彩がまぶたに隠れる量 |
| 6a3336ec45a6cb2c | Marina Montoya / Lizbeth. | https://www.flickr.com/photos/pinkmarina/3994300216 | 眉頭の薄れ方、毛の向き |

### 魚・鰭・浜の生き物
| ID | 作者 / 題名 | 元ページ | 見た点 |
|---|---|---|---|
| 26610e4eb829732e | MarinoCarlos / Pez escorpión | https://www.flickr.com/photos/marino/229346553/ | 放射状の鰭条と半透明の膜 |
| fa971de71591f071 | Erwin Soo / At S.E.A. Aquarium | https://www.flickr.com/photos/erwin_soo/8667776354 | 鰭の縁の薄さ |
| f54a81df46ae0d9a | Chris Williamson / Yellow Striped Tropical Fish | https://www.flickr.com/photos/chriswsn/3336646085 | 鱗の瓦状の重なり、明るい縁 |
| aa95bc50c70b130e | Peter F. / Fresh Fish | https://www.flickr.com/photos/peterfuchs/4043868862 | 濡れた鱗の強い照り |
| baa602988123bb00 | James Emery / Starfish_0012 | https://www.flickr.com/photos/emeryjl/3013001348 | ヒトデの腕の付け根、白い先端と縁、粒 |

## 2. 文献

ウェブ検索で見つけ、要旨や抜粋の範囲で確認したものです(全文は精読していません)。

| 主題 | 出典 | 反映した点 |
|---|---|---|
| 鱗の虹色(グアニン結晶の多層膜) | https://pmc.ncbi.nlm.nih.gov/articles/PMC4345507 、https://www.nature.com/articles/s41598-018-34866-x 、https://pubmed.ncbi.nlm.nih.gov/25339688/ 、https://cris.bgu.ac.il/en/publications/koi-fish-scale-iridophore-cells-orient-guanine-crystals-to-maximi-2/ | 色素ではなく干渉の色。斜めから見るほど短い波長へ移る式 λ=λ0√(1−sin²θ/n²) を材質に入れた(実効屈折率 1.50 は、結晶の約1.83と細胞質の間を取った自分の設定) |
| 濡れた砂が暗くなる理由 | Lekner & Dorf 1988 https://opg.optica.org/abstract.cfm?URI=ao-27-7-1278 、https://www.wgtn.ac.nz/scps/staff/pdf/darkerwhenwet.pdf | 濡れた砂は下地を暗くし、上に屈折率1.333の水膜を重ねた |
| 波の泡が消えていく様子 | https://data-ww3.ifremer.fr/BIB/Callaghan_etal_JGR2012.pdf 、https://www.arxiv.org/abs/2506.18049 | 泡の量が前縁から離れるほど指数的に減るようにした |
| 目の横幅・縦幅 | https://pubmed.ncbi.nlm.nih.gov/10365046/ 、https://pmc.ncbi.nlm.nih.gov/articles/PMC10371930 | 下の表 |
| 人魚姫像(脚と尾の折衷) | https://en.wikipedia.org/wiki/The_Little_Mermaid_(statue) | 脚の形を残したまま尾へ移す構成。足首の小さな鰭は検索では確認できず、自分の知識によるもの |

泡のレース模様と、濡れ砂の鏡面反射は、適切な文献を見つけられませんでした。写真の観察と一般的な光学(フレネル反射)で組み立てています。

## 3. 顔の実測比較(`./build/mermaid --shot headF --metrics`)

| 項目 | 資料の値 | この像 | 判断 |
|---|---|---|---|
| 眼裂の横幅 | 約23〜30 mm(研究で差がある) | 28.9 mm | 実在する範囲の上限付近。物語の王女として少し大きめに |
| 眼裂の縦幅 | 女性で約8.5〜8.7 mm | 10.4 mm | 目を見開いて尾を見つめる表情のため、意図的に大きい |
| 虹彩の直径/眼裂の横幅 | 約0.40 | 約0.45 | 同上 |
| 眼軸のずれ(κ角) | 数度、外向き | 4.5° | 入れないと寄り目に見えた |

虹彩の比とκ角の目安は一般的な知識によるもので、個別の文献は確認していません。

## 4. 使用した部品とライセンス

| 部品 | ライセンス | 用途 |
|---|---|---|
| MakeHuman の基礎メッシュ・モーフ・骨格 | CC0 1.0(`data/makehuman_cc0/LICENSE.md`) | 人体の出発点。輪郭・まぶた・二重・目・眉・まつ毛・肌・髪は自作のプログラムで作成 |
| Embree 4 | Apache-2.0 | 光線と形の交差判定 |
| Open Image Denoise 2.5.1 | Apache-2.0 | ノイズ除去 |
| oneTBB / zlib / nlohmann-json | Apache-2.0 / zlib / MIT | 並列化・圧縮・骨格データの読み込み |
