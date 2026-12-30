# 基準素材

MapSynth の生成素材が見つからなかったため、代わりに使った汎用 PBR 素材。

| 素材 | 出典 | ライセンス |
|---|---|---|
| WoodFloor061 | ambientCG / Lennart Demes — <https://commons.wikimedia.org/wiki/File:WoodFloor061_8K-PNG_Color.png> | CC0 |
| Fabric081A | 同上 — <https://commons.wikimedia.org/wiki/File:Fabric081A_8K-PNG_Color.png> | CC0 |
| Metal049C | 同上 — <https://commons.wikimedia.org/wiki/File:Metal049C_8K-PNG_Color.png> | CC0 |

- 8K 原本を Wikimedia が 1920px に縮小した PNG を取得し、`tools/convert_refs.py` で JPEG にした。
- ORM は AO・粗さ・金属度を 1 枚にまとめたもの。WoodFloor061 と Metal049C は配布に AO が無く、白（遮蔽なし）を入れた。
- 法線は 16bit で読み、傾きを拡大して 8bit に格納した。倍率の逆数が `scale.json`。
- 撮影か手続き生成かは配布ページに記載がなく、未確認。実寸の記載も無いため、タイル寸法は板幅・目数からの推定。
