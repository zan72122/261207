# convert/ — world/ の規則から dist/ を作る

| 物 | 役目 |
|---|---|
| `../world/` | この場面の設計図。本体（B1）の Shape Grammar の文法で書いた規則（あずまや・宮殿・町・港・海） |
| `b1.patch` | 本体のソースへの小さな変更（規則の置き場所を選ぶ `W2_ROOT`、夕方の光 `W2_DUSK`、書き出しの入口） |
| `w2_dusk.h` | 三つの光の数。参照画・光の焼き付け・ゲームのシェーダーが、同じ数を使う |
| `w2_lite.cpp` | 組み立てた世界から、カメラの範囲から見える面だけを選び、面の数を減らす |
| `bake.cpp` | 頂点ごとに、水の青・灯り・照り返しの光を計算する（日の直射と影は、ゲームの中で毎こま計算） |
| `pack.cpp`・`glb.h` | GLB にまとめる |
| `floor.py` | 床の石の模様と、真珠の転がる溝 |
| `w2_kit.cpp`・`kitpack.cpp`・`w2_princess.cpp`・`princess.cpp`・`maps.cpp` | 動く形（魚・くらげ・大貝）、姫、光の網目。本体から一度だけ書き出した結果が `keep/` と `../dist/` にある |
| `patch_main.py` | 最初の版（本体の街をそのまま軽くした版）の書き出しに使った物。今の版では使わない |

## 作り直し方
1. 本体のソースを取り出して写しを作る（ブランチ `claude/peaceful-ritchie-bb4tb5` の `opus56-burn-wave1/b1_cpp_shape_grammar/`）。meshoptimizer（v0.2x 系、npm か GitHub）も取り出して `build/libmeshoptimizer.a` を作る
2. 写しに `b1.patch` を当てる（`patch -p1`）。`CMakeLists.txt` の `@MESHOPT@` を meshoptimizer の場所に書きかえる。`convert/w2_*.cpp` と `w2_*.h` を写しの `src/` へ、`world/G1_pavilion/assets.cpp` を写しの `sectors/G1_pavilion/` へ写す。`scripts/build.sh` で組み立てる
3. `sh convert/build_tools.sh 写し MESHOPT 道具の置き場 bake pack`
4. `npm i three@0.188 esbuild meshoptimizer` をどこかで行い、その `node_modules` を渡す
5. `sh convert/run_all.sh 写し 道具の置き場 作業の置き場 node_modules`（4コアで約4分）

ゲームのコード（`viewer/`）だけを直した時は `NOSEM=1 sh build.sh 作業の置き場 node_modules`（数秒）。

## 参照画（光の照合）
`W2_DUSK=1 W2_ROOT=world W2_LAYOUT=作業の置き場 build/palace --noprincess --cam "0,3,6.6,0,1.55,-3,46" --cam "-4.57,3,5.57,1.88,1.55,-6.4,46" --res 600,375 --spp 96 --time 25 --exposure 1.2 --out out/ref/r`
→ `python3 -I tools/worldview/compare_light.py --pack r_1.raw r_2.raw` → `node tests/linear.mjs LIN` → `python3 tools/worldview/compare_light.py LIN`
