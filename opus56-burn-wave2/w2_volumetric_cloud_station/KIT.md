# KIT — 区画担当のための道具と約束

## 世界
- 単位m・右手系・+Y上。駅のホーム上面が y=0（原点）。既定の方位は **-Z が 0°、+X が 90°**（`W.dirAz(azDeg, dist, y)` で方位→座標）。主画角カメラは (4, 9.2, 20.5) から方位 -25°・水平画角75°（見える方位は約 -62°〜+12°）。
- 太陽は方位 -52°・仰角 7.5°（夕方。`W.sunDir`）。雲海の頂は y≈-60〜-110（`W.deckTop(x,z)`）、厚さ `W.deckThick(x,z)`（負なら切れ間）。雲の下の地上は y≈-1000（`W.terrainH(x,z)`、法線 `W.terrainN`）。峰は雲を突き抜ける（`W.peaks[i].id/.top/.c/.H/.r`）。空の塔の中心 `W.tower`（約 (-1094,-60,-3007)）。
- 線路: `W.track`（本線。弧長 s。`at(s)`, `tan(s)`, `length()`, `W.sStation`=ホーム西端。s が増える向き=西→空の塔）。遠景の線路 `W.farTracks[0]`:塔→左の峰(peak_kurogane) `[1]`:塔→peak_midori `[2]`:peak_shirayuki→peak_ohmine。軌道面(レール上面)が y の値。
- 影の履歴 `W.shadeT(x,z)`: 0=今も日向 … 1=ずっと前に陰った。**灯は早く陰った場所ほど早く点く**（shadeT>0.15 で点灯、明るさは 0.4+0.6*shadeT 倍くらい）を守ると「影の帯が順に覆った過程」が痕跡として見える。

## 道具（`#include "../../src/kit.h"` だけでよい）
- `S.begin("一意なid","type","role")` を呼んでから `S.put(meshId, 変換)` / `S.addput(mesh)` / `S.light(...)`。以後の物は全てその構造物に属し、**semantics.json に1件として載る**。名前のある物は1つずつ begin する。大量の散布物（樹林・岩屑・電飾など）は「grove_xx」のように群れで1件。
  - type: building/station/door/window/lamp/bridge/tower/train/tree/water/prop/character/rock/vehicle/signal/terrain 等。role: `main`(目玉) `mid`(中物) `small`(小物) `trace`(痕跡) `story`(物語)。
  - 可動部があれば `S.movable("hinge|slide|spin", 軸, 支点, 量)`、触れる所は `S.interact(点,"open|light|ring|splash|...")`。円柱形の当たりは `S.S().cyl=true`。
- `MB b(mat)`：メッシュ組立（`box(c,size,bevel)`, `cyl`, `lathe`(回転体), `sweep`(断面掃引), `tube/tubeR`, `extrude`(凹多角形可), `arch`, `torus`, `sphere`, `quad/poly`, `append`(他メッシュを合成), `curve`(綱・ケーブル), `ball`(発光球), `displace`)。`b.xf(行列)` で以後の変換、`b.mat(k)` で材質。最後に `S.add(b.done())`→id、`S.put(id, T(x,y,z)*Ry(a)*Sc(s))` で**使い回し(インスタンス)**。
- 増幅器: `Spline`, `resample`, `catenary`, `poisson`(散布), `splitRect`(街区の再帰分割), `Caster`(置いた物へのレイキャスト散布), `buildHouse`(建物文法), `props(S)`（街灯・ベンチ・木箱・樽・岩6・針葉樹4・広葉樹4(高さ1に正規化。Sc(実高)で拡大)・低木3・家8・旗竿・はしご・柵2m・袋・鳥）, `lampAt`, `ropeLights`。
- 材質: `S.mat("名前", Mat(oklch(L,C,H), 粗さ, Pat::模様, 模様の縮尺).b2(第2色).me(金属度).em(発光色*強さ).we(汚れ量))`。模様は `kit.h`→`scene.h` の `enum Pat`（Brick, Block, Plank, RoofTile, Rock, Metal, Panel, Cobble, Stripe, Marble, Window, Foliage, Grass, Field, Fabric, Noise…）。UV は実寸m。**色は必ず oklch() で定義**（純白・純黒・彩度0は禁止）。
- 発光の目安: 窓 `em(oklch(.84f,.13f,70)*2.6f)`、電球 `*7`。灯 `lampAt(S,p,半径,色,I)` の I は街灯で 20〜60、灯台で 200〜600。遠景では画素が粗い（主画角で 3km 先は約2.4m/画素）ので、窓や灯は実寸より少し大きめ・強めでもよい。

## 禁止
板ポリに描いた絵、ビルボード、スプライト、写真。箱や円錐がそのまま見える物。グロテスクな描写・虫。霧やボケでごまかすこと。src/ と他区画のファイルの編集。git 操作（コミットは親が行う）。

## 作業のしかた
1. 自分のフォルダ `zones/zN_xxx/` に `zone.cpp`（必要なら同フォルダに .h）を書く。雛形: `ZONE(N,"zN_xxx"){ ... S, W, R(乱数) が使える ... }`。乱数は必ず R 由来（seed を変えると別の配置になる）。座標は W から取り、数値直書きの絶対座標に頼らない。
2. ビルド（自分専用のビルド先。オブジェクトの写しは用意済み）: `timeout 200 make -j2 B=build_zN Z=zones/zN_xxx/zone.cpp 2>&1 | grep -E "error|warning"`
3. 下見（雲なし・軽い。20秒前後）: `timeout 85 build_zN/station --threads 2 --nocloud --zones N --noprincess --cam custom --eye x,y,z --at x,y,z --fov 40 --spp 4 --name foo --out out_zN` → `out_zN/foo.png` を Read で見る。
   雲つき（最終確認。共有キャッシュを読む。1.5GB使うので**同時に1つだけ、合計4回まで**）: `--nocloud` を外し `--nolampgrid` を付ける。
   統計: `build_zN/station --nocloud --zones N --stats`（cam 無しなら数秒で終わる）。
4. 1回の描画は90秒以内。必ず timeout を付ける。
5. 性能: 自区画の固有三角形は 150万以下、インスタンスは 6万以下、灯は 3000 以下を目安。
6. ノルマ: 目玉1・中物5以上・小物20以上・痕跡3・物語1（role で数える）。それに加えて散布（樹木・岩・窓・灯）で面を埋め、「面積が大きいのに中身が空」を作らない。寄り（望遠）でも成立するよう、目玉には 0.3m 級の部材（窓枠・手すり・梁・瓦・帯飾り）まで作る。
7. 返答は「出力パス・行数・自己テスト結果・要点15行以内」のみ。
