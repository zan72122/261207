# 区画担当の共通説明書（必ず全部読んでから書き始める）

題材：夜明けの砂漠。三日月の形の泉、泉に抱かれた小さな町、果てしない砂丘の海、遠くに砂の都の塔群。小さな姫が泉の南岸を歩く。優しく美しい絵本のような、しかし立体としては本物の景色。グロテスク・虫・不気味な表現は禁止。

## 座標と舞台
- 単位 m。x=東、y=北、z=上。原点＝泉の中心、水面 z=0。方位は北から東回り（度）。
- 太陽は方位80°・高度10.5°（東の低い朝日、暖色）。風は東北東から西南西へ（砂は西側の斜面の陰に落ちる）。
- 泉：半径34の円から (0,12.5) 中心・半径29の円を引いた三日月。腹は南、角は東北と西北へ。内側（北）の盛り土に町。`TR.shore(x,y)`＝水ぎわまでの距離（負＝水中）。
- 全景カメラ `(3,-61,9.6)` から北（方位-2°）へ、水平画角62°。**画面に入るのは、このカメラから見て方位 -33°〜+29° の扇**。その外は上空俯瞰と監査の寄りで見られる。
- 画素あたりの実寸（全景 2560px）：距離100mで約4.7cm、1.3kmで約61cm、3kmで約1.4m。望遠の画角はさらに約3倍細かい。上空俯瞰は (-95,-245,215) から北東を見る。監査は区画のどこへでも望遠で寄る。
- `TR.visible(x,y,z)`＝全景カメラから地形に隠れず見えるか、`TR.bearing(az,d)`＝全景カメラから方位 az・距離 d の点。**画面に効く物は見える場所を選んで置く**（候補を多数投げて見える所を採る）。
- 都を隠さないため `from render.shots import sight` → 建物・木の頂は `sight(x,y)` 以下にする（左の楼閣の側と扇の外は無制限になっている）。

## 書き方
自分のフォルダ `zones/<区画名>/` だけに書く（`__init__.py` は不要）。入口は `zones/<区画名>/build.py`：
```python
import core.kit as K, core.folk as F, numpy as np
from core import terrain as TR
from core.zone import Zone, tint
Z = Zone('<区画名>', seed=…)
Z.proto('house_a', mesh, type='house', parts=[dict(name='door', type='door', pos=(0,-2,1), size=(1.1,2.1,.1), movable=dict(kind='door', axis_pos=(-.55,-2,0), axis_dir=(0,0,1), angle_deg=95), interact=dict(pos=(0,-2.4,1), action='open')), …])
Z.put('house_a', x, y, yaw=30, foot=3.0, tint=tint(.03,1.4,40))   # yaw は反時計回りの度、z=None で地面
Z.scatter(['tuft_a','tuft_b'], 400, area=(cx,cy,r), density=lambda x,y: …, slope=(0,20), shore=(1,30))
Z.mark('landmark','a/月の楼閣',x,y,z=12,r=14,note='…')
Z.save()
```
実行：`source env.sh && $W2_VENV/bin/python -m zones.<区画名>.build`（60秒以内に終わること。長い生成は区画フォルダ内にキャッシュせず、軽くする）。
- 建物の正面は -y。部品（kit）は底面中心が原点。`Z.put(foot=半径)` は足元の最も低い地面に合わせる（kit.room は plinth で地中へ1.8m延びる）。
- 部品は `core/kit.py` を読む（room/wall/window/door/lattice/stairs/crenel/arcade/tower/badgir/dome/moon_finial/palm/tuft/shrub/pot/lantern/cloth/tube/sweep/lathe/extrude…）。`Mesh` は `+` で結合、`.move .rot('z',度) .scale .mat('材質') .tint(±明暗) .warp(f)`。生き物は `core/folk.py`（person/camel/bird/blob）。布は Taichi で落とした書棚から `K.cloth('awning'|'flag'|'banner'|'tent'|'curtain'|'rug', w, d, h, mat, var=0..2)`。旗・垂れ幕は風下（西南西）へなびく向きに置く（flag は +x へなびく形なので yaw≈196）。
- 材質名は `render/matlib.py` の LIB の鍵だけを使う。新しい材質が要る時は親に頼まず、近い材質＋`tint` で表す。色は OKLCH（`tint(L,C,H)`）。純白・純黒・無彩色は使わない。
- 共有ファイル（core/ render/ sim/ docs/）は変更禁止。kit に無い形は自分の build.py の中に関数で書く。core に不具合を見つけたら、自分の側で避けて最終報告に1行書く。
- **真の立体のみ**。板ポリ貼り絵・ビルボード・写真・文字画像は禁止。被写界深度と霧は使わない。
- 原型は合計で固有三角形 150万以下（遠い区画は 80万以下）。同じ原型を回転・拡縮・色替えして何度も置く。遠い物は軽い原型（palm は lod=1/2）。窓や扉は本当の奥行きを持たせる。
- 手作業の座標表だけで埋めず、**規則（文法・散布・区割り・道の折れ線・レイキャスト）と seed で生成**し、seed を変えれば別の町・都になる作りにする。目玉だけは設計してよい。
- 地形は後で細部だけ変わる（±0.5m）。z は必ず `Z.h(x,y)`／`Z.put(z=None)` から求め、数値で焼き込まない。

