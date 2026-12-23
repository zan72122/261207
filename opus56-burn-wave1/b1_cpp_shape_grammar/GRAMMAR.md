# SG — 海底宮殿の Shape Grammar（言語仕様と担当者向け規約）

世界は `*.sg` の規則と整数 seed だけから導出される（姫だけ別）。部品（終端記号）は C++ の本物のメッシュ。配置は 1 個ずつ手で書かず、**区画分割→用途割当→部材配置→装飾**の規則と増幅器（repeat / ring / scatter / encrust / along / sweep / swarm / bake）で書く。

## 1. 実行の流れ
| 段 | 呼ばれる規則 | できること |
|---|---|---|
| 0 | `rule Terrain` | `terrain_hill / terrain_ridge`（大地形）。この後に水力浸食と堆積が走る |
| 1 | `rule Terraces` | `terrain_flat / terrain_rect / terrain_road`（造成・道の踏み跡）。`H(x,z)` は浸食後の高さ |
| 2 | `rule Main` | 建物・橋・大物。ここまでの物に向けてレイを撃てるようになる |
| 3 | `rule Dress` | `scatter(on="all")`・`encrust`・`drop` が**構造物の上にも当たる**。サンゴ・貝・砂利・苔むし |

自分の担当は `sectors/<ID>/` だけ。何ファイルに分けてもよい（同じ ID は 1 モジュール、規則を共有）。`grammar/common.sg` の規則は誰でも呼べる（同名規則を自分で書けば自分の側では自分のが勝つ）。

```bash
scripts/sector.sh R1_west --check --stats wip/R1_west/st.md      # 構文と導出だけ（数秒・ロックなし）。--stats はノルマ表と三角形数
scripts/sector.sh R1_west --shot full --scale .5 --spp 12 --time 30 --out wip/R1_west/full      # 本番の主カメラ（広間はまだ無い）
scripts/sector.sh R1_west --cam "px,py,pz,ax,ay,az,fov" --res 1600,1000 --scale .5 --spp 12 --time 30 --out wip/R1_west/a
build/palace_base --assets      # 部品一覧と引数        build/palace_base --materials   # 材質名一覧
```
画像は `<out>.png`。Read で必ず目で見る。描画は 4 コアを全員で共有し順番待ちになるので、1 回 30 秒以内・`--scale .4〜.6`・`--spp 8〜16`。`--detail` は触らない。

## 2. 文法
```
const N = 12
material my_stone like limestone { base=oklch(.80,.04,20) base2=oklch(.7,.05,5) rough=.6 pattern="brick" scale=2 }
rule Name(w=4, k=0) { ... }                 # 引数は既定値つき。呼び出し Name(5) / Name(k=2,w=5)
```
- `const` は実行時に `--set 名前=値` で上書きできる（例 `--set PALVAR=2`）。
- 規則名は大文字始まり、部品・操作は小文字。部品の引数は必ず名前つき。1 行に何文でも並べられる（区切り不要）。`#` は注釈。
- 状態（スコープ）= 座標系（原点は**底面の中心**、+z が正面）＋ 大きさ `sx sy sz` ＋ 色の偏り ＋ 乱数種。規則に入ると複製され、出ると元へ戻る。`[ ... ]` は手動の退避・復帰。
- 変数: `x=3`、`wx wy wz`（現在のワールド座標）、`sx sy sz`、`PI`。ブロック内で `i n t`（番号・総数・0..1）など。
- 制御: `if a<b { } else { }`　`for i=0..9 step 1 { }`　`choose { 3: Rule() | 1: { ... } }`（重みつき抽選）
- 分割: `split y { 1.2: Base() | ~1: { ... } | .4: Cornice() }`（数は絶対寸法、`~` は残りの比。x/y/z。中で `sx/sy/sz` が区画寸法、`i` が番号）
- 関数: `sin cos tan asin acos atan2`（度）`abs min max floor ceil round sqrt pow exp log mod clamp(x,a,b) mix(a,b,t) smooth(a,b,x) rnd(a,b) irnd(a,b) chance(p) pick(a,b,..) pickw(w,a,w,b,..) sel(i,a,b,..) noise(x,y,z) fbm() ridged() H(x,z) slope(x,z) road(x,z) sediment(x,z) dist(x0,z0,x1,z1) hash(k) sign fract pathlen("P")`
- `paved(x,z)` = `terrain_road` に渡した道の舗装の上なら 1（0.5 m の目）。`road(x,z)` は造成した帯全体に反応するので、道の肩を植える規則では `paved` を使う
- `mark` と `settle(n=1, up=1.5, sink=.04, align=.7)`：`mark` の直後に置いた n 個の部品（岩など）の実際の表面へ、今の枠の上方向 `up` から光線を撃って枠を移す。`align` は表面の向きへ傾ける割合。外れたときは、その `[ ]` の残りを作らない
- `occ(x,z,r)` = 半径 r m の円の中で、すでに物が立っている面積の割合（0〜1）。導出の途中のどの時点でも呼べる。`occ(x,z,r,1)` は `Main` の段階で置いた物だけを数える
- どの部品にも `curve=R` を付けられる：仕上がった形を半径 R の円い壁に沿って曲げる

