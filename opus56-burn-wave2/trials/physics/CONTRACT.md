# CONTRACT — 『たまる たまる ボールプール』部品間の約束（正本）

## 遊びの中身（世界観の正本）
透明な大きなボールプールの断面を横から見ている。空の「くも」がボール・星・ハート・たまごを降らせ、どんどん溜まる。
山の上には小さな「おともだち」が乗っていて、**溜まるほど高く持ち上がり、のはら → ゆうやけのにじ → よぞら → おつきさま** へ昇っていく。
- **眠りが遊びになっている**：動かなくなった物は目を閉じて眠る（物理の眠り＝見た目の眠り）。何かが当たる・触ると「ぱちっ」と目を開ける
- **連鎖**：眠っている子をタップすると光って起き、触れ合う同じ色へ光が順に伝わる（音が1つずつ上がる）。伝わった数だけ、最後にくもから「おまけの星」が降る（連鎖→蓄積）。たまごは割れて小さな星やハートが十数個飛び出し、近くのたまごも誘って割れる（誘爆の連鎖）
- **蓄積**：減点・失敗・時間制限なし。溜まった高さがそのまま進み具合。一度光った子はほんのり光り続け、山が光で埋まっていく
- 満杯（600個）で到達の祝い → おともだちが月へ → 底の栓を抜くと全部ざばーっと流れ、次のおともだちでもう一度。先のおともだちは月に残る
- 操作：空をタップ／ドラッグ＝そこへくもが来て降らせる。山をタップ＝起こす・割る。山の中をドラッグ＝かき混ぜる
- プレイヤーは5歳児（文字がほとんど読めない）。**画面に文字・数字を一切出さない**。グロテスク・寄生虫・虫の群れ・怖い顔は禁止。蝶など綺麗な物は可
- 見た目の基準：市販の一流知育アプリ。つやのある樹脂玉・ふっくらした星の立体感、柔らかい光。のっぺりした単色塗り・絵文字・ただのグラデーション背景は不合格

## 絶対条件
- 第三者コードは使わない・実行しない・取得しない（Matter.js / Proton / Three.js 等すべて）。素の JS（ES modules）＋ WebGL2 ＋ Canvas2D ＋ WebAudio だけ。画像・音声・フォントの外部素材もなし（すべてコードで描く）
- 対象は iPad Pro 2020 横（Safari）。1366×1024（12.9型）と 1194×834（11型）、DPR 2。Safari にない機能は使わない（Canvas2D の `ctx.filter` 禁止。ぼかしは放射グラデーションか縮小拡大で）。入力はタップとドラッグだけ
- 色は `src/color.js` の OKLCH 関数で定義。純白・純黒・無彩色の灰は使わない。影は黒でなく暗い青紫
- 乱数は渡された `R()`（0〜1）を使い再現可能にする。`Math.random` 禁止
- 1ファイルは自分の担当だけ。他人のファイルは読むだけ。**git 操作（commit/checkout/stash 等）は禁止**（統合者が行う）
- 試作ページや試し撮りは `dev/<担当名>/`（git 管理外）に置く。`node tools/page.mjs dev/<担当名>/x.html dev/<担当名>/x.png` で撮影できる（コンソールの誤りも出る）。ページからは `/src/xxx.js` を import できる
- CPU は4コアを15人で共有。ブラウザ起動や10秒を超える計算は必ず `tools/slot.sh <コマンド>` で包む。1本は1分以内。時間計測だけ `QUIET=1 tools/slot.sh …`。自分が起動していないプロセスは止めない

## 座標と単位
- **世界座標**：px 単位、x=0 が水槽中央、y=0 が床、**y は上向き**。水槽の内幅 1240（x=±620 が壁）。壁の高さは見た目 1300
- 1歩 = 1/60秒。速度は px/歩、重力 0.3 px/歩²。玉の半径 17〜24、星・ハート 23〜28、たまご 38〜42、おともだち 44
- 600個で山の高さは約 800。溜まる段階の境（個数）：`0 / 110 / 260 / 430`、満杯 `600`。目盛りの高さはおよそ `個数×1.3`
- **カメラ** `cam={x,y,s}`：画面中央に来る世界座標と、世界1px当たりのCSSpx。床の下に64px分の余白。見える世界の高さは 1035（空の時）→ 1270（満杯時）へゆっくり引く（幅は常に1380以上見える）
- **画面座標**：CSS px、左上原点、y 下向き。**背景座標**：1600×1200、左上原点、y 下向き。画面全体を cover で覆う（上下左右 8% は切れることがある）
- 回転 `rot` はどの座標でも**見た目で反時計回りが正**（ラジアン）

