# つなぎ目の約束（全担当が読む）

作業フォルダ：`/home/user/261207/opus56-burn-wave2/trials/sound2/`（以下、道はここから）

## 0. 守ること
- **自分の担当ファイルだけを書く。** ほかの担当のファイルは読むだけ。直してほしい時は報告に書く
- **第三者のコードを使わない・写さない・実行しない。** Three.js なども使わない。全部を自作する。録音もゲームに使わない
- git の操作（add・commit・push・checkout など）はしない。取り込みは本体が行う
- ブラウザを使う時は必ず `tools/slot.sh node …` で順番を待つ（機械は4コアを15人で共有）。時間を測る時だけ `tools/slot.sh --alone …`
- 1回のコマンドは1分以内を目安に。自分が起動した物だけを止める。使い捨ての出力は `/tmp/claude-0/s/034418429988/scratchpad/<担当番号>/` に置く
- 素の `<script>` で読む。ES モジュールは使わない（検査用の .mjs は別）。1ファイルに大域の名前は1つだけ（`var X = …`）。ファイルを直接開いても動くこと
- コードは短く。注釈は日本語で、「なぜ」だけを書く。iPad Pro 2020 の Safari で動く書き方にする
- 終わったら、作った物・確かめた方法と結果・残った弱点を、短く報告する。確かめていないことは、確かめていないと書く

## 1. 世界
木のぬくもりのある子ども部屋。朝、床の丸い敷物の上に大きな木の**おもちゃ箱**がある。中のおもちゃは**眠って**いて、触ると音を出して**目をさます**。目をさました仲間が増えるほど、音が隣へ**はねて**つながる。
- 遊ぶ人は5歳。文字・数字は画面に出さない。操作は**タップとドラッグだけ**
- 怖い物・気持ち悪い物・虫は出さない。失敗や時間切れもない
- 見た目：ツヤのある塗りの木のおもちゃ、やわらかい昼の光、くすみのない明るい色。角は丸い。手づくりの良い玩具のよう
- 色の決まり：木 `#d9a066`／金属 `#f2c14e`（真ちゅう）／水 `#56b8e6`／紙 `#f4efe4`（赤い折り目 `#ef7d6b`）／ガラス `#f2a7c3`（うすい桃色）／太鼓 `#e4483f`＋白い皮＋金のひも／ゴム `#5cc16f`（黄色い星）／豆 `#f08a3c`（マラカス、黄の水玉）
- 音の粒（ビーズ）の色は、上の素材の色と同じ

## 2. 段階
1. **朝・めざめ**（stage 0）：箱からおもちゃが出てくる。3回触ると起きる。触るたびに色つきのビーズが飛び、起きた仲間の頭を順にはねて（**連鎖**）、ガラスのびんに入る。びんに溜まる（**溜まる物1**）と箱が開き、次のおもちゃが出る。8個そろって全員起きたら次へ
2. **夕方・がっそう**（stage 1）：敷物から丸い回る舞台がせり上がる。おもちゃを**ドラッグ**して乗せると合奏に加わる。壁の電球かざり16個が、乗せる・触るで灯っていく（**溜まる物2**）
3. **夜・ほしの音楽会**（stage 2）：壁が下りて夜空になる。触るとビーズが花火になり、空に星が残る（**溜まる物3**）。空をなぞると星がきらきら鳴る。星が24個で線がつながり絵になり、びんのビーズが全部とび出す大団円。おもちゃは箱へ帰り、箱にシールが1枚増えて、別の音階・別の曲で朝に戻る

