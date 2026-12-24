# 雪の結晶の舞踏会 — 3Dビューワー

`opus56-cpp-series/s11_snowflake_ball/`（C++ 自作パストレーサーの静止画。ブランチ `claude/wonderful-davinci-xp96lo`）を、回して見られる形にしたもの。元のフォルダは変更していない。

- `index.html` … three.js 0.188.0（jsDelivr から読み込み）のビューワー。ドラッグで回転、ホイール・ピンチで拡大縮小、右ドラッグ・2本指で移動。下のボタンで元の静止画と同じ視点へ。
- `scene.glb` … 約 190 万三角形・約 12.5 MB。
- `compare/` … 左が元の静止画、右がビューワー。
- 何を簡略化したかは `CONVERSION.md`、確認内容は `PROGRESS.md`。

`file://` では開けないので、Web サーバーから開く。

```bash
python3 -m http.server 8000
```

## 作り直し

元のフォルダの依存（`scripts/fetch_deps.sh`）に加えて `libmeshoptimizer-dev`、Python の numpy と pillow、Node.js が必要。元のフォルダは別の場所に取り出して渡す（`fetch_deps.sh` がその中に `third_party/` を作るため）。4 コアで約 12 分。

```bash
tools/run_all.sh /path/to/copy_of/s11_snowflake_ball
```