### 操作
| 操作 | 意味 |
|---|---|
| `move(x,y,z)` `at(x,y,z)` | ローカル移動 / ワールド絶対位置（向きは保つ） |
| `rotx(a) roty(a) rotz(a)` `scale(k)` `scale(x,y,z)` `mirror()` `size(x,y,z)` | 回転（度）、拡大、x 反転、スコープ寸法の設定 |
| `face(x,z)` `upright()` | ワールド点 (x,z) に正面を向ける / 鉛直に戻す |
| `ground(off, align)` | 海底の高さへ下ろす（align 0..1 で斜面に沿わせる） |
| `drop(up,max)` | 真下の物（構造物も）へ落とす。Dress 段で有効 |
| `tint(dL,dC,dH)` `tintrnd(l,c,h)` | OKLCH の偏り（個体差）。以後の部品に効く |
| `repeat x (step=1.2) {}` / `(n=5)` | スコープを等分して繰り返す（x/y/z。`sx` などは 1 区画の寸法） |
| `ring(n,r,a0,a1) {}` | 円周に並べる。各要素の +z は外向き、`ang` は角度 |
| `grid(nx,nz,dx,dz) {}` `walls {}` | 格子 / 箱スコープの 4 面（各面の正面が +z、`sx` が面の幅） |
| `scatter(n= か d=(個/m²), r=, rin=, min=(間隔), clump=(0..1), cf=(むらの周波数), on="ground"か"all"か"scope", align=, smin=,smax=(斜度), ymin=,ymax=, sink=, top=, spin=0, where=式, under=1) {}` | レイキャスト散布。`r` が無ければ `sx*sz` の矩形。`on="ground"` は頭上に構造物がある所を自動で避ける（`under=1` で許可）。`where` は採用確率で `px pz py ny` が使える。例 `where=(1-road(px,pz))*(dist(px,pz,0,-40)>6)` |
| `encrust(n, bias=, jitter=, align=, sink=, depth=, top=) {}` | 箱スコープの外側から内へレイを撃ち、**構造物の表面**に付着させる（Dress 段のみ）。`bias>1` で下側に多く |
| `path P { p(x,y,z,w) sag(x,y,z,s,n) arcpt(r,a0,a1,y,n,y1) }` | 曲線（Catmull-Rom）。`path P(closed=1,drape=1)` は閉曲線 / 海底に沿わせ y は高さ（入れ子の座標系で y が 0 でないときは `drape=2`）。`sag` は垂れるロープ |
| `sweep P(profile="round",r=.05)` / `(profile="deck",w=2,h=.3,taper=,twist=,yoff=,xoff=,step=)` | 断面掃引。断面: round cord rail cornice base ribbon gutter deck square。`sweep(...) { p() p() }` と直接書いてもよい |
| `along P(step=1.5 か n=, x=(横ずれ), y=, start=, end=, pitch=1) {}` | 曲線に沿って並べる（+z が進行方向、`s` は距離、`t` は 0..1） |
| `swarm P(n, r, rv, jitter, clump, taper, min=) {}` | 魚群など。`min` は隣との最小間隔（省略時は群れの体積から自動）。+z が進行方向。`fish()` は鼻先が +z |
| `extrude(h=,bevel=,mat=) { p(x,z) ... }` `lathe(n=,rib=,amp=,scallop=1,twist=,smooth=,mat=) { p(r,y) ... }` | 平面形の押し出し / 回転体（リブつき） |
| `bake("鍵") { ... }` | 中身を 1 個の形にまとめて以後は使い回す（**最重要の増幅器**）。中の乱数は鍵で固定。鍵には変わる引数を全部入れる: `bake("Shop"+k+"_"+w)`。中の light も複製される。中の `tag` は数えない |
| `light(r=,power=,c=,h=,glow=)` | 光る球の灯り（周囲を照らす）。h は色相（70=暖色, 190=水色, 350=桃） |
| `plume(n=,h=,r0=,r1=,spread=,swirl=,trails=,dx=,dz=,gap=,rise=)` | 泡の過程: 発生源→上昇と渦→**跡に残る真珠の列**（trails 本。gap は真珠の間隔（隣どうしの半径の和の倍数）、rise は真上へ昇ってから流れに乗るまでの高さの割合） |
| `tag("hero","名前")` `zone("R1_west/A")` | ノルマの計上。kind は hero mid small trace story |
| `terrain_hill(r,h,pow)` `terrain_ridge("P",w,h)` | Terrain 段 |
| `terrain_flat(r,blend,paint)` `terrain_rect(w,d,blend,paint)` `terrain_road("P",w,blend,paint)` | Terraces 段。現在の y に均す。path の y が道の高さ |

