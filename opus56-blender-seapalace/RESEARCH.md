# RESEARCH — 資料と設計判断（出典つき）

WebSearch ツールはこの環境では使えなかったため、公開ページ（Wikipedia / Wikimedia Commons / Blender Studio）を直接取得して調べた。写真の出典と許諾は `reference/web/SOURCES.md`。写真は観察用で、テクスチャや背景として画面には使っていない。

## 1. 原画 reference/benchmark_sea.jpg（マヨット島の礁）から読み取ったこと
| 観察 | 設計判断 |
|---|---|
| 白砂の上の光の網は、明るい線が細く、線の交点と折り目が最も明るい。線の縁にわずかな色のにじみ | `caustics.py`：波面→スネル屈折→光子の積算で折り目を実際に作る。R/G/B の屈折率を 1.3310/1.3335/1.3370 と分け、にじみを出す |
| 遠景は急に青へ沈み、近景は暖色が鮮やか | `env.py`：吸収係数は赤が最大（.031/.010/.003 毎m）。暖色のサンゴは前景に置く |
| 水面の裏は鏡のように礁を映し、横に引き伸ばされて揺れる | 水面は屈折率1/1.333の本物の界面。浅い角度は全反射して下の景色を映す |
| 種類の違うサンゴが岩の土台で押し合って育つ | `notes/coral.md` の配置方針 |

## 2. 光と水
- コースティクスは屈折した光線群の包絡線で、尖点を持つ明るい線になる。 https://en.wikipedia.org/wiki/Caustic_(optics) → ボロノイ模様でなく光子計算を採用。
- 水中から見上げると約96度の円錐（スネルの窓）の中だけ水上が見え、外側は水中の景色の全反射か暗部になる。 https://en.wikipedia.org/wiki/Snell%27s_window → 全景カメラの仰角では画面上部がほぼ全反射域になるため、水面には宮殿と青い水が映る。
- 水の青は赤の弱い吸収による。 https://en.wikipedia.org/wiki/Color_of_water → 青を塗るのでなく、距離で赤が減る吸収ボリュームにした。

## 3. 真珠と真珠層
- 真珠層はアラゴナイトの板（幅10〜20µm、厚さ約0.5µm）が平行に積み重なったもの。板の厚さが可視光の波長に近いため、見る角度で干渉色が変わる。 https://en.wikipedia.org/wiki/Nacre → 色は「塗る」のでなく、角度で移ろう弱い干渉色として入れる（`notes/clam.md`, `notes/palace.md`）。

## 4. 貝
- シャコガイの殻は厚く、4〜6本の深いひだを持つ。 https://en.wikipedia.org/wiki/Tridacna → 真珠貝の殻の大きな波形に採用。

## 5. サンゴ
- ミドリイシ属のポリプは直径約2mm、板状から細枝・太枝まで種と場所で形が変わる。 https://en.wikipedia.org/wiki/Acropora → 莢（さや）の寸法と、種ごとの成長形の描き分け。

## 6. 人物
- 体の出発点：Blender Studio「Human Base Meshes」v1.4.1（CC0） https://www.blender.org/download/demo-files/ （配布 https://download.blender.org/demo/asset-bundles/human-base-meshes/ ）。顔・体型・ポーズ・肌・目・髪・衣装は自作で作り替えた。
- 虹彩の外周の暗い輪（リンバルリング）は若さと健康の印象に結びつく。瞳孔が大きいほど輪は細く見える。 https://en.wikipedia.org/wiki/Limbal_ring → 縁を暗い青で締め、瞳孔は大きめ。
- 皮膚・ろう・ミルクのような半透明体は、内部散乱を入れないとプラスチックに見える。 https://en.wikipedia.org/wiki/Subsurface_scattering → 肌・唇・白目・サンゴ・真珠に内部散乱を入れた。
- 顔の比率（大きな瞳、短い鼻、小さな顎）は長編アニメのヒロインの一般的な様式を参考にした**自分の判断**で、特定の作品の人物は写していない。

各部品の詳しい資料と判断は `notes/*.md`。

## 7. 作り直し（2026-12-22 11時台）で足した資料
- 貝：シャコガイの写実より、ホタテ型の放射肋の扇のほうが「真珠の貝」と5歳児に一目で伝わる。ホタテ類は Pectinidae https://en.wikipedia.org/wiki/Scallop 、人物と扇形の貝の古典的な組み合わせはボッティチェリ「ヴィーナスの誕生」 https://en.wikipedia.org/wiki/The_Birth_of_Venus → `clam_shell.py`：放射肋15本、縁の波、外側だけに成長線。**二枚貝の実物の中身（外套膜・えら）は作らず、絹のフリルに置き換えた**（怖さ・気持ち悪さの排除を優先した自分の判断）。
- 尖塔：タケノコガイ科は非常に高い螺塔と多数の螺層を持つ https://en.wikipedia.org/wiki/Terebridae → `palace_geo.spire`：螺層が先端へ等比で狭くなり、縫合に粒の列。
- 玉ねぎ形ドーム：下の胴より径が大きく、高さが幅を上回ることが多く、先へなめらかに尖る https://en.wikipedia.org/wiki/Onion_dome → `palace_geo.ONION`。
- 門：反曲線のアーチ https://en.wikipedia.org/wiki/Ogee 、尖頭アーチと狭間飾りの大窓 https://en.wikipedia.org/wiki/Gothic_architecture → 三重に後退する尖頭アーチ、貝の扇形の桟。
- 衣装：オーガンザは薄く透ける平織りの絹 https://en.wikipedia.org/wiki/Organza → 斜めから見るほど糸が重なって濃く見える性質を `organza()` の不透明度に使用。
- 魚：カクレクマノミ類の白い横帯 https://en.wikipedia.org/wiki/Clownfish 、ナンヨウハギ https://en.wikipedia.org/wiki/Paracanthurus 、ハナダイ類 https://en.wikipedia.org/wiki/Pseudanthias → 模様の配置だけ参考にし、目を大きく体を丸くした自分の様式化。特定種の忠実な再現ではない。
- 泡：水中の空気は縁が全反射して鏡のように光る（スネルの窓と同じ理屈、§2） → 中央は透明、縁だけ明るい。
