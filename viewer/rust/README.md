# 氷の宮殿と春のプリンセス(Rust版)— 3Dビューワー

GitHub Pages で `viewer/rust/` を開きます(`file://` では読み込めません)。
ドラッグで回転、ホイール・ピンチで拡大縮小、右ドラッグ・2本指で移動。下のボタンは元の `shots/` と同じ画角(「顔」は追加)。
`?view=face` のように画角を指定して開けます。

## 再生成
必要: Rust、Node.js。初回は造形の計算に数分、焼き込みに4コアで約12分。
```bash
tools/build.sh
```
```bash
cd tools && npm ci && (cd work/crate && ./target/final/icepalace export-dump --out ../dump.bin) && node simplify.mjs work
```
```bash
cd tools/work/crate && ./target/final/icepalace export-bake --in ../bake.bin --out ../light.bin --photons 4 --pradius 0.008
```
```bash
cd tools && node pack.mjs work ../scene.glb && node validate.mjs && node check.mjs
```

変換の内容と限界は `CONVERSION.md`。
