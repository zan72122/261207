# 水晶の靴工房 — 3D ビューワー

元作品 `opus56-cpp-series/s01_glass_shoes/`(C++ 自作パストレーサーの静止画。ブランチ `claude/funny-volta-tfe2av`)を、回して見られる形にしたもの。

- `index.html` … ビューワー。`scene.glb`・`sky.jpg`・`env_room.jpg` と同じフォルダに置いて、Web サーバーで開く(`file://` では読み込めない)
- `scene.glb` … 3D データ

手元で開く(このフォルダで実行):

```bash
python3 -m http.server 8000
```

作り直し(Ubuntu 24.04。`libembree-dev libtbb-dev zlib1g-dev nlohmann-json3-dev libmeshoptimizer-dev` と、Python の `numpy meshoptimizer pillow scipy`。引数は元作品のフォルダ。4コアで約30分):

```bash
tools/build_export.sh <元作品のフォルダ>
```
```bash
python3 tools/pack.py .cache/raw .
```

床の焼き込みのざらつき取りには Open Image Denoise 2.5.1 を使った(`OIDN=<展開先>` を付けて `build_export.sh` を実行。入手方法は元作品の `scripts/fetch_deps.sh` と同じ)。

確認(Playwright と Chromium が必要。`THREE_DIR` は CDN に出られない環境で three@0.170.0 の npm パッケージを読ませるための指定):

```bash
THREE_DIR=<node_modules/three> node tools/check.mjs <画像の出力先> full,face
```