## 3. 座標と画面
- y が上、床は y=0、カメラは +z 側から -z を見る。1＝約10cm。基準の画面は 1194×834（4:3 の横）
- 標準カメラ：`eye [0,6.6,12.6]`、`at [0,1.15,-0.2]`、`fov 0.50`。見える幅は z=0 で左右およそ ±5
- おもちゃの原点は足もとの中心。半径およそ0.6、高さ1.0〜1.5。正面は +z
- 朝の置き場所：前列 z=2.3 に x=-3.6,-1.2,1.2,3.6／中列 z=0.15 に x=-2.5,0,2.5／奥左 (-4.1,0,-1.7)。箱は (0,0,-2.7)（幅2.6・奥行1.6・高さ1.5）、びんは (4.1,0,-1.7)。奥の壁は z=-5
- 夕方：丸い舞台は中心 (0,0,-0.2)、半径2.5、高さ0.35。箱は (0,0,-3.7) へ下がる。乗っていないおもちゃは、左右 x=±4 と手前に並ぶ

## 4. 描画 `GL`（js/gl.js）
`GL.init(canvas)`／`GL.resize(dpr)`／`GL.mesh(built,{glass})` → 形の札／毎コマ `GL.begin({eye,at,fov,day,time})` → `GL.draw(札, 行列, {tint:[r,g,b], glow:0〜, alpha})`・`GL.ball({x,y,z,r,c:[r,g,b],glow})`・`GL.spark({x,y,z,size,c,a,kind})`（足し算の光。kind 0ぼんやり 1四つ星 2輪 3尾） → `GL.end()`。
`day`：0朝・1夕方・2夜（途中の値あり）。色は計算用の明るさ（`hex('#…')` で変換）。`GL.project([x,y,z])`→`[px,py,奥行]`、`GL.ray(px,py)`→`{o,d}`、`GL.size`、`GL.stats`、`GL.quality(段)`

## 5. 形 `Mesh()` と行列 `M4`（js/mesh.js、完成ずみ）
`Mesh().mat({color,rough,metal,pat,emit}).save().move().turn('x'|'y'|'z',角).scale().sphere(r).box(w,h,d,r).lathe([[半径,高さ]…]).tube(path,r).torus(R,r,弧).disc(r).tri(a,b,c).warp(f,from).load().build()`
`pat`：0無地 1木目 2布 3紙 4磨いた金属 5木の床 6つぶつぶ。`M4.trs(x,y,z, rx,ry,rz, sx,sy,sz)`・`mul`・`inv`・`apply`。1つのおもちゃは 6000 三角形まで

## 6. おもちゃ（js/toys/<素材>.js）
```js
Toy.define('wood', { r:.62, h:1.2,          // 触る判定の半径と高さ
  build() { return { body:{mesh:Built}, 部品名:{mesh:Built, glass:true?}, ...Face.parts(.5) }; },
  pose(st) { return [[部品名, 行列, {tint,glow}?], …]; } });   // 原点は足もと
```
`st`：`t` 秒、`hit` たたかれたばね（-1〜1、0で静止。たたいた瞬間に約1で、ゆれて0へ）、`awake` 0眠り〜1起きた、`blink` 0〜1、`beat` 合奏で鳴った瞬間1→0、`hot` 0〜1（光る度合い）、`seed`。素材らしい動き方をすること（木はこつんと傾く、紙はくしゃっとする、など）。眠っている間はゆっくり息をする。顔は `Face.pose(st, 顔の中心の行列)` を必ず使う（js/toys/face.js、完成ずみ）
確認：`preview.html?toy=wood&awake=1&hit=0.5&yaw=0.4&t=1`、`?toys=1` で全部

