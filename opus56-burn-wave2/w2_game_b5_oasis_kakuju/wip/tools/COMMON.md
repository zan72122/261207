# 共通の決まり（担当者全員）
対象：ブラウザで遊ぶ WebGL2 ゲーム『砂の海に浮かぶ月の泉と砂漠の姫』の「第2次拡充版」。遊ぶ人は5歳児、機材は iPad Pro 2020 の Safari。操作はタップとドラッグ（2本指で寄り引き）だけ、文字は出さない。暮らしの遊び（すわる・お茶・星座・なつめやし・らくだ・渡し舟）を足した版で、最後の仕上げをしている。返答も記録も日本語。

## 作業場
- 記号：S=/tmp/claude-0/s/424984452208/scratchpad 、NN＝自分の番号
- 始めに `$S/w/mk.sh NN` を1回。自分専用の作業場 `$S/w/NN/`（src・tests・tools・semantics.json・WORLDVIEW.md・dist）ができる。以後はその中だけで作業する
- **`/home/user/261207/` の下と、ほかの人の作業場は読むだけ。書き換えない。git の commit／push もしない（自分の作業場の中の git は自由）**
- 直したら `node build.mjs --dev` で dist/game.js を作る（1秒）。`assets/` は共有のリンクなので書き換えない
- 画面を使う命令は必ず順番待ちを通す：`$S/w/slot.sh <上限秒> node tests/…`（4コアの機械を15人で使う。同時に動くのは4本まで。待ち時間は上限秒に数えない）。Bash の timeout は 600000 にする。1本は110秒以内、ふつうは60秒以内に。待つあいだにコードを読む
- 描画は重い（CPUで描く）。数で確かめられる事は `g.step` だけで測り、絵は必要な枚数だけ、ふだんは `"w":796,"h":556`。まとめて1回の台本に入れる。1人あたり画面の実行は15回までを目安に
- 一時ファイルは作業場の中へ。自分が起動したプロセスだけを止める。外のサイトへ何も送らない。サブエージェントを新しく起動しない
- 終わりの目安は、始めてから50分以内

## 触ってよい範囲
- 自分の担当の関数だけを、小さく直す。書式（1行が長い密な書き方、短い日本語の注釈）は今のコードに合わせる。関係のない整形・改名をしない。ほかの担当と同じファイルを触る事があり、差分は本体が順に取り込む
- **新しい物・遊び・印・文字を足さない。** 世界観（WORLDVIEW.md）に関わる判断が要る時は、直さずに提案として書く
- 絶対：グロテスク・寄生虫の描写なし、文字なし、操作はタップとドラッグだけ、純白・純黒・無彩色だけの面を作らない
- 点数を付ける講評はしない。担当の「直す」「測る」だけをする
- 担当外の欠陥を見つけたら、直さず報告の最後に1行で書く
- コードや文書にモデル名を書かない

## 出す物（`$S/out/NN/`）
1. `patch.diff`：`cd $S/w/NN && git add -A && git diff --cached --no-color base… ` ではなく、単純に `git add -A; git diff --cached HEAD > $S/out/NN/patch.diff`（dist は入らない）。作業場の中で commit した場合は最初の commit との差にする。直す物が無かった時は、無いと書く
2. `report.md`：①直す前の数値や絵 ②原因（ファイルと関数） ③直した事 ④直した後の同じ物差しの数値や絵 ⑤影響しそうな所 ⑥残った弱い所・確かめられなかった事 ⑦担当外で見つけた物。確かめた事と推測を分ける
3. 前後の絵（本当に見せる価値のある物だけ、4枚まで）、測った値の JSON
4. 検査を足した時は `tests/` の中に入れて patch に含める。終わりに合格・不合格を返す作りにし、60秒以内で終わらせる
最後の返事は、report.md の要点だけを15行以内で。

## 動かし方
`node tests/shot.mjs <保存先の接頭辞> '<JSON>'`。JSON は `[{"n":"名","js":"…","w":796,"h":556}, …]`。順に実行して <接頭辞><名>.png に保存し、js の return 値を表示する。js の中では `g`＝ゲーム、`run(コマ数)`＝1/60秒ずつ進める（計算だけ）、が使える。数だけ測る台本は `tests/page.mjs` の `open()` を使う（手本は tests/life.mjs、tests/child.mjs）。
- 前の段で `window.G=g.game;window.L=G.life;window.M=L.mount;window.C=g.camel;` と入れておくと次の段でも使える
- `g.place(x,z,向き)` 姫を置く。`G.walkTo(x,z)` 歩かせる。`G.use(番号)` その物に触る。`G.tap(u,v)` 画面の割合座標で本当に触る（左上が0,0）。物を狙う時は `const q=g.cam.project([x,y,z]);G.tap(q[0],q[1])`（画面座標は描いた時か `g.cam.matrices(w,h)` で更新される）。`G.princess()` 姫、`G.foxTap()` 子ぎつね、`L.hold` 持っている実の数
- `L.map()` 暮らしの続きがある物の番号の表（rest/tea/stars/dates/ride/ferry）。`g.objs.at(番号)` 位置、`g.objs.name(番号)` 名、`L.seats.get(番号)` 席（fx,fz が前に立つ所）
- 夜へ：`G.round=1;G.due=1.02;G.fill=.97;` のあと `G.phase==='glow'` まで run（約1000コマ）。`G.phase`（play→hush→bloom→glow→ebb）、`G.pt` 局面の秒。昼のままにする時は毎コマ `G.due=.2;G.fill=.2`
- `G.idle` は指で触られない秒数。`G.use()` を台本から呼ぶだけでは0に戻らず、55秒で遊びから自動で降りる。長い台本では毎コマ `G.idle=0`（視点の自動の動きには idle≥1 が条件の物もあるので注意）
- らくだ：`g.place(14,10,2);run(20);G.use(M.id)` のあと `L.cur&&L.cur.n==='ride'&&C.up` まで約900コマ。乗ったら `G.walkTo(x,z)`。`M.tap()` で降りる
- 渡し舟：glow の時に `G.use(L.map().ferry[0])`。`F=L._f`（または L.ferry）の `F.st` が come→wait→board→sail→off→return→home。`F.docks` 乗り降りの場所
- 視点を固定して撮る：`const c=g.cam;const v={yaw:Y,pitch:P,dist:D,tgt:[x,y,z]};c.cine={...v,tgt:v.tgt.slice()};c.ck=1;L.cam={...v,set:1};L.cs=0;run(50);`（終わりに `L.cam=null;c.cine=null;c.ck=0`）。ただし遊ぶ人が見るのは普段の視点なので、そちらを主に
- 姫の骨 `g.rig.T[g.rig.B.chest]` は大人寸法。世界へは0.8倍。`g.pos` は世界
- 道 `G.flow.walk(a,b,deep,wide)`、升に合わせる `G.flow.snap(x,z,r)`（返り値の升から世界へは `((q%256)-128)*.5, ((q/256|0)-128)*.5`）
- 視点から主役までのふさがり具合 `g.picker.veil(g,eye,tgt,fov)`（0..1）
- 既にある検査：`tests/life.mjs [席,お茶と実,らくだ,監査の確認,監査の確認2,舟]`（名を絞ると速い）、`touch_all.mjs`、`shelter.mjs`、`fingers.mjs`、`stretch.mjs`、`live.mjs`、`child.mjs 2 150`。自分の直しに関わる物だけ流す（全部は本体が流す）
- 直前の監査の画像と台本は `$S/audit3/`（`shots/` と `s*.json`）。読むだけ
