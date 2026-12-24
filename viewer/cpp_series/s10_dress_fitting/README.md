# 魔法のドレスの試着室 — 3D ビューワー

- `index.html` … ビューワー（`scene.glb` と同じフォルダに置き、Web サーバーで開く。`file://` では読み込めない）
- `scene.glb` … 3D データ
- ドラッグで回転、ホイール・ピンチで拡大縮小、右ドラッグ・2本指で移動。下のボタンで視点・本人のドレス・鏡の反射回数を切り替え。
- `?view=face&gown=2&depth=1` のように指定して開けます。

手元で開く（このフォルダで実行）:

```bash
python3 -m http.server 8000
```

作り直し（このフォルダの `tools/` で実行。g++、libembree-dev、libtbb-dev、nlohmann-json3-dev、Node 22。4コアで約2分）:

```bash
git fetch origin claude/gifted-cray-pn6k0u
```
```bash
npm install
```
```bash
./build.sh ../.cache
```
```bash
node pack.mjs ../.cache/out ../scene.glb
```

確認: `node validate.mjs`、`node angles.mjs`（操作）、`node shot.mjs <出力先> full:0:2`（撮影。Playwright と Chromium が必要）。