## 意味マップ
名前を持つ構造物（建物・店・家・扉・窓・明かり・橋・塔・木の目立つもの・水・大きな小物・人・らくだ）は `proto(type=…)` と `parts` で必ず載せる。type は building/shop/house/door/window/lamp/bridge/tower/tree/water/prop/character。動く物は movable（kind・軸・角度または距離）、触れる物は interact（open/light/ring/splash/pet/greet など）。小石・草・瓦礫は type なし。`Z.save()` の `sem` と `sem_expected` が一致すること。

## ノルマと完了条件（区画を3つの小区画 a/b/c に分ける。それぞれが満たす）
| 種類 | 小区画ごとの最低数 | 中身 |
|---|---|---|
| landmark | 1 | 一目で分かる目玉。輪郭が他と違う |
| mid | 5 | 中物（家・天幕・橋・荷車・木立・井戸など、種類を変える） |
| small | 20 | 小物（壺・籠・灯籠・洗濯物・果物・道具・敷物・小舟・鳥など、少なくとも8種類） |
| trace | 3 | 痕跡（轍・足跡の列・風下の吹きだまり・崩れ・水の染み・焚き火の跡・使い古し・修理の跡） |
| story | 1 | 小さな物語（人や動物が何かをしている場面。説明なしで読み取れる） |
`Z.mark(kind, 'a/名前', x, y, z, r=見渡す半径, note)` で記録する。名前は `a/` `b/` `c/` で始める。監査はこの表と、表に無い場所への抜き打ちの両方で行う。**寄って見て空洞・裏が無い・浮いている・埋まっている・同じ形の並びが丸見え、は全て失格**。画面に入る側だけでなく、裏手と上からも成り立たせる。

## 自分で見て直す（最低3周）
`$W2_VENV/bin/python -m render.zview <区画名> out=<区画名>_1 pos="(x,y,'g+2')" at="(x,y,z)" fov=45`（複数画角は `views="[((x,y,z),(x,y,z),fov),…]"` で最大6、`res="(640,400)"` など小さめで）。原型だけなら `protos=a,b,c`。`shot=full|mid|far|aerial` で納品画角。出力は cache/zv/。画像は Read で必ず見る。
- 計算機は4コアを7者で分け合う。描画は zview だけを使い（同時2本までの鍵つき）、1回90秒以内。待ちが出るので1回に複数画角をまとめる。Bash は `timeout 280` を付け、長い待ちは run_in_background。
- 目安：最初の30分で3つの小区画を全部粗く埋めて save（区画の `out/` が常に読める状態を保つ）→ 見て直す。合計 90 分以内に終える。
- git 操作はしない（親がまとめてコミットする）。

## 最終返答（15行以内、これ以外は書かない）
出力パス／build.py の行数／Z.save() の統計の1行／小区画ごとのノルマの達成数／実際に見た画像の枚数と、直した主な点／残っている弱い所（正直に）。

## 追記（監査1回目のあと）— 地面への書き込みと共通側の変更
足跡・轍・湿りを**物として砂の上に載せるのは禁止**。砂の側に刻む：
- `Z.path(pts, w=1.4, s_=1., tracks=None, lanes=1)` 踏み道。pts は (x,y) の列（滑らかな曲線になる）。s_=踏み固めの濃さ 0..1（風紋が消え、色が変わり、少し沈む）。tracks は `'foot'`（人1列）`'camel'`（らくだ）`'cart'`（2本の轍、間隔 1.24m）`'many'`（道幅いっぱいの行き来）。足跡だけ残すなら `w=.8, s_=.15, tracks='foot'`。両端は 4m かけて消える
- `Z.wet(edge, band=1.8, salt=.8)` 池のまわりの湿り→乾きの帯と塩の輪。edge は水ぎわの点の列、または `(x,y,半径)`
- `Z.cut(x,y,w,d,z,yaw=0,fade=1.,level=False)` 地面を高さ z まで切り下げる（level=True は平らに均す）。石段・敷居・家の前庭・橋の下など、砂が突き抜ける所に使う
- **順番**：これらは `Zone(...)` を作った直後、物を置く前に呼ぶ（置く高さが変わるため）。build のたびに自分の分は作り直される（`out/ground.json`）
共通側で直した物（各自の対応は不要、build し直せば反映）：個体の色倍率は保存時に最大 1.15 へ丸める（色味の比は保って暗い側へ）／散布の傾きの誤り／椰子の幹と実と遠景の葉／太陽のにじみ／階調の色の段／`flame` 材質（炎。芯は黄、縁は橙で透ける）を追加。焚き火・かまど・のろしの火は `lamp_glow` でなく `flame` を使う。
固有三角形の上限は 1.5M → **1.8M**。確認描画は同時2本の鍵つき（`render.zview all` は 100〜200 秒。1回にまとめる）。描画の `timeout` は 280 秒。
