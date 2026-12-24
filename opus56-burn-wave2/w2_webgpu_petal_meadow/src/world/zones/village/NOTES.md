# village から共有側への申し送り
- `shared.js` の `bush_flower` は近LODが 44,410 三角形で、`zonecheck.mjs` の「近LOD 3万以下」に掛かり、使った区画がすべて NG になる。検査は `tree_` だけ除外している。村では自前の `village_bush_flower`（近 5,614）を使って回避した。
- `grammar.js` の `house()` は、床が高い家で玄関前の石段の一部を地中に作る（見えない）。村ではこの石段を使わず、地面まで届く石段を `arch.js` で作り直している。
- 部品の `scale` に負の値（鏡像）を入れると、`static.wgsl` の法線計算が 1e-4 に丸めて崩れる。左右違いは `yaw` か別部品で作る。
