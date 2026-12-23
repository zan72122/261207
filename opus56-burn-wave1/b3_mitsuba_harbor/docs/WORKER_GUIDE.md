# 区画ワーカー手引き（全員必読）
題材「雪明かりの港町と冬の姫」。ブルーアワー（日没後）の雪の港町。物語：冬至の灯り祭りの夜、小さな姫が手灯りを持って坂を登ってくる。暖色の灯り（窓・街灯・提灯）と寒色の空・雪の対比が絵の核。
合否は**遠景と光**で決まる。主役を消しても単体で合格する密度を、手作業配置ではなく手続き増幅器で作る。

## 絶対規則
- 真の3Dのみ（板ポリ貼り絵・スプライト・ビルボード・写真貼付け禁止）。ボケ・霧は監査通過まで禁止。グロテスク・寄生虫の描写は絶対NG。
- 色は OKLCH で定義（`mats.py` の a/b/m=(L,C,H)）。純白・純黒・彩度0の灰は使わない。
- 質問・確認待ち禁止。未指定は自分で決め、自フォルダの `NOTES.md` に1行記録。
- **書いてよいのは自分の `districts/<自区画>/` と `build/<自区画>*` と作業画像 `wip/<自区画>/` だけ**。core/ や他区画は読むだけ（不具合は親への最終返答に書く。回避は自フォルダ内で）。git 操作は禁止（親が行う）。サブエージェント起動禁止。
- 描画・生成には必ず timeout（描画90秒以内、生成120秒以内）。4コアを7者で共有しているので、解像度 960x540・spp 16 前後を標準にし、無駄打ちしない。常駐プロセスを残さない。

## 世界座標（単位m、X東・Y北・Z上、海面z=0）
- 主カメラは (0.35,-5.3,35.95) から北やや西を見下ろす（水平画角66°、画面中央の方位≒-5°）。姫は (0.62, 0)、街路は y=-26..204 を坂下（北）へ下り港に着く。`T.street_x(y), T.street_z(y)`、半幅 `T.STREET_HALF`=4.6。
- `T.height(x,y)` 積雪面の高さ、`T.coast_dist(x,y)` 海岸からの内陸距離、`T.iso_road(d)` 等距離の横道、`T.normal`。岸壁上面 z=2.2。湾は北へ広がり、遠岸は y≒740 から町の斜面、その背後（y>1250）が山。左（北西 (-165,480)）に灯台の小島、その左奥が外海の水平線。
- `from core.cameras import project`：project([[x,y,z]]) で納品全景(3840x2160)の画素位置と距離が分かる。**自分の物が全景・俯瞰のどこに何画素で写るか必ず確かめて密度を配分**すること。
- 画面の構成：右端=近い家並み、左手前=石の欄干越しに開けた港の眺望、中央=坂道と雪屋根の連なり→港の帆船→遠岸の町の灯→雪山。

