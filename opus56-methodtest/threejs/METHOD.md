# METHOD — three.js による「氷の宮殿と春のプリンセス」

## 1. 方法の要約

全てを **three.js (WebGL2) 上の立体メッシュ**で作り、ブラウザ内で **フレームを積み重ねて収束させる（プログレッシブ蓄積）** 方式で描いた。板ポリへの貼り絵・スプライト・ビルボード・写真テクスチャは一切使っていない。画像ファイルは 0 枚で、模様・肌理・凹凸は全て数式。

形は JavaScript (Node) の生成スクリプトが作り、`public/*.bin` に書き出す。描画は three.js の中に書いた独自のシェーダー群が担う。Blender や外部レンダラーは使っていない。

| 部分 | 形の作り方 | 質感の作り方 |
|---|---|---|
| 人体 | MakeHuman の CC0 素体 → 顔・体のモーフ → 骨格の順/逆運動学 → デュアルクォータニオン変形 → Catmull-Clark 細分 | 画面空間の Burley 拡散（赤 1.75 / 緑 .72 / 青 .40 mm）、2ローブ鏡面、毛穴・唇の縦じわ・指関節のしわ、肌や髪からの暖色の照り返し |
| 目 | 眼球＋角膜 | 角膜で屈折して奥の虹彩を見る。まぶたの遮蔽と映り込み |
| 髪 | 約 4.9 万本の三角柱チューブ。三つ編み、流れる髪、後れ毛、眉、束になったまつげ | Marschner 系の近似（一次・二次・透過の3経路）＋多重散乱 |
| ドレス | 位置ベース法の布シミュレーション（裾・袖・フリル・胴衣） | 異方性のサテン、確率的に透けるチュールとオーガンザ、ビーズと布の花は実メッシュ |
| 氷の彫刻 | 符号付き距離関数を合成して彫刻 → 表面メッシュ＋体積テクスチャ | 氷の中を実際に光線が進む。屈折率 1.31、フレネルで反射と透過を確率分岐、厚みで青緑に吸収、気泡・ひび・霜 |
| シャンデリア | 腕・皿は彫刻、結晶は凸多面体のインスタンス | 面の式で内部反射を解析的に追跡 |
| 水 | 水たまりの水面＋楕円体の滴 | 平面反射＋屈折＋吸収、滴の波紋、水底の光の網目 |
| 花 | クロッカス、スノードロップ、アネモネ、プリムラ、蕾、草（約 300 株と草むら約 730） | 花弁の脈・透過光・縁の色 |
| 広間 | 雪のヴォールト、組紐の飾り迫持、氷レンガ窓と凍った目地 | 手彫りの鱗跡、床の櫛目、雪粒のきらめき |

### 光と色
- **大域照明**: 広間は Node 上で BVH 経路追跡（three-mesh-bvh、4並列）し、頂点に放射照度と主方向を焼き込む。主方向を持つので、焼き込みでも彫り跡に陰影が出る。
- **直接光**: 暖かいキー光は窓の円錐内で毎フレーム向きを変え、寒色の環境光も毎フレーム別の2方向を選んで影を取る。蓄積すると面光源の柔らかい影と環境遮蔽になる。
- **映り込み**: 場面自身から撮った HDR 環境キューブ → PMREM。氷と水は画面空間の探索 → 環境キューブ（視差補正）の順に参照する。
- **仕上げ**: 弱いブルーム → ACESFilmic → OKLab 上で階調カーブ。明度の上下端を切り詰め、最低彩度を設け、暗部を青紫へ寄せる。このため純白・純黒・無彩色の灰は出ない。材質の色指定は全て OKLCH。
- **レンズ**: 画素の揺らし（アンチエイリアス）と薄レンズのぼけも蓄積で得る。

## 2. 制作手順
1. 参照写真を観察し、氷の光学・髪・肌・馬の比率を調べた。
2. 処理速度を実測した。GPU の無い環境ではシェーダー内 BVH 追跡が毎秒 4 万レイしか出ず、ラスタは速い。そこで「多光源ラスタの蓄積＋氷だけ体積内を追跡」に決めた。
3. 粗い版を端から端まで通した。
4. 以後は「撮影 → 拡大 → 参照と比較 → 一番悪い所を直す」を反復した。主な直し:
   - 壁の彫り跡が爬虫類の皮に見えた → 重なり合う鱗状の削り跡に作り直し
   - レンガの目地が黒い線だった → 裏に何も無かった。凍った雪の層を立体で追加
   - 氷の中に等高線状の線 → 体積格子の補間の折れが原因。勾配を3次 B スプラインの解析解に変更
   - 首の影が灰緑でまだら → 暖色の照り返しを加え、透過光は耳・小鼻・指に限定
   - 肩の四角い影 → 影のぼかし用の乱数が初期化されていなかった
   - 櫛のようなまつげ → 束・長さ・反りのむらを付けて作り直し

## 3. 見る・再現する
**見るだけ**: `dist/index.html` をブラウザで開く（サーバー不要、約 50MB）。ドラッグで回転、ホイールで寄り引き、右ドラッグで移動、下のボタンで視点切替。手を止めると描画が積み重なって精細になる。独立した GPU のある PC を推奨。

**最初から作り直す**（Node 22 以降）:

```bash
npm install
```
```bash
node tools/build_body.mjs && node tools/build_sdf.mjs && node tools/build_hair.mjs && node tools/build_lash.mjs && node tools/build_dress.mjs
```
```bash
node tools/build_unicorn.mjs && for k in arch col swan chand; do node tools/build_ice.mjs $k; done
```
```bash
node tools/build_niche.mjs && node tools/build_hall.mjs
```
```bash
./build.sh && node tools/pack_dist.mjs check
```
```bash
node tools/shoot.mjs shots/01_full.png --p full --w 1920 --h 1080 --n 72 --t 6000
```

`tools/shoot.mjs` は Playwright でページを開き、検証フック `window.__shot`（`preset` / `step` / `present`）を使って指定枚数を蓄積してから保存する。視点の一覧は `src/presets.js`。

## 4. 実感した強みと弱み
@@EVAL@@

## 5. 素材と出典
- 人体の素体とモーフ: **MakeHuman (CC0)**。PyPI パッケージ `anny` に同梱された配布データのうち CC0 と明記されたものを `data/makehuman/` に置いた。顔立ち・体型・ポーズ・衣装・髪・肌は本作で作成。
- ライブラリ: three.js、three-mesh-bvh（いずれも MIT）、esbuild。
- 参考にした資料:
  - [Approximate Reflectance Profiles for Efficient Subsurface Scattering (Pixar)](https://graphics.pixar.com/library/ApproxBSSRDF/approxbssrdfslides.pdf) — 肌の拡散
  - [Physically Based Hair Shading in Unreal (Karis, SIGGRAPH 2016)](https://blog.selfshadow.com/publications/s2016-shading-course/karis/s2016_pbs_epic_hair.pdf) と [Light Scattering from Human Hair Fibers (Marschner ほか)](https://w1.graphics.cornell.edu/pubs/2003/MJC+03.pdf) — 髪
  - [氷の光学特性](https://arxiv.org/abs/physics/9701025) — 吸収の色
  - [馬の体型 (ミネソタ大学)](https://extension.umn.edu/horse-care-and-management/conformation-horse) と [馬の比率](https://artnerds.substack.com/p/drawing-horses-general-proportions) — ユニコーン
  - [顔の比率の研究](https://pmc.ncbi.nlm.nih.gov/articles/PMC9116947) — 顔
