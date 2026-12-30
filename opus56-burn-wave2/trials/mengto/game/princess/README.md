# 姫（princess）

**使える状態**（仕上げ版。`princess.bin` と `rig.js` の形は粗い版から変えていないので、差し替えるだけでよい）

## ファイル
- `princess.bin` … uint32（JSON の長さ）→ JSON → バッファ。バッファは「4 + JSON の長さ」から始まる
- `rig.js` … `import {Rig, GESTURES} from './rig.js'`。`new Rig(meta)` に JSON を渡す
- `src/` 生成コード（`python3 -B src/build.py`）、`tests/` 検査と確認表示（`viewer.html` に描画側の見本シェーダがある）、`shots/` 確認画像

## 読み込み
- part の `vOff`・`iOff` は**バッファ先頭からのバイト数**。索引は**その part の先頭頂点からの番号**（part ごとに `vertexAttribPointer` の位置を `vOff` にずらす）
- 頂点 24 バイト：位置 int16x3 @0（`v/32767*scale+bias`）、毛先への度合い int16 @6（髪だけ 0..32767）、法線 oct int8x2 @8、AO uint8 @10、髪を横切る座標 uint8 @11（髪だけ。房ごとに 0..1。**描画側でこの値から細い筋を作らないと、髪がのっぺり見える**。式は `tests/viewer.html` の `uMat==2`）、色 uint8x4 @12（sRGB。a は質感のゆらぎ）、骨番号 uint8x4 @16、重み uint8x4 @20（合計 255）
- `doubleSided:true` の part（スカート・マント）は裏面も描き、裏では法線を反転する。ほかは背面を捨ててよい（表は反時計回り）
- `pal` は骨ごとに 12 個（行優先 3x4、世界座標へ直接）。`pal` には拡大も含むので、法線は変換後に正規化する。骨は 113 本（uniform なら vec4 が 339 本、または RGBA32F の 3×113 テクスチャ）

## 動かす
- `rig.place(x,y,z,h)` → 毎コマ `rig.update(dt, ctl)`。`ctl.groundY` は毎コマ数十回呼ばれるので軽く作る
- 世界座標のまま動く列車に乗せるときは、`update` の前に `rig.carry(dx,dy,dz,dyaw,中心x,中心z)` で運ぶ（足と布の記憶ごと移る）。座っている間は自動で運ぶ。列車の座標で動かして最後に行列を掛けるのでもよい
- `gesture` は `{name,t,target}`。`t` は呼ぶ側が進め、`GESTURES[name]` を過ぎたら `null` にする。target が左にあれば左手を使う

## 数字
- 三角形：lo0 40,056（頂点 22,747）、lo1 10,160（頂点 7,087）。`princess.bin` 999,612 バイト（gzip で約 577 KB）。`rig.js` 約 50 KB。骨 113 本。身長はティアラ込み 1.451 m
- 部品ごと（lo0）：skin 10,418 / hair 10,498 / dress 5,659 / skirt 3,700 / gold 1,849 / cape 1,760 / eye 1,748 / pearl 1,500 / embroidery 1,324 / shoes 1,200 / gem 400

## 確かめたこと
`node tests/check.mjs`（37 通り：立つ、歩き 0.6〜2.4 m/s、発進停止、曲がり、その場回り、0.25 m×2 の段、座る、立ち上がる、8 m/s の風、15 fps、120 fps、しぐさ 9 種を立ちと歩きで）

| 項目 | 結果 |
|---|---|
| 接地した足のずれ（1 歩あたり） | 歩き 1.4 m/s で平均 9.9 mm・最大 11.4 mm。15 fps で最大 12.6 mm。最悪は歩きながらの twirl で 20.3 mm、立ったままの pet で 17.4 mm |
| 足の沈み | 最大 4.9 mm（15 fps。60 fps では 4.0 mm） |
| 脚がスカートを貫く頂点 | 歩き・小走り・段・風・全しぐさで 0。座る瞬間だけ 3 点、深さ 8 mm、4 コマ |
| ひざの逆折れ、NaN | 0、0 |
| `update` 1 回の計算時間 | 中央 0.10 ms、95% 0.13 ms（この機械の node。iPad では未計測） |

- 座りの突き抜けは、**下を向いた面（腿の裏・座面に触れる側）を数えていない**。スカートの下から見える白い靴下の腿も同じ理由で数に入らない
- `shots/` は WebGL2（headless Chromium＋swiftshader）の表示。描画は `tests/viewer.html` の見本シェーダ

## 弱い所・確かめていない所
- iPad の Safari 実機では、見た目も速さも試していない
- マントとスカート、髪とマント、手と体の突き抜けは画像で見ただけで、数えていない。横風や急な向き替えでは、まれに薄く重なる
- 発進直後と段を上る途中は、宙にある足が狙いの位置に最大 61 mm・82 mm 届かない（接地した足は届いている）
- 座った姿を真横や後ろ下から見ると、スカートの下に靴下の腿が見える。座席で隠れる前提
- 目を閉じると、まぶたの目頭側に赤みのある影が出て、薄い化粧のように見える
- 顔の寄りでは、三つ編み・そでの輪郭・深く曲げたひじに多角形の角が見える。`point` は人差し指だけでなく、ほかの指もゆるく伸びている
- 強い追い風ではマントを前へ回り込ませない（体に巻き付くのを避けるため、前向きの風を弱めている）

## 作り直し方
`cd src && python3 -B build.py`（約 13 秒）。Python 3.13、numpy・scipy・trimesh・scikit-image・meshoptimizer・embreex を使う。素体は `data/body.npz`（MakeHuman 由来、`data/MAKEHUMAN_LICENSE.md`）。
確認画像は `node tests/shoot.mjs 出力先 仕事.json`、並べるのは `tests/sheet.py`。