全部品に共通: `s=`（拡大。別形にならない）、`mat="..."`（主材質）、`mat_<slot>="..."`（別部位。slot は `src/assets/*.cpp` の `c.add(…,"slot",…)`）。

### 性能の規則（守らないと全員のメモリが溢れる）
- 部品の数値引数を `rnd()` にしない（1 個ごとに別形になる）。形の違いは `var=irnd(0,5)`、大きさは `s=rnd(..)` か `scale(rnd(..))`、色は `tintrnd`。
- 建物は必ず `bake` し、5〜20 種を `scale / tint / roty` で使い分ける。1 担当の固有形状は**合計 600 万三角形以内**、1 bake は 60 万以内（遠景の家は 5〜20 万で十分）。インスタンス数は 20 万以内なら無料同然。
- `--stats` の "heaviest unique shapes" で確認する。

## 3. 自前の部品を足す（C++）
`sectors/<ID>/assets.cpp` に書く。名前は**必ず ID で始める**（例 `w1_oyster_rack`）。`sector.sh` が自動でコンパイルして読み込む。
```cpp
#include "grammar/asset.h"
#include "amplify/shapes.h"      // box, latheRib, sweepPoly, extrudePoly, extrudeZ, tubeAlong, sphereMesh, ellipsoid, archWall, archBand, gridMesh
ASSET(w1_buoy,"r h  striped buoy"){ float r=c.f("r",.3),h=c.f("h",.8);
  c.add(latheRib({{1e-6f,0},{r,h*.2f},{r,h*.6f},{1e-6f,h}},32),"body","coral_red");
  c.add(sphereMesh({0,h,0},r*.2f,16),"knob","gold");  c.light({0,h,0},.05f,lightcol(.10f,70,2.f)); }   // c.f/c.i/c.s で引数, c.rng が var ごとの乱数
```
`gridMesh(U,V,f(u,v))` は面の表が dP/du×dP/dv の向き（内向きになったら u を反転）。`"tip"` 模様の材質は頂点属性 `A.y`（根元0→先端1）を使う。部品名・材質名の一覧で足りる物は作らない。

