# シャボン玉の郵便屋さん — 3D ビューワー

- `index.html` … ビューワー(同じフォルダの `scene.glb` `sky.jpg` `film.png` を読む。Web サーバーで開く。`file://` では読み込めない)
- `scene.glb` … 3D データ(約 200 万三角形、約 17 MB)
- `compare/` … 左が元の静止画、右がビューワー画面
- `CONVERSION.md` … 簡略化・省略した内容

手元で開く(このフォルダで実行):

```bash
python3 -m http.server 8000
```

作り直し(元作品の場所を指定。必要なもの: g++, libembree-dev 4, libtbb-dev, zlib1g-dev, nlohmann-json3-dev, Python の numpy scipy pillow meshoptimizer):

```bash
tools/build_export.sh <s04_bubble_post の場所>
```
```bash
python3 tools/convert.py
```

確認(`.cache/npm` に `three@0.188.0` と `gltf-validator` を入れておく):

```bash
npm install --prefix .cache/npm three@0.188.0 gltf-validator
```
```bash
node tools/validate.mjs
```
```bash
cd tools && node shot.mjs
```