## 描画 API — src/gl.js（担当2）
```js
const draw = new Renderer(canvas);            // WebGL2, premultiplied alpha
draw.resize(vw, vh, dpr); draw.camera(cam);   // 毎フレーム
const tex = draw.tex(canvas2d, {mip=true});   // → {w,h,...}。転送後 canvas は 1x1 に縮めて解放
draw.begin(); draw.space('world'|'screen'|'scene', {dx=0,dy=0,zoom=1}); // 以後の座標系（ずらし・拡大は視差用）
draw.sprite(tex, cx, cy, w, h, {rot=0, alpha=1, add=0, flip=false, tint=[1,1,1], ax=0.5, ay=0.5}); // 中心指定。add=1 で加算発光
draw.custom(fn)   // それまでの sprite を流してから fn(gl, uniforms{proj:Float32Array(9) 世界→クリップ, vw,vh,dpr,cam}) を呼ぶ
draw.end();
```
sprite は同じ tex が続く限り1回の描画にまとめる。文脈消失(webglcontextlost/restored)に耐える `draw.onRestore = fn`。

## 溜まる物の描画 — src/bodies.js（担当3）
`class BodyPass { constructor(draw); begin(); push(x,y,angle,r,kind,color,{pattern,lit,eye,ao,squash,seed,scale,look}); shadows(); flush(env, t) }`
- `kind`: 0 玉 / 1 星 / 2 ハート / 3 たまご。形は `src/physics.js` の `SHAPES` と輪郭が一致すること（外接半径 r）。`color`: ITEM_COLORS の番号。`pattern`: 0〜5（つや無地・しま・水玉・うずまき・きらきら入り・真珠）
- `lit` 0〜1（触った子の光り。1で内側から強く光る）／`eye` 0 開〜1 閉（眠り）／`ao` 0 表面〜1 山の奥／`seed` 0〜1（まばたきの時差など）
- `env`（場面の光）：`{ key:[r,g,b], keyDir:[x,y,z], sky:[r,g,b], ground:[r,g,b], shadow:[r,g,b], glow:0..1 }` 線形RGB。glow が大きい夜は lit と縁の光が目立つ

## 粒子 — src/particles.js（担当4。Proton の設計：発生器 Emitter・Rate・Initializer・Behaviour・Pool を自作）
```js
const P = new Particles({cap: 6000, R});
P.define('name', {max, init:[life(a,b), size(a,b), speed(a,b,angle0,angle1), zone(...), color(list), shape('dot'|'sparkle'|'ring'|'heart'|'petal'|'bubble'|'streak'), spin(a,b)],
                  act:[gravity(g), drag(k), drift(amp,period), fade(from,to,ease), grow(from,to,ease), colorTo(list), attract(k), swirl(k)], add:0..1});
P.emit('name', x, y, {n, color, vx, vy, scale, tx, ty});     // 一度だけ。世界座標
const e = P.stream('name', {perStep, x, y}); e.x=..; e.on=false;  // 流し続ける
P.step();                     // 1歩進める
P.count; P.write(buf)         // buf へ STRIDE=11 floats: x,y,size,rot,shape,r,g,b,a,add,stretch を書き、個数を返す
```
`src/particlepass.js`（担当4）：`class ParticlePass { constructor(draw); flush(P, t) }` 1回の描画呼び出しで全粒子。
## 粒子の演出 — src/fx.js（担当5）
`export function makeFx(P, R)` → 下記の名前の関数を持つ物：`land(x,y,v,color) wake(x,y,color,k) wisp(x,y,color,tx,ty) chainEnd(x,y,n) hatch(x,y,color) bonus(x,y) stage(k,x0,x1,y) finale(t) fireworks(x,y,color) drain(x,w) friendPop(x,y) touch(x,y) stir(x,y,vx,vy) pour(x,y,color) ambient(stage, view)`（色は ITEM_COLORS の番号。view={x0,x1,y0,y1} 世界座標）

