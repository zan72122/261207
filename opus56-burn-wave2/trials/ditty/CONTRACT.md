# 部品どうしの約束事（作り手向け）

『もりの おんがくかい』：5歳児が iPad 横画面で遊ぶ。森の動物をさわると楽器が鳴り、集まるほど音楽が厚くなる。夕やけ → ほたるの夜 → 月夜 → 大えんそうかい → 朝、と進む。

## 世界観の線（全員）
- 絵本の切り絵人形。やわらかい筆あと、丸い形、深い紫がかった影（黒は使わない）。手本は `game/js/puppet.js` のうさぎと `game/js/world.js` の森
- **画面に文字・数字を出さない**。こわい・気持ち悪い・虫がたかる・寄生するものは禁止。失敗や減点もない
- 光は「動物それぞれの色」。mari #ff9db0 ／ bass #ffb060 ／ drum #ffd45e ／ harp #ffe9a8 ／ acc #a6e36a ／ shake #ff8f5a ／ oca #8fc8ff ／ vln #ff7a6a ／ glock #d0a6ff
- 動きは音に合わせる。`beat`（拍の小数）を使い、跳ね・ゆれは `Math.abs(Math.sin(beat*Math.PI))` を基本にする

## 技術の線（全員）
- 素の JavaScript。`'use strict'` の普通の `<script>`（ES modules にしない）。1ファイル＝1つのグローバル。外部ライブラリ・画像・音声ファイルは使わない
- 読み込み順：util → compose → tone → music → puppet → animals_*.js → world → sky → flora → fx → guide → game → main
- 座標：高さ1000、横の中心が x=0（4:3 で x は約 ±667、安全圏は ±620）。y は下が大きい。地平線は y≈505、動物が立つのは y 600〜930。`World.S`＝1単位あたりの画素数
- 描画関数の `g` には、この座標への変換がもう掛かっている。`save/restore` で元に戻して返す
- 毎コマの `createRadialGradient` や大きな `shadowBlur`、`ctx.filter` は使わない（Safari で遅い・効かない）。光は `U.glow(色)` の絵を `globalCompositeOperation='lighter'` で置く。複雑な絵は `U.cv` に1回描いて使い回す。`resize()` で `World.S` に合わせて描き直す
- 毎コマの配列・オブジェクトの使い捨てを避ける。粒の数には上限を付ける
- `dt` は秒（最大0.05に切ってある）、`t` は秒、`beat` は拍

## 触ってよい範囲
- **自分の担当ファイルだけを書く**。ほかの人のファイルに直したい所があれば、直さずに報告に書く
- git の操作（add / commit / stash / checkout など）はしない。取り込みとコミットは本体が行う
- 途中の画像などは `/tmp/claude-0/s/476857719584/scratchpad/<担当番号>/` に置く
- この機械は4コアを15人で分け合う。重い処理は1回1分以内・並列は2つまで。**時間を測る時だけ** `flock /tmp/claude-0/s/476857719584/scratchpad/cpu.lock <コマンド>` で順番を待つ
- ブラウザは `measure/browser.mjs` の `serve()` と `chromium` を使う（Playwright は入っている。新しく入れない）
- Ditty の原典は `/tmp/claude-0/s/476857719584/scratchpad/ditty_src/gh/ditty-main/` にある。**読むだけ。実行もコードの写しもしない**

