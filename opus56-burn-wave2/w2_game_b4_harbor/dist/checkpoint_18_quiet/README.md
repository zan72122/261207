# checkpoint_18_quiet（見直し後の静かな版：案6・7・15・16を削除、残りを本体の世界観に合わせて作り直し）
変わったのは `index.html` だけ。ほかのファイルは `dist/` 直下と同じ物（`SHA1SUMS` に一覧）。
戻し方：この `index.html` を `dist/index.html` に上書きする。`dist/` で `sha1sum -c checkpoint_18_quiet/SHA1SUMS` が全部 OK なら、完全にこの時点の版。