## 区画の書き方
`districts/<名>/build.py` を実行すると `build/<名>.pkl` ができる形にする（長い生成は分割し、途中結果を build/<名>_*.npz にキャッシュ可）。冒頭:
```python
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
import numpy as np
from core.mb import *            # MB(箱/回転体/押出/掃引/管/多角形/格子), trans rotx.. scale, spline, catenary
from core import out as O, terrain as T, grammar as G, snow as S, scatter as SC, trees as TR, sdf as D, native as nt
o=O.Out('<名>')
o.mesh('名前', mb)                                  # ワールド座標の不透明メッシュ
o.proto('家1', mesh, lights, special); o.place('家1', trans(x,y,z)@rotz(deg), seed=1, lit=1.)   # 複製（何万個でも軽い）
o.light(O.Out.light_sphere(c,r,spd='gas',L=500)); O.Out.light_quad / light_mesh   # 灯り
o.special('名','icicle',mb)                         # 誘電体: mats.GLASS の ice icicle ice_block crown lead_crystal gem_ice glass_red ... / 'water'
o.cut(polygon,dz=-.6)                               # 自前の床を敷く所の地面を下げる
o.ground_delta(x0,y0,res,dz)                        # 雪面への加算（吹きだまり・小道・踏み跡）。core/ground.py の帯は 0.16m(|x|<46,-30<y<60) / 0.6m(-150<x<130,-70<y<222) / 1.8m / 6m 刻み
o.save()
```
- 独自材質は `districts/<名>/mats.py` に `MATS=dict(<名>_xxx=dict(a=(L,C,H),b=...,...))`、誘電体は `GLASS=dict(...)`。項目の意味は core/mats.py 冒頭。UV はメートル単位なので板・レンガ・石の目地が実寸で出る。
- 増幅器：`G.house(rng,...)`（屋根・壁材・階数・店先・段状破風・屋根窓・煙突・氷柱・積雪まで自動。`extra=fn(c,info)` で看板や露台などを足せる）、`G.window/door/lamp/awning/roof_gable/facade/finish`、`S.cap(mesh)`（任意の立体に雪を積もらせる）、`S.drift`（吹きだまり）、`S.icicles`、`TR.conifer(rng,h,lod)`/`TR.bare`、`SC.poisson/on_ground/rows/foot/Occupancy`、`nt.fbm/fastscape/edt/snow_relax`、`D.mesh`（SDF造形）、`core/folk.py`（町の人の複製元。起動から20分ほどで親が用意する。`folk(rng,pose='stand'|'walk'|'carry',h=1.65)`→mesh）。
- 灯りの輝度 L の目安：窓 9-24 / 店先 18-34 / 提灯 80-250 / 街灯の火屋 300-900 / 空は 0.3-1.5。暖色 spd: candle oil gas window window_dim tungsten hearth paper_pink lantern_red、寒色・色物: lantern_green lantern_blue moon arc sodium lighthouse stained_blue stained_gold。灯りは `L×面積` が効くので小さな面に極端な L を与えない。灯りは必ず見える器具か窓に付ける。
- 複製元は重くてよい（1個5万三角まで目安）。複製は面数に効かない。**区画の固有三角数は 300万以下**（山は400万以下）、灯りは総数3000以下。
- スキマ・浮き・めり込みを避ける：家は基礎が z=-4 まで伸びるので地面高さ（敷地4隅の高い側-0.1）に置けば浮かない。

## 確認
- 複製元単体：`timeout 60 /opt/mi3/bin/python render/render.py --solo <名>:<proto> --day --res 800x600 --spp 12 --az 30 --el 15 --out wip/<名>/a.png`（--day を外すと夜）
- 区画を現場で：`timeout 90 /opt/mi3/bin/python render/render.py --cam full --only <名> --res 960x540 --spp 16 --exp 1.0 --out wip/<名>/b.png`。任意カメラは `--o x,y,z --t x,y,z --fov 度`。他区画も一緒に見るなら `--only a,b`（未生成の区画は無視される）。夜は `--exp 1.0`、暗部を見るなら 2.0。
- 出した画像は Read ツールで必ず自分の目で見て、「空洞・のっぺり・繰り返しが目立つ・縮尺がおかしい・浮き・貫通・裏返り」を自分で潰すこと。最低でも全景・自区画の寄り3方向・俯瞰を見る。

## ノルマ（方向セクターごと）
目玉1・中物5種・小物20以上・痕跡3（足跡/轍/雪落ち跡/煙/染み/修繕跡など）・小さな物語1。`districts/<名>/QUOTA.md` に「セクター｜目玉｜中物｜小物数｜痕跡｜物語｜座標｜確認画像」の表で書き、満たした行に ✅。

## 親への最終返答（15行以内）
出力パス・行数・自己テスト結果（生成時間、三角数、灯り数、描画確認の枚数）・残る弱点。画像の説明や長文は不要。
