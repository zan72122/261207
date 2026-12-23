# DECISIONS

1. 元の `opus56-methodtest/cpp/` は一切変更しない。変換プログラムは `viewer/cpp/tools/` に置き、元ソースを `#include` して使う
   (`main.cpp` の照明設定と `render.cpp` のパストレーサーをそのまま再利用するため)。
2. 見た目を保つため、元のパストレーサーで頂点ごとの放射輝度を焼き込み、`_LIGHT` 属性に入れる。
   `COLOR_0` には元の材質の OKLCH 由来の地色(リニア値)を入れ、他の一般ビューワーでも色が分かるようにする。
3. ビューワー側の現像は `post.cpp` の AgX 風カーブ + OKLCH グレーディングを GLSL にそのまま移植する。
