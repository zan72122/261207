# 人魚の尾をもらう夕日の浜辺 — 3D ビューワー

元の作品: ブランチ `claude/eager-bell-oheywc` の `opus56-cpp-series/s06_mermaid_beach/`(C++ 自作パストレーサーの静止画)。

- `index.html` … ビューワー(`scene.glb` と同じフォルダに置いて、Web サーバーで開く。`file://` では読み込めない)
- `scene.glb` … 3D データ(約 22 MB、約 199 万三角形)
- `compare/` … 左が元の静止画、右がビューワー(6 視点)。`orbit_*`・`phone` は回り込みと縦長画面
- `CONVERSION.md` … 簡略化した所・落とした所

手元で開く(このフォルダで実行。three.js は CDN から読むのでネット接続が必要):

```bash
python3 -m http.server 8000
```

作り直し(Ubuntu 24.04、4 コアで約 30 分。必要なパッケージは `tools/build_export.sh` の先頭):

```bash
bash tools/build_export.sh /tmp/s06_work
```

撮影と操作の確認(Playwright と Chromium が必要。第 2 引数は CDN の代わりに読む `three@0.188.0` の npm パッケージの展開先で、省くと CDN から読む):

```bash
node tools/shot.mjs /tmp/s06_shots
```
