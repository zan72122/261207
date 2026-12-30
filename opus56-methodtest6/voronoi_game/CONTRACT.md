# CONTRACT — 分担して作るための取り決め

全員が最初に読む：`WORLDVIEW.md`（世界観。最優先）→ このファイル → `src/dev/stand.js`・`src/dev/rock.js`（撮影台と使い方の見本）→ `src/gfx/shared.js`（光と影の共通部品）。

## 0. 守ること
- 作業場所：`/home/user/261207/opus56-methodtest6/voronoi_game/`。**自分の担当ファイルだけを書く。** 他人のファイルに直したい所があれば、報告に「どのファイルの何行を、どう直してほしいか」を書く（本体が取り込む）
- **git の操作（add/commit/push/checkout/stash/reset）は禁止**。取り込みは本体が行う。npm の追加も禁止（three・esbuild・@dimforge/rapier3d-compat は導入済み。rapier は実測の比較専用で、ゲーム本体に入れてはならない）
- 世界観に合わない物を足さない。文字を画面に出さない。純白・純黒・彩度ゼロの灰を使わない。色は `oklch(L,C,H)`（`src/gfx/color.js`）で決める。GLSL の中では `{oklch(L,C,H)}` と書くと vec3 に置きかわる
- 画面でいちばん鮮やかなのは宝石。地面・壁・草は控えめ（C 0.08 以下）
- 作り物に見える安っぽさを避ける：単色の面、のっぺりした影、くり返し模様、同じ形の並び、浮いて見える接地、角の立った低ポリゴンの輪郭 ＝ 不合格。必ず自分で撮影して Read で画像を見て、3回以上直すこと
- 乱数は `rng(seed)`（`src/core/rng.js`）だけ。同じ種なら同じ結果（Math.random は使わない）
- 日本語のコメントを短く。モデル名・個人名・メールアドレスは成果物に書かない

## 1. 座標と単位
- 1単位＝1m、y が上。遊び場は原点中心の半径およそ 11m
- 入口（カメラの出発点）は (0, z=+8.2)、向きは −z。目の高さは地面＋1.55m。門は (0, z=−9.5) で +z を向く。道は (0,6.4) から (0,−8.4) へ、ゆるい S 字
- 太陽は門の斜めうしろ（`LIGHT.valley.sun`）。だから窓の色の光は、門の手前の道へ落ちる

## 2. 部品の形
どの部品も `createX(ctx, opts)` を1つ書き出し、次を持つ物を返す。
```
{ group: THREE.Object3D, update(dt, t), dispose(), semantics(): Item[], ...部品ごとの関数 }
Item = { id, type, position:[x,y,z], bounds:[[minx,miny,minz],[maxx,maxy,maxz]], movable:bool, interact:'none|tap|...', collision:'none|solid|ground' }
```
- 大量にある物（草など）は1本ずつでなく「株・群れ」単位で Item にする。`semantics()` は、実際に作った個数（インスタンス数や配列の長さ）から数えること（定数を書かない）
- `ctx = { pipe, scene, cam, ground:{h(x,z), n(x,z,out)}, world, U, audio:{play(name,opts)} }`。`group` は自分で `ctx.scene.add` しない（本体が足す）。撮影台では自分で足してよい
- 影を落とす物は `ctx.pipe.cast(mesh, depthMaterial)`。`dispose()` で `ctx.pipe.uncast(mesh)` と geometry/material の破棄
- 材質は `mat({uniforms, vs, fs})`。fs では `Surf` を埋めて `oC=vec4(fogged(shade(s,vW,V,gN),vW),1.);`。接触の影は `aoAt(vW)`

## 3. 軽さの予算（iPad Pro 2020・合計で 三角形45万以下・描画命令120以下）
| 部品 | 三角形 | 描画命令 |
|---|---|---|
| 段階の景色（地面・壁・草・水） | 20万 | 12 |
| 空と遠景 | 1.5万 | 3 |
| 門と窓 | 4万 | 5 |
| 道 | 3万 | 2 |
| 鳥（全員で） | 6万 | 3 |
| 宝石 | 1.5万 | 8 |
| 粉・きらめき・つち | 1.5万 | 6 |
| 岩とかけら | 15万 | 40 |
画面を広く覆う物（地面・壁・空）は、3次元ノイズの読み込みを1画素6回以下に。WebGL2 の標準機能だけを使う（iOS Safari で動くこと。拡張機能は禁止）。サンプラーは1材質16個まで

## 4. 撮影
```
export NODE_PATH=$(npm root -g)
node tools/shot.mjs src/dev/<名前>.js .tmp/<名前>/<絵>.png --size 1024x768
```
- 見本の入口は `src/dev/<自分の部品>.js` に置く。`stand()` が光・影・空・地面を用意する。最後に `ctx.env(); ctx.frame(t); ctx.done();`
- この箱は CPU 4 個で、描画も CPU で行い、15人で分け合う。撮影は 1024x768 以下・1枚ずつ。無限ループの監視や、大きな連写はしない
- 途中の絵は `.tmp/<名前>/` に置く（git に入らない）

## 5. 段階（場所）の形
`src/gfx/stage1.js`（ひだまりの谷）・`stage2.js`（みずべの谷）・`stage3.js`（ひかりのほらあな）は、次を返す。
```
createStage(ctx) → {
  id:'valley'|'waterside'|'cave',
  light,                       // stand.js の LIGHT.valley と同じ形。ほらあなは beam:[x,z,半径,ぼけ]、pts:[{pos,col,w}](最大4) も使える
  ground,                      // makeGround(...) の返り値。見た目と物理が同じ面を使う
  water: 水面の高さ | null,
  pals: [中の色の番号...],      // textures.js の PALS
  start:{x,z,yaw}, gate:{x,z,rotY}, path:{points:[[x,z]...], width:1.15, tiles:48},
  rocks:[{x,z,size:'S'|'M'|'L'|'G',egg:bool}],   // 半径 S0.34 M0.6 L0.95 G2.0
  statics:[{x,y,z,r}],         // 物理で当たる動かない物（球）
  walkable(x,z)→bool, group, update(dt,t),
  progress(tiles01, gems01),   // 道と窓の溜まり具合。道のそばから花が咲く等、景色で返す
  semantics(), dispose()
}
```
- `ctx.ground` は、段階を作ったあとに本体が入れかえる
- 岩の置き方：谷は左右と奥が高く、転がった物が中央・手前へ集まる。`egg:true` の岩からは「ころがり玉」が出て、低い方のまだ割れていない岩へ転がって当たる（連鎖）。3〜4個つながる列を最低1本作る。道の上には置かない
