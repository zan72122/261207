# 宝石の雨が降る温室 — 3D ビューワー

- `index.html` … ビューワー。`scene.glb`・`floor.jpg`・`floorlight.png` と同じフォルダに置いて Web サーバーで開く（`file://` では読み込めない）
- `scene.glb` … 3D データ
- GitHub Pages では（`main` に反映した後）`https://zan72122.github.io/261207/viewer/cpp_series/s12_gem_greenhouse/`

手元で開く（このフォルダで実行）:

```bash
python3 -m http.server 8000
```

ドラッグで回転、ホイール・ピンチで拡大縮小、右ドラッグ・2本指で移動。下のボタンは元の作品の画角（`?p=portrait` のように指定も可）。

## 作り直し
必要: g++、libembree-dev（4.x）、libtbb-dev、zlib1g-dev、nlohmann-json3-dev、Python（numpy, scipy, pillow, meshoptimizer）。
元の作品は別ブランチにあるので、取り出してから使う（元は読むだけ）。

```bash
git fetch origin claude/affectionate-babbage-2upgxq && mkdir -p /tmp/s12 && git archive FETCH_HEAD opus56-cpp-series/s12_gem_greenhouse | tar x -C /tmp/s12
```
```bash
tools/build_export.sh /tmp/s12/opus56-cpp-series/s12_gem_greenhouse
```
```bash
python3 tools/pack.py .cache
```

確認: `cd tools && npm install` の後、`node validate.mjs` と `node shot.mjs ../.cache/shots full,portrait --ops`（Playwright と Chromium が必要）。

内容と限界は `CONVERSION.md`、判断は `DECISIONS.md`。