## 7. 部屋・舞台・夜・びん・光
- `Room`（js/scene/room.js）：`Room.build()`、`Room.draw(s)`。s＝`{t, day, open:0〜1(壁が下りる), lamps:[16個の0〜1], lid:0〜1, shake:0〜1, boxZ, round:何周目, stickers:枚数, rug:1}`。`Room.lamp(i)`→電球の位置、`Room.mouth(boxZ)`→箱の口の位置
- `Stage`（js/scene/stage.js）：`Stage.build()`、`Stage.draw({t, rise:0〜1, spin:角度, pads:[8個の0〜1光る], beat})`、`Stage.pad(i, spin, rise)`→`[x,y,z]`
- `Night`（js/scene/night.js）：`Night.build()`、`Night.draw({t, open:0〜1, stars:[24個の0〜1], link:0〜1, round})`、`Night.star(i, round)`→位置。つながる絵は周ごとに変わる（4種）
- `Jar`（js/scene/jar.js）：`Jar.build()`、`Jar.drop({x,y,z,c,vx,vy,vz})`（口の真上あたりから入れる）、`Jar.step(dt)`、`Jar.draw({t, goal:0〜1, full:0〜1, pos})`、`Jar.count`、`Jar.mouth`、`Jar.burst()`→外へ飛び出す粒の一覧 `[{x,y,z,vx,vy,vz,c}]`、`Jar.onLand=(強さ,粒の数)=>{}`、`Jar.reset()`
- `Fx`（js/scene/fx.js）：`Fx.puff(p,c,n)`、`Fx.ring(p,c,size)`、`Fx.hop(from,to,c,dur,cb)`（ビーズが弧で飛ぶ。着いたら cb）、`Fx.rocket(from,to,c,mat,cb)`（素材ごとに形の違う花火）、`Fx.trail(p,c)`、`Fx.step(dt)`、`Fx.draw()`、`Fx.busy`

## 8. 遊びの決まり `Rules`（js/rules.js、絵も音も触らない計算だけ）
`Rules.create({seed, round})` → `R`。入力：`R.tap(id)`、`R.drop(id, 場所番号|null)`、`R.landed(色)`（ビーズがびん／電球／空に着いた）、`R.sky()`、`R.tick(dt)`。出力：`R.take()` が起きた事の一覧を返す：
`{type:'out',ids}` 箱から出る／`{type:'bead',from:id,path:[id…],to:'jar'|'lamp'|'sky',i}` ビーズが path の仲間をはねて to へ／`{type:'wake',id}`／`{type:'goal',n}` びんが線に届いた／`{type:'stage',n}`／`{type:'join',id,pad}`・`{type:'leave',id}`／`{type:'lamp',i}`／`{type:'star',i}`／`{type:'finale'}`／`{type:'home'}`／`{type:'next',round}`／`{type:'hint',kind:'tap'|'drag'|'sky',id}`・`{type:'hintOff'}`
状態：`R.stage`、`R.toys[id]={out,taps,awake,pad}`、`R.jar`、`R.goalRatio`、`R.lamps`、`R.stars`、`R.age`

## 9. 触る `Input`（js/input.js）と手の合図 `Hint`（js/hint.js）
`Input.attach(el, {pick(x,y)→id|null, tap(id,x,y), sky(x,y,先頭か), grab(id,x,y)→bool, move(id,x,y), drop(id,x,y), first()})`
`Hint.tap(x,y)`、`Hint.drag(x1,y1,x2,y2)`、`Hint.sky(x1,y1,x2,y2)`、`Hint.off()`

## 10. 音（js/snd/）
- `Snd`（core.js）：`Snd.build(ctx,dest,{seed,volume,wet})`、`Snd.strike({mat,t,f,deg,v,damp,soft,pan,prio,out,seed})`、`Snd.swish(…)`、`Snd.freq(段)`、`Snd.scale(番号)`、`Snd.live`・`sources`・`fade`
- `MATERIAL`（material.js）：素材の表。`Touch.tap(mat,{now,v,pan})`（touch.js）：連打の受け止め。`Touch.CFG` で部品を1つずつ切れる
- `Band`（band.js）：合奏。`start(now,seed)`、`join(mat)`・`leave(mat)`、`update(now)`、`take(now)`→鳴った音の一覧、`stop()`
- `Cue`（cues.js）：出来事の音。`lid() out(i) wake(mat) bead(何個目,pan) goal() lamp(i) join(mat) rocket(pan) burst(mat,pan) star(i) stroke(x) night() finale() home()`。**素材の表の音だけを組み合わせて作る**
- `Start`（start.js）：音の開始と中断。`Start.arm({seed,onReady})`、`Start.ready`、`Start.tap(mat,opt)`（まだ鳴らせない時は、最後の1つだけ少しの間とっておく）、`Start.sleep()`・`wake()`
- 読む順：material, core, touch, band, cues, start
