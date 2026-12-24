# 虹の滝と雲のプール 3Dビューワー

GitHub Pages で `viewer/cpp_series/s02_rainbow_falls/` を開きます(`file://` では読み込めません)。
ドラッグで回転、ホイール・ピンチで拡大縮小、右ドラッグ・2本指で移動。下のボタンは元の `shots/` 8 枚と同じ画角です。
`?p=portrait` のように画角を指定して開けます(full / princess / portrait / hands / falls / pool / leap / eyes)。

## 再生成
元作品はブランチ `claude/zealous-cray-eltcf9` の `opus56-cpp-series/s02_rainbow_falls/`(読むだけで、変更しない)。
```bash
tools/build_export.sh <元作品の場所> .cache
```
```bash
python3 -m pip install numpy meshoptimizer scikit-image scipy pillow && python3 tools/build_glb.py .cache scene.glb
```
```bash
cd tools && npm i three@0.188.0 && node check.mjs
```
変換の内容と限界は `CONVERSION.md`、判断の理由は `DECISIONS.md`。
