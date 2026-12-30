# CONTRACT — 部品どうしの約束（p08）

全担当がこれに従う。世界観は `WORLDVIEW.md` が正本で、そこに無い要素は作らない。文字・怪物・血・虫・寄生・花火・自動車・朝昼は禁止。遊ぶのは5歳児、iPad Pro 2020 横画面、タップとドラッグだけ。

## 1. 作業の規則
- 作業場所 `/home/user/261207/games/p08`。**自分の担当ファイルだけ**を書く。他人のファイル・shared.js・dynmat.js・main.js・engine.js は読むだけ（変更が要るときは最終報告に書く）。
- **git は一切使わない**（add/commit/checkout/stash 禁止）。統合とコミットは本体が行う。
- 一時ファイルは `/tmp/claude-0/s/371705433663/scratchpad/work/dev/<担当名>/` に置く。CPU は4コアを15担当で共有する。重い計算は `nice -n 10`、並列は最大2。
- 他人のプロセスを止めない。自分が起動したものだけ PID で止める。
- 最終報告は短く：作ったファイル、公開 API、確かめたことと数字、既知の制限（S0/S1/S2）。確かめていないことは「未確認」と書く。

## 2. 座標と町
単位 m、y 上、+z が海（南）、+x が東。水面 y=0、岸壁 1.2、桟橋 1.02、坂の上 4.4、島の上 2.6。月は `MOON_DIR`（方位28°東寄りの南、高度24°）。影は北西へ伸びる。
- 西の波止場 x −38…−5, z −5…6 ／ 西桟橋 x −21.6…−18.4, z 6…28.4 ／ 運河 x −5…−1 と はね橋（z −0.9…2.1）
- 東の岸壁 x −1…35, z −5…6 ／ 広場 x 5…22, z −14…−5（泉 13.5,−4.2）／ 石段 x 11…16, z −14.3…−8.3 ／ 坂の上 z −20.2…−14.3
- 東桟橋 x 26.7…29.7, z 6…18.4 ／ 島 中心(58,32) 半径約10、船着き場 (47.4,31.2)、灯台 (60.4,31.4)
- 位置の正本は `assets/anchors.json`（houses.{fisher,granny,bridge,baker,child,clock,flower,ferry,light} の door/out/stand/inside/lamp/dir/hinge/w/h/rot/g、lamps、fountain、bell、beam、bridge、clock、chimneys、start）。

## 3. 描画
- three.js r188（`import * as THREE from 'three'`）、WebGL2、ES modules。最後に esbuild で1本にまとめる。
- 色はすべて**線形HDR**。トーンマップは post だけ。`shared.js` の `material({vert,frag,uniforms,defines})` を使う（GLSL3、出力は `outColor`、共通 uniform `U` は参照共有）。光の関数 `lampAtt / probeMoon / probeSky / ggx / lampsDiffuse / lampsSpec / lanternDiffuse / applyFog` を必ず使い回す。
- 剛体の動く物は `dynmat.js` の `dynMaterial()`（12層テクスチャ配列、発光は aX.x、灯りグループは aX.y=g+1）。
- 影は `shadows.js` の `SHADOW_GLSL`：`dynMoonShadow(P,N)`、`dynLampShadow(P,N)`（1=明, 0=影）と uniform 束 `SU`。
- 動く物の Mesh は `ctx.casters.push(mesh)` で影を落とす物として登録する。反射に要らない物は `obj.userData.noReflect=true`。
- 反射パスでは `uClipY` より下を discard する。
- 1フレームの目安：描画命令 120 以下、三角形 90 万以下（反射と影を含む）、ピクセル処理は A12Z で 60fps。

## 4. モデル形式
`tools/meshpack.py save()` → `src/meshpack.js loadPack()`。剛体は `tools/geo.py` の `Mesh`（面取り箱、ろくろ、管、角柱、`crest()` は gen_world.py にある）＋ `geo_mesh(name, arrays, extra)`。テクスチャ層：cobble ashlar plaster wood tile rock iron rope paint grass flag wicker。色は線形アルベド倍率。貼り絵・ビルボードで立体のふりをしない。縁は面取り、部品の継ぎ目や浮きを残さない。

