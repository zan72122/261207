# 氷の宮殿と春のプリンセス — 3D ビューワー(Zig 版)

- `index.html` … ビューワー(`scene.glb` と同じフォルダに置き、Web サーバーで開く。`file://` では読み込めない)
- `scene.glb` … 3D データ
- ドラッグで回転、ホイール・ピンチで拡大縮小、右ドラッグ・2本指で移動。`?p=portrait` などで視点を指定できる。

手元で開く(このフォルダで実行):

```bash
python3 -m http.server 8000
```

作り直し(Zig 0.17.1 と、Python の numpy・scipy・pillow・meshoptimizer が必要。4 コアで約 40 分):

```bash
ZIG=zig tools/build.sh
```
