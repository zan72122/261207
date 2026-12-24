# 区画担当の手引き（必読。ここに無い仕様は src/world/mesh.js, kit.js, world.js, grammar.js, shared.js を読む）

作品：花の草原が続く丘陵。姫が丘の頂 (0, 53, -9) に立ち、カメラは丘の上から **-z 方向（村と塔のほう）** を見る。風は +x → -x へ吹く。太陽は右奥（+x・少し -z、高度27°）。絵本のように明るく、上品で、手入れの行き届いた花の国。
**グロテスク・虫の群れ・寄生虫などは絶対に出さない。人物は姫だけなので、他の人は置かない（道具と痕跡で気配を語る）。**

## 書く場所（排他）
自分のフォルダ `src/world/zones/<id>/` だけ。`index.js` が `export const zone = { id, layout(c), build(c) }` を出す。補助ファイルは同じフォルダに自由に。**他のファイルは読んでよいが書かない。git 操作もしない（親が行う）。** 共有側の不具合や要望は `src/world/zones/<id>/NOTES.md` に書く。

## 流れ
1. `layout(c)`：道・畑・空き地・平場を宣言（地形生成の前なので高さは引けない）
2. 地形が作られる
3. `build(c)`：部品の登録（`c.kit.define`）と配置。`c.h(x,z)` で地面の高さ

## c の機能
- 共通：`c.rng`（区画×seedの乱数。`c.rng()` `.range(a,b)` `.int(a,b)` `.pick([])` `.chance(p)` `.gauss()` `.fork('名')`）、`c.kit`、`c.V`、`c.Q`。**Math.random 禁止**。seed を変えると配置が変わること
- layout：`c.road([[x,z],...], 幅, 'dirt')` 道。`c.parcel([[x,z],..多角形], {angle, width:畝幅m, species:[種番号 最大3], gap:0..0.5})` 畝のある花畑（全区画合計250まで、担当あたり40まで）。`c.clear(x,z,w,d,yaw)`／`c.clearRound(x,z,r)` 草を刈った空き地。`c.flat(x,z,r内,r外,{y})` 平場
  花の種番号：1マーガレット 2ひなげし 3ラベンダー 4矢車菊 5桃チューリップ 6黄チューリップ 7コスモス 8ネモフィラ 9キンポウゲ 10菜の花 11フロックス 12白桃チューリップ 13紫紅チューリップ 14橙チューリップ
- build：`c.h` `c.n`(法線) `c.slope` `c.field(x,z)`→{road,allow,parcel,river}、`c.riverZ(x)` `c.riverY(x)` `c.riverHalf(x)`
  `c.place('部品名', {pos:[x,y,z], yaw|quat, scale:数|[x,y,z], tintA:[L,C,H], tintB, anim:回転速度rad/s(局所z軸まわり。風車・水車), sid:'構造物ID', noShadow})`
  `c.group({pos,yaw,scale,sid})` → `g.place` `g.struct` `g.sub` `g.toWorld`（原点=足元中心、+z=正面）
  `c.struct({id, type, label, position:[中心], bounds:[w,h,d], yaw, movable:{kind,axis,pivot,angle}|null, interact:{point,name}|null, collision:{shape:'box'|'cylinder',center,size}})`
- **名前を持つ物（建物・扉・窓・明かり・橋・塔・風車・大きな小物・目印の木）は必ず1件ずつ `struct`＋同じ `sid` の `place`**。id は `<区画id>_...` で全体一意。type は building/shop/house/door/window/lamp/bridge/tower/tree/water/prop。`grammar.js` の `house()` は扉・窓・灯・煙突まで自動で登録する。片方だけだと検査で落ちる