### 人型（princess.bin / residents.bin）
- 各キャラ1メッシュ（SkinnedMesh 用）。+z を向く、足裏 y=0、キャラの左が +x。腕を体から約35°開いた A ポーズ。
- 骨は meta（キャラ別なら extra）の `bones:[{name,parent,pos}]`（モデル空間の静止位置）。名前固定：`hips spine chest neck head armL foreL handL armR foreR handR legL shinL footL legR shinR footR`（親は順に null,hips,spine,chest,neck,chest,armL,foreL,…,hips,legL,shinL,…）。
- 属性：position f32×3、normal f32×3、uv f32×2、aCol f32×4（線形アルベド rgb、a=材質 0肌 1髪 2布 3金属 4目 5革 6ビロード 7毛糸 8絹/サテン 9唇・頬）、aX f32×4（x=揺れの重み0–1、y=揺れの位相、z=飾り番号 0=常時 1–7=お礼の飾り、w=予備）、skinIndex u8×4、skinWeight f32×4、aBlink f32×3（まばたきでの変位）、aSmile f32×3（笑顔での変位）。
- 目（材質4）の uv は目の中心を (0,0)、半径1 とする局所座標。白目・虹彩・瞳・光の点はシェーダで描く。
- 姫：身長1.36m、約4.6頭身。住人：1.05〜1.75m。三角形は姫 2.5万以下、住人 1万以下。

## 5. 実行時の部品（すべて `createX(ctx)` を export）
`ctx = { renderer, scene, camera, U, bus, casters:[], staticCasters:[], anchors, meta, dom, quality }`
| ファイル | export と主な API |
|---|---|
| world.js | `createWorld(ctx)` async → `{ root, chunks, update(dt), setLevel(g,level), ignite(g), groups }` |
| shadows.js | `createShadows(ctx)` → `{ mode:'hybrid'\|'dynamic'\|'none', setMode, setRes(n), lampOn, render(focus), stats:{draws,tris} }`、`SHADOW_GLSL`、`SU` |
| water.js | `createWater(ctx)` → `{ mesh, renderReflection(), ripple(x,z,power), wake(x,z,dir,speed), update(dt), stats }` |
| sky.js / post.js | `createSky(ctx)`、`createPost(ctx)` → `{ begin(), end(), setSize(w,h,dpr), rt, params }` |
| character.js | `createCharacter(ctx, pack, meshName, opts)` → `{ root, headPos(v), handPos(v), setPos(x,y,z), face(yaw,instant), play(name,opts), speed, hold(object3D\|null), lookAt(v\|null), setOrnaments(mask), smile, update(dt) }`。動き：idle walk give receive wave joy pour sit hold wonder |
| animals.js | `createAnimals(ctx)` async → `{ cats:[…], gulls:[…], update(dt, princessPos), poke(obj), counts }` |
| boats.js | `createBoats(ctx)` async → `{ boats, sendHome(i), ferry:{board,sail(to),pos}, bridge:{lower(),t}, doors:{open(key),close(key)}, clock:{start()}, bell:{ring()}, lens:{on()}, update(dt), counts }` |
| items.js | `createItems(ctx)` async → `{ parcel(id) (Object3D), drops, addDrops(list), collect(i), bubble(target, key), flyDrops(from,to,n), toro(x,z), update(dt), counts }` |
| game.js | `createGame(ctx, parts)` → `{ state(), update(dt), tap(hit), goStage(n), counts() }`、台本データ `story.js` |
| nav.js | `loadNav(url)` → `{ height(x,z), walkable(x,z), nearest(x,z), path(a,b), setBridge(open), occluder(x,z), surface(x,z) }` |
| camera.js / input.js | `createRig(ctx, nav)` → `{ update(dt,target,vel), yaw, pitch, drag(dx,dy), focus(points,opts), release() }`；`createInput(dom, {onTap,onDrag})` |
| audio.js | `createAudio()` → `{ unlock(), sfx(name,opts), setLayers(n), ambience(where), update(dt), suspend(), resume() }` |

bus のできごと：`tap light deliver receive boatHome bridgeDown drop pour step(surface) stage ferry clock lighthouse finale toro cat gull bell`。

## 6. 開発と撮影
部品ごとに小さな入口 JS を自分の一時フォルダに書いて単体で確かめる（`@src/…` で src を参照、`window.__ready=true` を立てる）。
```
W=/tmp/claude-0/s/371705433663/scratchpad/work
$W/shot.sh entry.js out.png --w 1194 --h 834 --eval "式" --settle 300 --timeout 150
$W/shot.sh --page index.html out.png …          # 統合後の本番ページ
$W/shot.sh entry.js out.png --script steps.mjs   # export default async (page,{out})=>{…}
```
ソフトウェア描画（SwiftShader）で遅いので、確認は小さい画面（597×417 など）で行い、描く回数を絞る。`shot.sh` が同時実行を2本に制限する。Python は `$W/venv/bin/python`（numpy scipy skimage PIL fast_simplification）、node_modules は `$W/node_modules`。`$W/world.pkl` は gen_world.py の出力。
画像は必ず自分の目（Read）で見てから報告する。

## 7. 品質の物差し
夜の港の写真のような光（月の青と火の橙）、素材の手ざわり、動きの重さ。均一な色のかたまり、浮いた影、刺さり、棒立ちは不合格。S0=遊べない・禁止要素、S1=5歳児が目で気づく破綻、S2=大人が探せば気づく粗。
