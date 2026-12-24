# お菓子の国の戴冠式 3Dビューワー

GitHub Pages で `viewer/cpp_series/s03_candy_coronation/` を開きます（`file://` では読み込めません）。
ドラッグで回転、ホイール・ピンチで拡大縮小、右ドラッグ・2本指で移動。下のボタンは元の `shots/` と同じ画角です。
`?view=portrait` のように画角を指定して開けます（`full princess portrait crown palm sweets cake`）。

手元で開く（このフォルダで実行）:

```bash
python3 -m http.server 8000
```

## 再生成
元作品のフォルダ（ブランチ `claude/bold-ritchie-2xbnil` の `opus56-cpp-series/s03_candy_coronation`）を読むだけで使います。

```bash
apt-get install -y g++ libembree-dev libtbb-dev zlib1g-dev nlohmann-json3-dev && pip install numpy meshoptimizer pillow
```
```bash
tools/build_export.sh <元作品 s03_candy_coronation の場所>
```

確認用（このフォルダで実行。Chromium は Playwright のものを使う）:

```bash
(cd tools && npm install)
```
```bash
node tools/validate.cjs scene.glb && node tools/ops.cjs "$PWD"
```

変換の内容と限界は `CONVERSION.md`、判断の理由は `DECISIONS.md`。
