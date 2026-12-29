# 姫の形（geo/princess）

`make.sh` 一本で、まっさらな複製から `work/princess/` に全部を書き出す。出力先は `PRINCESS_WORK` で変えられる。
要るもの: g++（C++20, OpenMP）、python3、numpy / scipy / pillow（無ければ pip で入れる）、PyPI への接続（素体の取得）。描画用の道具は使わない。

## 出力（world 座標・m、`kit.write_mesh` / `kit.write_curves` の形式）

| ファイル | 中身 | aux |
|---|---|---|
| body.msh | 肌（衣装に隠れた所と足は捨ててある） | 0 肌 / 1 毛穴の弱い所 / 2 唇と爪 |
| eye_sclera / eye_iris / eye_cornea.msh | 白目・虹彩・角膜 | – |
| dress.msh | 絹（裾・胴・帯・袖・袖口）、小枝の刺繍、レース。両面で描く | 0 絹 / 0.5 刺繍 / 1 レース |
| trim.msh | 金糸の縁と蔓、編み上げ、宝冠の枠、首飾り | 0 |
| gem.msh | 真珠と石 | 0 真珠 / 1 透ける石 |
| flower.msh | 髪の小花と葉 | 0 花弁 / 1 葉 / 2 蕊 |
| hair.crv / hair_fine.crv / brow_lash.crv | 髪 / 産毛と浮き毛 / 眉と睫毛。並びは乱数なので、先頭から何本取っても一様に間引ける | – |
| hand_col.msh | 左の手と前腕の閉じた網（水の当たり用） | – |
| joints.npz | 関節、頭の行列、目、`palm_center` `palm_normal` `finger_dir` | – |

## 作る順

1. `make_bin.sh` … `cloth`（布）、`rockgrid`（src/scene.h の岩を格子へ写す）、`simp`（間引き）を組み立てる
2. `body.py` … MakeHuman の素体に形のねらいと表情を足し、骨で姿勢を付け、三回細分して彫り（唇の皺・腱・関節の皺・掌の線）と色を付ける。左手は水を受けるので姿勢を固定
3. `cloth.py` … 裾（1152×221 点）、胴衣、帯、袖の布の計算
4. `dress.py` … 網・レース・刺繍。最後に、布に隠れた肌を捨てて body.msh を書き直す
5. `hair.py` … 頭皮から梳く → 後ろで半分留める → 房の芯 300 本を重力で垂らす → 大房 46・房 300・細い房・毛の順に束ねる。編み込み、後れ毛、産毛、浮き毛は別に植える
6. `adorn.py` … 髪の外形を測って宝冠を載せ、縁と裾に沿って金糸を置く
- `rhand.py` は右手を腿へ沿わせる値を探す道具。結果は `body.py` に書き写してあり、`make.sh` では回さない

## 効いたこと（同じ失敗を避けるため）

- 裾は最初の一歩から布どうしの当たりを入れる。粗い網で当たり無しに落とすと襞が突き抜け、後の段では戻らない。`cloth.crossings()` で数えた辺と面の交わりは 2085 → 20
- 当たりの距離は糸の間隔に合わせて縮める。一定にすると腰のギャザーがふくらむ
- 髪の波は房ごとに乱数にすると綿に見える。大房 46 で位相・波長・長さをそろえると束に見える
- 宝冠は硬いので、髪の凸包に沿わせる（毛の谷へ落とすと折れて見える）
- 間引きで裏返った三角形は黒い点になる。向きを変えるだけでは重なりが残るので、対角線の入れ替えで直す（`body.unfold_tris`）

## 権利

- 素体と形のねらい: MakeHuman / MPFB2（CC0 1.0、`anny/data/mpfb2/LICENSE.md`）。表情: MakeHuman の Face Units asset pack（Mika Suominen、CC0 1.0、パッケージの METADATA の License 欄に記載）
- どちらも PyPI の `anny==0.6.2` に入っている `anny/data` から取る。そのコード（Apache-2.0）と、同梱の soma / smplx の網は使っていない
- 間引き: `third_party/meshoptimizer`（MIT）
- それ以外（布、髪、レース、宝冠、花、色）はこのフォルダのコードで生成。画像や学習済みの物は使っていない
