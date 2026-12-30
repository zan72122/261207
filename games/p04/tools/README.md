# 道具
中間データの置き場は環境変数 `P04_WORK`。

| 順 | もの | すること |
|---|---|---|
| 1 | `materials.py` `atlas.py` `matgen/` | MapSynth で地面・石畳・岩などの素材を作る |
| 2 | `scene.py` | 静物の形を作り、ライトマップ用に展開する（bpy・xatlas） |
| 3 | `skytex.py` `sky.cpp` | 昼・夕・夜の空 |
| 4 | `bake.py` `bake.cpp` `bake_all.sh` | 焼き付け（Embree） |
| 5 | `post.py lm geo env` | ノイズ取り（OIDN）、8ビット化、`world.bin` の書き出し |
| 6 | `princess.py` `creatures.py` | 姫・ふくろう・羊・小物 |
| 7 | `sound.py` | 効果音と曲の合成 |
| 8 | `build.mjs` | `dist/game.js` を作る（`--dev` で非圧縮） |

## 確かめる
`test.mjs map`（意味マップと実装の一致）、`play`（通し）、`kid`（でたらめ連打）、`save`（続きから）。
`truth.py` `measure_probe.mjs` `measure_frame.mjs` `lightprobe_test.mjs` `compare_ref.py` は METHOD.md の数字を出す。
`semmap.mjs` は SEMANTIC_MAP.md を作る。`shoot.mjs` は撮影用の部品。