## 部品の作り方（真の3Dのみ。板ポリ貼り絵・スプライト・写真は禁止）
`c.kit.define('<区画id>_名前', (m, d) => {...}, {tintA, tintB, px:[近切替px, 遠切替px]})`。d=2 近／1 中／0 遠（**遠は 20〜300 三角形**、近は 3万以下）。m の主な命令：
`m.set({mat, color:[L,C,H], tint:0|1|2, sway:0..1, glow:0..1, ao})`、`m.in(x,y,z,{yaw,rx,rz,scale,quat},()=>{...})`、`m.box(w,h,d,{bevel,taper})`、`m.lathe([[r,y],...],分割)`、`m.cyl(r下,r上,h,分割)`、`m.tube(点列,太さ|関数,分割)`、`m.sweep(点列,断面)`、`m.extrude(多角形xy,厚みz)`、`m.ball(r,..)`、`m.blob([rx,ry,rz],経,緯,凹凸,seed)`、`m.torus`、`m.leaf(長,幅)`、`m.flower(r,{n,cup,layers})`、`m.gable(w,d,h,{...})`、`m.disc`、`m.poly3`、`growTree(m,{...,detail:d})`、`scatter(rng,{x,z,w,d,n,min,test})`、`catenary`
材質：plain plaster stone wood tile leaf petal glass gold water cloth bark thatch glaze lamp rock skin hair iron cobble straw fruit。tint:1 は置く時の tintA と乗算（固有色は L0.95 前後の明るい色に）、2 は tintB。
既製品（自由に使う）：shared.js `tree_cherry_a/b tree_green_a/b tree_gold tree_willow tree_poplar bush_flower bush_green rock_a/b/c`、grammar.js `defineArch(kit)` 後に `u_plaster u_stone u_wood u_iron u_post win_* door_frame door_leaf chimney lamp_wall lamp_post barrel crate_flower pot_flower fence_wood wall_stone_low sack`、`house(c,{id,x,z,yaw,w,d,floors,style,roof,...})`、`garland(c,a,b,{sag,kind})`、色表 `PAL`

## 色（すべて OKLCH）
純白・純黒・無彩色は使わない（C は最低 0.01）。屋根は赤橙・珊瑚・藤・青灰、壁は生成り・淡桃・淡黄。彩度は C 0.05〜0.15 が基本、0.18 超は小さな差し色だけ。黒っぽい面を大きく作らない。

## 密度の約束（区画ノルマ）
担当域を **4つの小区画** に分け、それぞれ「中物5・小物20（個体）・痕跡3・小さな物語1」、担当域全体で「目玉1」以上。痕跡＝轍・踏み跡・苔・修繕の跡・こぼれた花びら・干した布・薪割りの跡など。物語＝道具の配置だけで何が起きたか読める場面（例：摘みかけの花籠と、柵に掛けた帽子と、開いたままの木戸）。
**丘の上からの遠望（望遠）、村の中からの寄り、真上からの俯瞰のどれでも空洞に見えないこと。** 箱に色を塗っただけ・浮き・埋まり・同じ物の等間隔コピーは不合格。ボケと霧は使えないので、遠くまで実際に作る。
結果を `src/world/zones/<id>/QUOTA.md` に表で書く（小区画名／中心座標／目玉／中物5／小物の数と種類／痕跡3／物語1／確認した画像と所見）。

## 予算
担当あたり：個体 7,000 以下、固有頂点（全LOD合計）45万以下、全個体を遠LODにした三角形 12万以下。同じ部品を使い回し、tint・scale・yaw で変化を付ける。

## 検査と下見（リポジトリの `opus56-burn-wave2/w2_webgpu_petal_meadow/` で実行）
```bash
ZONES=<id> timeout 60 node tools/zonecheck.mjs
```
```bash
tools/preview.sh <id> '[{"cam":{"eye":[x,y,z],"target":[x,y,z],"fov":45},"out":"a.png"},{"cam":"wide","out":"w.png"},{"cam":"top","out":"t.png"}]'
```
`.tmp/<id>/` に PNG が出る。必ず Read で**自分の目で見て**直す。Bash の timeout は 600000 を指定（描画は6体で順番待ちするため）。1回の下見は画像3〜4枚まで。複数枚は `python3 tools/sheet.py 出力.png 2 960 入力...` で1枚に。`eye` の y は地面＋1.5m 以上（先に `c.h` 相当を zonecheck などで把握。真下に潜ると地中が写る）。エラー数 0 / WebGPUエラー 0 を毎回確認。既定の下見は草花30%・空は低解像（`DENS=1 SKY=1` で本番相当だが重いので最後だけ）。
**構文エラーのまま index.js を放置しない**（書き換えは小さく、壊れたらすぐ直す）。

## 親への返答（これ以外は書かない）
出力パス・行数・自己テスト結果・要点を **15行以内**。
