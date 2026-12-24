# 雨上がりの水たまり王国 3Dビューワー

GitHub Pages で `viewer/cpp_series/s08_puddle_kingdom/` を開きます（`file://` では読み込めません）。
手元で見る場合は、このフォルダで次を実行して `http://localhost:8000/` を開きます。

```bash
python3 -m http.server 8000
```

ドラッグで回転、ホイール・ピンチで拡大縮小、右ドラッグ・2本指で移動。下のボタンは元の `shots/` と同じ画角です。
`?view=portrait` のように画角を指定して開けます。three.js 0.170 は jsDelivr から読みます。

## 再生成

元作品 `opus56-cpp-series/s08_puddle_kingdom/`（ブランチ `claude/vibrant-dirac-qlifuy`）を読むだけで作り直せます。

```bash
tools/build_export.sh <元作品の場所>
```

変換の内容と限界は `CONVERSION.md`、元の画像との比較は `compare/`（左が元、右がビューワー）。
