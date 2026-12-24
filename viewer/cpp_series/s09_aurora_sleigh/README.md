# オーロラのそり旅 — 3D ビューワー

- `index.html` … ビューワー(`model.glb` と同じフォルダに置き、Web サーバーで開く。`file://` では読み込めない)
- `model.glb` … 3D データ

手元で開く(このフォルダで実行):

```bash
python3 -m http.server 8000
```

作り直し(このフォルダで実行。第 1 引数は元作品の場所、第 2 引数は作業場所。約 2.5 GB の空きと、Ubuntu の `libembree-dev libtbb-dev zlib1g-dev nlohmann-json3-dev`、Python の `numpy meshoptimizer pillow` が必要):

```bash
tools/build_export.sh ../../../opus56-cpp-series/s09_aurora_sleigh .cache
```

```bash
python3 tools/pack.py .cache model.glb
```

表示と操作の確認(Playwright と、three 0.188.0 の npm パッケージの場所が必要):

```bash
node tools/check.mjs node_modules/three .cache/shots
```
