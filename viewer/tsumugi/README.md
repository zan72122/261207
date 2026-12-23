# 紡ぎ彫り 3Dビューワー

GitHub Pages で `viewer/tsumugi/` を開きます（`file://` では読み込めません）。
ドラッグで回転、ホイール・ピンチで拡大縮小、右ドラッグ・2本指で移動。下のボタンは元の `shots/` と同じ画角です。
`?view=face` のように画角を指定して開けます。

## 再生成
```bash
(cd ../../opus56-methodtest/free && ./build.sh)
```
```bash
(cd tools/baker && cargo build --release) && pip install meshoptimizer scipy numba pillow
```
```bash
cd tools && python3 export.py prep && python3 export.py bake 96 && python3 export.py write
```

変換の内容と限界は `CONVERSION.md`、判断の理由は `DECISIONS.md`。
