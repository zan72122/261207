# checkpoint_20_worldview（WORLDVIEW.yaml に照らした版。保留の4案（2・5・11・14）を外し、判定役の指摘（マフ・汽車・時計・なでる）を直した）
変わったのは `index.html` だけ。ほかのファイルは `dist/` 直下と同じ物（`SHA1SUMS` に一覧）。
戻し方：この `index.html` を `dist/index.html` に上書きする。`dist/` で `sha1sum -c checkpoint_20_worldview/SHA1SUMS` が全部 OK なら、完全にこの時点の版。