## 部品の窓口
| グローバル | ファイル | 窓口 |
|---|---|---|
| `Compose` | compose.js | `song(seed, level) → { root, bpm, swing, motif, home, plan(n), pass(n, {here:Set, lift, over}) }`、`pass → { n, plan, key, tonic, bpm, chords[16], theme, line, singer, ev:[{p,t,n,m,v,lead}] }`。時間は16分音符、1周256。`LEVEL`＝変奏の強さ0〜4 |
| `Tone` | tone.js | `tasks:[{id, make()→Float32Array}]`、`INST`、`SFX`、`SR=32000`、`room(ch, sr)`、`nearest(inst, midi)` |
| `Music` | music.js | `load(seed, level)`、`start()`、`join(part, on)`、`next(opts)`、`finish()`、`sing(part, i, when)`、`steps(n)`、`fx(id, vel, rate, when)`、`chime(d, vel, when)`、`mute(part,on)`、`unlock()`、`sleep()/wake()`、`offline({...})`、`stats` |
| `Animals` | puppet.js, animals_*.js | `Animals.def(id, { name, color, size, h, bake(kit)→部品, draw(g, 部品, s, kit), peek(g, 部品, s, kit) })`。`s` の中身は puppet.js の `draw` の上の説明どおり |
| `World` | world.js | `PAL`（場面0〜4の色）、`LAMPS:[{x,y,l,ph,s,tier}]`（112個、tier 0〜3）、`TIERS`、`HIDE`（しげみ4か所）、`TREE`、`S`、`W` |
| `Sky` | sky.js | `resize()`、`update(dt, t, beat, scene)`、`draw(g, t, beat)`（背景のあと、木の前）、`shoot()` 流れ星を出す、`hit(x,y)→null|{type:'star'|'moon', x, y, o}`、`tap(h)`、`concerts=n` で終えた音楽会の数だけ星座が残る、`trace()` 新しい星座を2拍ごとに描き足す |
| `Flies` | sky.js | ほたる。`count=n`、`update(dt, t, fingers:[{id,x,y}])` 指の近くのほたるはついて来る、`release(id)→[{x,y,color}]` 指を離した時に連れていたほたる（場面側が光に変える）、`draw(g, t)` |
| `Flora` | flora.js | 下の「花」 |
| `FX` | fx.js | 下の「光」 |
| `Guide` | guide.js | 下の「手引き」 |

### 花（flora.js）
`resize()`／`update(dt, t, beat)`／`plant(x,y,color,size=1)` 小さな花が生えて残る（上限150。超えたら古い花を大きくする）／`flowers`／`bell(x,y,color)→{x,y,color,grow,hit}` 橋になる「すずらんの灯り」（上限14）／`bells`／`removeBell(b)`／`mush`（しずむきのこ3つ、場所は固定 x=±430前後・y 600〜640 と x=60,y=950）／`items()→[{y, draw(g)}]` 動物と前後を並べ替えて描く一覧（使い回す配列でよい）／`links(g, list, t, beat)` 動物と花をつなぐ、つるの飾り。`list=[{ax,ay,bx,by,color,pulse}]`、pulse は null か 0〜1（光の玉が a→b へ走る位置）／`hit(x,y)→null|{type:'bell'|'flower'|'mush', x, y, o}`／`poke(h, vel)` ゆれる・光る／`sweep(x,y)→数` 指が通った所の花がなびき、光った数を返す（同じ花は0.4秒おき）／`bloom(k)` 0〜1 山場で全部の花が光る／`clear(keep)` keep 本だけ残して、花びらになって消える

### 光（fx.js）
`resize()`／`update(dt, t, beat)`／`orb(x, y, color, lampIndex|null, {delay, onHit})` 光の音符が弧を描いて飛び、`World.LAMPS[i]` に着くとその実が灯る（null なら木の中心へ吸われて消える）。1回 0.9秒前後／`lit`：灯った実の色の配列（index→color|undefined）／`setLit(i,color)`／`clearLamps(done)` 実が花びらになって散る／`lamps(g, t, beat)` 糸でぶら下がる実。まだの実は小さなつぼみ、灯ると丸い提灯・星・しずく・音符の4つの形で光る。**いまの段（`tier`）のつぼみだけは、少し明るくまたたく**／`tier=0..3`／`wave()` 灯った実が下から上へ波打って光る／`burst(x,y,color,n)`／`rise(x,y,color)` 音符のかたちが浮かんで消える／`ring(x,y,color)` 触った所の輪／`trail(id,x,y)`・`endTrail(id)` 指の光の尾／`firework(x,y,color)` 花の形の花火／`petals(n, color)` 画面全体にふる花びら／`leaves(n,color)` 木からの落ち葉／`blossom=0..1` 山場で木が満開になる度合い（木の上に花が咲き重なる）／`over(g, t)` いちばん手前に描く

### 手引き（guide.js）
`resize()`／`update(dt, t)`／`draw(g, t, beat)`／`tap(x,y)` 白い手袋の手が、そこを軽くたたく見本をくり返す／`drag(x1,y1,x2,y2)` つまんで運ぶ見本／`hide()` すぐ消える／`intro(g, t, k)` 始まりの画面。k は 1→0 で消える。**文字なし**で「さわって始める」と分かる絵（音符の光の輪が画面の中央下、うさぎ (0,800) のまわりで脈打つ）／`turn(g, W, H)` 縦向きの時に、端末を横にする絵
