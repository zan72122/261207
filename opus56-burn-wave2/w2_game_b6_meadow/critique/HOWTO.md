# 監査のしかた（撮り方）
`dist/index.html` を画面なしのブラウザで開き、好きな時刻・場所・向きで撮れる。1枚あたり数秒（GPUなし）。

    node tools/shot.mjs 名前 "$(cat tools/shot_helpers.js)式;snap('')" 1180 820   # → .tmp/名前.png

式の中で使える物：
- `g.intro=1` 始まりの演出を飛ばす／`G.auto=true` 姫が自分で遊ぶ／`G.auto=false` 遊びを止める
- `RUN(秒)` その分だけ進める／`EV('bloom')` その出来事まで進める（pour, bloom, gift, hush, climb, tree-bloom, storm, glow, return, again）
- 何も指定しなければ、実際の遊びで画面に出るカメラのまま。`CAM(向き,見下ろし,距離)` で姫を中心に好きな角度（向きは `R.yaw` が姫の正面）
- `R.place(x,z,向き)` 姫を置く／`BL(n)` 畑を n 枚咲かせる／`AT(k)` 畑 k のそばへ／`LK(LF.rab[0],向き,見下ろし,距離)` 生き物を見る（LF.lam 子羊, LF.brd 小鳥, LF.fly 蝶）
- 乱数の固定：`Math.random=((s)=>()=>{s=(s*16807)%2147483647;return s/2147483647})(77);`
検査一式は `tests/run.sh`（約80秒、結果は `tests/out/`）。
