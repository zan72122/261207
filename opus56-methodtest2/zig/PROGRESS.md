# PROGRESS — 氷の宮殿と春のプリンセス(Zig / comptime 焼き込み)

- Zig 0.17.1 を PyPI の `ziglang` から取得。C++/three.js/Blender は不使用。
- comptime の処理能力を実測し、「1024 レーンの @Vector で書けば実用になる」ことを確認。
- 色(OKLCH)層: 純白・純黒・灰・色域外を `@compileError` にした。
- 描画器(BVH8、氷=体積散乱つき誘電体、肌=ランダムウォーク SSS、毛=Chiang BCSDF)を実装。
- 顔・首・腕・手の陰関数彫刻、眼球と角膜、まつ毛、眉、髪 6.5 万本+編み込みの粗い版が出た。
