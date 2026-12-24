# 氷の宮殿と春のプリンセス (SDF 版) — 3D ビューワー

- `index.html` … ビューワー (`scene.glb` と同じフォルダに置いて Web サーバーで開く。`file://` では読み込めない)
- `scene.glb` … 3D データ (約 189 万三角形、11.2 MB)
- GitHub Pages では `main` に反映した後 `https://zan72122.github.io/261207/viewer/sdf/`
- 変換の内容と落ちた点: `CONVERSION.md` / 判断: `DECISIONS.md`

手元で開く (このフォルダで実行):

```bash
python3 -m http.server 8000
```

## 作り直し

元の作品は git の `origin/claude/fervent-mendel-b254py` から読むだけ (環境変数 `SDF_REF` で変更可)。
Python (moderngl numpy pillow scipy scikit-image fast-simplification)、Node 22、EGL の使える OpenGL
(GPU なしなら Mesa の libegl1 / libgl1-mesa-dri) が必要。4 コア CPU だけで 1 時間弱。`tools/` で順に実行:

```bash
git fetch origin claude/fervent-mendel-b254py
```
```bash
npm install
```
```bash
python3 extract.py
```
```bash
python3 bake.py
```
```bash
python3 planes.py
```
```bash
python3 export.py
```
```bash
node pack.mjs
```

確認: `python3 check_normals.py` (面の向き)、`node shot.mjs` (撮影)、`node controls.mjs` (マウス・タッチ操作)。
