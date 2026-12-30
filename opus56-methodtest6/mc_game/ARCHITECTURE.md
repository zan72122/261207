# ARCHITECTURE — 部品の約束事

作る前に `WORLDVIEW.md` を全文読む。食い違ったら WORLDVIEW が優先。WORLDVIEW に無い物は出さない。

## 全体

- three.js r188（WebGL2）。材質は全部 `src/render/lib.js` の `mat({vs,fs,uniforms})` で作る自作シェーダー。three の標準材質は使わない（光がそろわないため）。
- 単位は m。y が上。箱（掘れる範囲）は x,z=−11.2〜11.2、y=−12.4〜10。丘の頂上は (0, 約8, 0)。野原は箱の外まで続く。ほるの背は約 0.9 m。
- 密度場 `src/core/field.js`：f>0 が土、f<0 が空気、値はおよそ表面までの m。`sample` `normal`（空気側の法線）`raycast` `ground(x,y,z)`（真下の床の高さ）`dig` `beginDig/stepDig`。**当たり判定は全部これを読む**（三角形の網は見た目専用）。
- 網 `src/core/mc.js`、丘の設計図 `src/game/layout.js`、置き場の一覧 `src/game/place.js`（件数の正本。`settle(F,e)` で表面に合わせる）。
- 光：`src/core/light.js` の 32³ の格子。光る物は `light.set(id,x,y,z,r,g,b)` で登録するだけで、まわりの全部の材質が照らされる。1 点の強さは 8〜40 くらい。消す時は `light.del(id)`。動く光を毎コマ登録するのは 3 個まで。
- シェーダー：`Surf` を埋めて `shade(s,P)` を呼び、`outC=vec4(fogged(shade(s,vP),vP),1.)` で出す（線形 HDR）。1 を超えた明るさは後処理でにじむ。地面に付いている物は頂点シェーダーで `wobble(p,n)` を足す（さわった時に土といっしょにゆれる）。
- 色は `src/render/color.js` の `okl(L,C,H)`（OKLCH→線形）。純白・純黒・無彩色の灰は使わない。

## 部品の形

部品は `class X{constructor(ctx){…} update(dt,t){…}}`。`ctx` は次を持つ（`src/dev/stage.js` の戻り値 S がそのまま使える）。

| 名前 | 中身 |
|---|---|
| `scene camera renderer THREE G` | three と共通 uniform |
| `F light terrain sky post tex` | 密度場・光・地形・空・仕上げ・素材 |
| `R` | 種つき乱数。**Math.random は使わない**（撮影と検査を再現するため） |
| `bus` | 出来事：`on(name,fn)` `emit(name,data)` |
| `fx` | 粒の演出（無い時もある。`ctx.fx?.burst(...)`） |
| `snd` | 音（`ctx.snd?.play(name,{p:[x,y,z],gain,pitch})`） |
| `mole` | `{pos:Vector3, dir:number}` ほるの今の場所（無い時もある） |

さわれる物を持つ部品は、次も持つ。
- `kind`（文字列）、`items`（配列。各要素に `p:[x,y,z]`、`r` 半径、`on` 有効か）
- `pick(o,d)`：視線（原点 o・単位向き d、どちらも `[x,y,z]`）に最初に当たった物を `{t,i}`、無ければ `null`。5歳児の指なので、見た目より少し大きめの球でよい
- `touch(i)`：さわった返事（動く・鳴る・光る のうち二つ以上）。連鎖は `bus` で伝える
- `onDig(b,x,y,z,r)`：近くが掘られた時。支えが無くなった物は落ちる・舞う
- `state()`：検査用の数値（JSON にできる物）

出来事の名前：`dig{x,y,z,r,b}` `gemFound{i,p}`（土から出た）`gemGot{i,p,kind}` `friendAwake{i,sp,p}` `chime{p,pitch}`（きのこ・水晶の連鎖）`splash{p}` `stage{n}` `eggOpen{i}` `finale{}`

## 負荷の目安（iPad Pro 2020、1194×834 相当、60 fps）

画面に出る三角形の合計 60 万以下（地形 8 万、草花 20 万、生き物 15 万、残りはその他）。描画の呼び出し 150 以下（区画を除く）。`update` は一部品あたり 0.5 ms 以下。毎コマの配列の確保はしない。透明の重ねは控えめに。シェーダーの分岐の中の `texture()` は `textureLod` / `textureGrad` にする。

## 作業の決まり

- **自分の担当ファイルだけを書き換える。** ほかのファイルを変えたい時は、変えずに報告へ書く（本体が判断する）。`src/core/*` `src/render/lib.js` `src/render/color.js` `src/game/layout.js` `src/game/place.js` `src/dev/stage.js` `tools/shoot.mjs` は本体の持ち物。
- git の操作（add・commit・push・stash・checkout）はしない。本体が検収してまとめてコミットする。
- 試す時は自分の入口 `tests/<担当名>.js` を作り、`node tools/shoot.mjs tests/<担当名>.js` で撮る（手本は `tests/base.js`）。絵は `work/shots/<担当名>/` に出る。必ず自分の目（Read）で見て直す。撮影は順番待ちつき。1 回の撮影は 1 分以内に収まるよう場面を絞る（`--only 名前`）。
- 書き換え中の壊れたファイルを人に読ませないよう、大きな変更は別名で作ってから差し替える。
- 重い計算は `node tools/slot.mjs <コマンド>`、時間の計測は `node tools/slot.mjs --all <コマンド>` で走らせる（計測の独り占めは 1 回 90 秒まで）。
- 新しい依存の追加、外部からの素材の取得はしない（計測担当の例外は個別に書く）。
- 測っていないことを測ったと書かない。直らなかった点は報告にそのまま書く。
- 報告は短く：作ったファイル、使い方（呼び方）、確かめたこと（数値と絵のパス）、残った弱点、ほかの担当へのお願い。
