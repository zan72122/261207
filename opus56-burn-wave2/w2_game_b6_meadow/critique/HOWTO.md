# 監査のしかた（撮り方）
完成品は `dist/`（`index.html`＋`app.js`＋`assets/`）。下の道具は `dist/` を自分で配って、画面なしのブラウザで開く。好きな時刻・場所・向きで撮れる。1枚あたり数秒（GPUなし）。手で開くなら `node tools/serve.mjs 8080`。

    node tools/shot.mjs 名前 "$(cat tools/shot_helpers.js)式;snap('')" 1180 820   # → .tmp/名前.png
    # snap('_1') … snap('_2') と書けば、1回の起動で続けて何枚も撮れる（→ .tmp/名前_1.png …）

式の中で使える物：
- `g.intro=1` 始まりの演出を飛ばす／`G.auto=true` 姫が自分で遊ぶ／`G.auto=false` 遊びを止める
- `RUN(秒)` その分だけ進める／`EV('bloom')` その出来事まで進める（pour, bloom, gift, hush, climb, tree-bloom, storm, glow, return, again）
- 何も指定しなければ、実際の遊びで画面に出るカメラのまま。`CAM(向き,見下ろし,距離)` で姫を中心に好きな角度（向きは `R.yaw` が姫の正面）。`LQ(向き,見下ろし,距離,[x,y,z])` で好きな点を見る
- `R.place(x,z,向き)` 姫を置く（瞬間移動なので、布が落ち着くまで `RUN(2)` ほど進める）／`BL(n)` 畑を n 枚咲かせる／`AT(k)` 畑 k のそばへ／`LK(LF.rab[0],向き,見下ろし,距離)` 生き物を見る（LF.lam 子羊, LF.brd 小鳥, LF.fly 蝶）
- 暮らし：`DL` が暮らしの部品（`DL.items` 品物、`DL.food` 籠の食べ物、`DL.seated` 座っている所、`DL.task` いまの動作）。屋台・敷物の置き場は `ST2`・`MT`（行列）。`DL.targets(test)` に触れられる物と、触れたときに呼ばれる関数が並ぶ。画面の点に触れるのは `g.input.tap(x,y)`（画面の大きさは 1180×820 など、撮る大きさ）
- 乱数の固定：`Math.random=((s)=>()=>{s=(s*16807)%2147483647;return s/2147483647})(77);`
検査一式は `tests/run.sh`（約4分、結果は `tests/out/`）。1本ずつなら `node tests/daily.mjs shop` のように（各15〜45秒）。GPUがないので、重い物を同時に4本より多く走らせない。
