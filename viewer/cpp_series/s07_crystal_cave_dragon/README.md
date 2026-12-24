# 水晶洞窟とドラゴンの赤ちゃん — 3D ビューワー

- `index.html` … ビューワー(`scene.glb` と同じフォルダに置いて、Web サーバーで開く。`file://` では読み込めない)
- `scene.glb` … 3D データ
- GitHub Pages では `https://zan72122.github.io/261207/viewer/cpp_series/s07_crystal_cave_dragon/`(`main` に反映した後)

手元で開く(このフォルダで実行):

```bash
python3 -m http.server 8000
```

作り直し(`tools/build_export.sh` の冒頭の必要なものを入れてから。引数は、元作品のフォルダと空の作業フォルダ。4 コアで 30 分ほど):

```bash
bash tools/build_export.sh <元作品 s07_crystal_cave_dragon のフォルダ> <作業フォルダ>
```

確認(読み込み・撮影・操作):

```bash
cd tools && npm install && node check.mjs
```
