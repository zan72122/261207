# 氷の宮殿と春のプリンセス — 3D ビューワー

- `index.html` … ビューワー（`scene.glb` と同じフォルダに置いて、Web サーバーで開く。`file://` では読み込めない）
- `scene.glb` … 3D データ
- GitHub Pages では `https://zan72122.github.io/261207/viewer/threejs/`（`main` に反映した後）

手元で開く（このフォルダで実行）:

```bash
python3 -m http.server 8000
```

作り直し（このフォルダの `tools/` で実行。Node 22 以降、Playwright と Chromium が必要。CPU だけだと 30 分ほど）:

```bash
npm install
```
```bash
node bake.mjs "nv=48&nt=24"
```
```bash
node pack.mjs
```

撮影と比較: `node shot.mjs ../.cache/shots full,uni,port,face,touch,garden,swan,chand,body` の後に `node compare.mjs`。
操作の確認: `node angles.mjs`。