## 4. 座標と全体配置（単位 m、+X 右、+Y 上、カメラは +Z から −Z を向く）
- 宮殿の広間は原点、床 y=0（x −9..9, z −10..+13）。姫は原点。主カメラは (1.9,1.75,7.4)→(−.6,4.2,−20)、縦画角 50°・横約 73°。広間は柱とアーチだけの開いた造りで、正面アーチと左右の柱間から外が見える。上空俯瞰は (0,95,70)→(0,0,−95)。
- 地面は宮殿前で約 −2、庭の奥で 0〜+3、青い水路（z≈−82 付近, 幅 25m, 深さ −6）、その奥は都市の斜面 +6 → +45（z −238 の峰）。必ず `H(x,z)` で確かめる。
- 軸線: 大階段 (0,0,−14) → 真珠の広場 (0,·,−48) → 大橋 z −68..−97 → 都市の門 (0,·,−100) → 大通り → アクロポリス (0,·,−238)。庭の小径は広場から西 (−34,−42) と東 (34,−44) へ。都市側の横道は門 (0,−100) から西 (−40,−108)→(−90,−125) と東 (42,−110)→(95,−128)。担当境界でこの点を必ず通すこと。

| ID | 範囲 | 色の基調 |
|---|---|---|
| R1_west | x −78..−12, z −72..+12 | 珊瑚色・薔薇色・真珠 |
| R1_center | x −12..12, z −14..−98（広場と橋） | 真珠白・金・水色 |
| R1_east | x 12..78, z −72..+12 | 薄紫・水色・真珠 |
| R2_west | z −96..−275, x < −(0.25·abs(z)+8)、x > −215 | 珊瑚色の家並み＋金緑の海藻林 |
| R2_center | z −98..−275, abs(x) < 0.25·abs(z)+8 | 真珠白・金・淡い桃 |
| R2_east | z −96..−275, x > 0.25·abs(z)+8、x < 215 | 薄紫・青緑の貝の塔＋巨大珊瑚林 |

高さの制限（奥を隠さない）: abs(x)<14 の中軸では z=−20 で y≤2、z=−45 で y≤4.5、z=−65 で y≤7（細い柱・泡の列は可）。庭の両脇は 14m まで。

## 5. ノルマと合格条件（全区画に適用）
- 各担当は `zone("<ID>/A")` `B` `C` の 3 区画。各区画に **目玉1・中物5以上・小物20以上（8種以上）・痕跡3以上・小さな物語1以上** を置き、置く所で `tag` する（tag は bake の外で）。
  - 目玉: 遠くから名前が言える固有の造形。中物: 建物・木・舟など。小物: 灯り・壺・貝・旗など。痕跡: 使われた跡・時間の跡（轍、踏み跡、欠けた石、堆積、付着、真珠の列）。物語: 見て分かる出来事（例: 迷子の子亀に灯りを差し出す灯台守…の形跡）。
- **埋めた密度が主役なしで成立すること**。後で評価者が (a) 全景 (b) 抜き打ちの寄り (c) 俯瞰 で監査する。次のものは不合格: 6m 以上の何も無い地面（広場・道は模様や跡があれば可）、宙に浮く・埋まる物、同じ建物が同じ向きで 3 つ以上並ぶ、正面だけで裏や屋根が無い建物、輪郭の単調な稜線、のっぺりした壁。
- 建物は common.sg の `House/Tower` だけで済ませない。担当の街に固有の建物規則を 5 種以上書く。混ぜて使うのはよい。
- 生き物は健康で愛らしく。骸骨・寄生・グロテスクは禁止。純白・純黒・無彩色の材質は禁止（OKLCH で C≥0.012）。板ポリ・画像貼り付け禁止。
- 霧とボケは使わない（監査が終わるまで禁止）。遠景も霧で隠せない前提で作る。