## 場面 — src/scenes/s0.js〜s3.js（担当6〜9）
```js
export default {
  env,                                          // 上記
  layers(R),                                    // → [{canvas, par}] 奥から順。先頭は不透明の空。canvas は 1600×1200 の全面用（空は半分の解像度可、手前は最大 2400×1800）。最大4枚。par 0〜1 は視差の強さ
  sprites(R),                                   // → {名前: canvas2d} 小物（最大12個、各512px以下）
  after(k, d, S, t, st)                         // 任意。層 k を描いた直後に、その層と同じ視差のまま呼ばれる（雲を木の後ろに流す等）
  draw(d, S, t, st)                             // 毎フレーム、全層の後。d=draw（space('scene')済み）、S={名前: tex}。t 秒。動く物を描く
}
```
`st = { p:段階内の進み0..1, excite:0..1 直近のにぎやかさ, chain:連鎖中0..1, rnd:固定の乱数配列(64個 0..1) }`。
山が下から画面の 5〜20%（場面0）、20〜38%（1）、38〜52%（2）、52〜62%（3）を覆う。**見せ場は上 6 割**に置き、左右端にも飽きない物を。場面が変わった瞬間に「わあ、ちがうところに来た」と分かる、色も主役も大きく違う絵にする。
## 水槽 — src/tank.js（担当10）
`class Tank { constructor(draw); back(st); front(st); }`（space('world') 済み）。`st={ marks:[143,338,559,780], level:高さpx, reached:0..4, open:床の開き0..1, plug:0..1 栓の見せ具合, plugPull:0..1, t, env, finale:0..1 }`。奥の板・左右のふかふかの柱・ガラスのつや・床の扉（左右に開く）・柱に付いた4つの絵の目盛り（花/虹/星/月。届くと灯る）・栓（引っぱりたくなる輪つき。世界座標 x=0,y=-20 付近、当たり半径60）
## おともだち — src/friend.js（担当11）
`export const FRIENDS=4`（0 ユニコーン 1 うさぎ 2 ねこ 3 くま。みな丸くて同じ世界の子）。`class Friend { constructor(draw, kind); step({vx,vy,ground,covered,look:{x,y}|null,mood:'play'|'joy'|'sleepy'}); draw(x,y,r,angle,{scale,alpha}) }`、`static icon(draw, kind)` → tex（月に残る小さな姿）
## くもと手本の手 — src/cloud.js（担当12）
`class Cloud { constructor(draw); step({x,y,pouring,charge:0..1,stage,look}); draw(); }`（世界座標。口から物が落ちる位置 = (x, y-40)、幅約230）、`class Hint { constructor(draw); show(kind,x,y,x2,y2); hide(); step(); draw(); }` kind: 'pour'（空を左右になぞる）'tap'（つつく）'stir'（山をかき混ぜる）'pull'（栓を下へ引く）。画面でなく世界座標
## 音 — src/audio.js（担当13）
`class Sound { unlock(); play(name,{k,pan,v}); music(stage|'finale'|'rest'); step(state); muted }`。name: `land wake chain chainEnd crack hatch bonus stage finale drain plug friend pour stir pop`。すべて WebAudio で合成。同時発音の上限と 'land' の間引きを内蔵
## 遊びの規則 — src/game.js（担当14。DOM に触れない。Node だけで動く）
```js
const g = new Game({seed=1, sleepMode=2, friend=0});
g.step();                                     // 1歩
g.pour(x, on, y); g.tap(x, y); g.stir(x, y, dx, dy); g.pull();   // 世界座標
g.isPile(x, y)                                // その点が山(物の上)か空か
g.world                                       // 物理。以下は物体番号 i の配列
g.color[i] g.pattern[i] g.kind[i](0-3, おともだちは 9) g.lit[i] g.eye[i] g.scale[i] g.seed[i] g.ao[i] g.squash[i]
g.friend  g.friendKind  g.count  g.level(高さpx)  g.stage(0..3)  g.p(段階内0..1)  g.total(全体0..1)  g.excite  g.chaining
g.cloud = {x, y, pouring, charge}  g.phase = 'play'|'finale'|'plug'|'drain'|'rest'  g.floor(開き0..1)  g.loops  g.done=[月に残った friendKind...]
g.events                                      // その歩で起きた事の配列（読んだ側が空にする）
```
events: `{type, x, y, ...}` type = `land{v,color,kind} wake{color} light{k 連鎖の何番目,color} chainEnd{n} crack hatch{k,color} bonus{n} stage{to} finale plugReady drain rest loop{friend} friendPop friendLand stir`
## 組み立て — build.mjs（担当15）
`node build.mjs` → `src/main.js` を起点に ES modules を1つにまとめ `index.html` に埋め込む（外部通信ゼロの単一ファイル）。`src/main.js` と `src/view.js` は統合者（本体）が書く。
検証フック `window.__game = { g, state(), step(n), tap(x,y), pour(x,on), stir(..), goStage(k), spawn(n), pull(), freeze(bool), sleepMode(m), draw() }`
