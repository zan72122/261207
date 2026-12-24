# 星を瓶につめる天文台 — 3D ビューワー

- `index.html` … ビューワー（`scene.glb`・`env.png` と同じフォルダに置いて、Web サーバーで開く。`file://` では読み込めない。three.js 0.170 は jsDelivr から読む）
- `scene.glb` … 3D データ（約 199 万三角形、約 23 MB）
- `env.png` … 映り込みと、ドームの開口に見える空
- `compare/` … 左が元の静止画、右がビューワー
- `CONVERSION.md` … 変換できたこと、落としたこと

手元で開く（このフォルダで実行）:

```bash
python3 -m http.server 8000
```

作り直し（このフォルダの `tools/` で実行。元作品はブランチ `claude/vigilant-mayer-tjm5zf` から別の場所に取り出して渡す。元は読むだけ）。
必要なもの: g++、libembree-dev 4、libtbb-dev、zlib1g-dev、nlohmann-json3-dev、Python の numpy・scipy・pillow・meshoptimizer。4 コアで焼き込みに 20 分前後。

```bash
git -C ../../../.. archive origin/claude/vigilant-mayer-tjm5zf opus56-cpp-series/s05_star_observatory | tar x -C /tmp
```
```bash
mkdir -p ../.cache && ./build_export.sh /tmp/opus56-cpp-series/s05_star_observatory ../.cache > ../.cache/stats.log
```
```bash
python3 convert.py /tmp/opus56-cpp-series/s05_star_observatory ../.cache
```

確認（`npm install` の後。Playwright と Chromium が必要）:

```bash
node validate.cjs
```
```bash
node shot.mjs ../.cache/shots
```
```bash
node controls.mjs
```
