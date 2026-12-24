# DECISIONS

1. 元の `opus56-methodtest/cpp/` は一切変更しない。変換プログラムは `viewer/cpp/tools/` に置き、元ソースを `#include` して使う
   (`main.cpp` の照明設定と `render.cpp` のパストレーサーをそのまま再利用するため)。
2. 見た目を保つため、元のパストレーサーで頂点ごとの放射輝度を焼き込み、`_LIGHT` 属性に入れる。
   `COLOR_0` には元の材質の OKLCH 由来の地色(リニア値)を入れ、他の一般ビューワーでも色が分かるようにする。
3. ビューワー側の現像は `post.cpp` の AgX 風カーブ + OKLCH グレーディングを GLSL にそのまま移植する。
4. GitHub の 1 ファイル 100MB 制限のため、GLB は本体 `icepalace.glb` と髪 `icepalace_hair1.glb`・`_hair2.glb` に分割
   (髪は本数を半分ずつ。合計は元と同じ)。スマホは既定で hair1 のみ読み込み、ボタンで全部表示。
5. 髪・草などの曲線は本数を変えず、三角柱(3面)の細い円柱にする。折れ線の点は許容誤差 1.5mm(編み込み 0.9mm)で間引く。
6. 目に見える形を保てる範囲で、大きな面は頂点クラスタリング(元の頂点の部分集合)で間引く。肌の顔まわりはほぼ元の密度。
7. 髪・まつ毛の色のずれは再焼き込みではなく、ビューワーのシェーダー係数で補正する(短時間で `shots/` と比較しながら調整できるため)。
8. 締切より前に確実に動く状態を優先し、近似が残る点は CONVERSION.md に記録する。

9. 先行例(`viewer/threejs/`, `viewer/tsumugi/`)に倣い、既定は 200万三角形・40MB 以下の単一 `scene.glb`。完全版は `?full=1` で残す。
10. 削減は焼き直さず、焼き込み結果に対して行う(`tools/lite.h`)。顔まわりは削らず、髪は本数を減らして帯にする。

## 再生成の手順

必要なもの: CMake, C++20, Embree 4, TBB, zlib, meshoptimizer。元の `opus56-methodtest/cpp/` が使うデータもそのまま使う。

```bash
cmake -S viewer/cpp/tools -B /tmp/exp -DCMAKE_BUILD_TYPE=Release
```

```bash
cmake --build /tmp/exp -j
```

リポジトリの直下で次を実行する(他の引数は `tools/export.cpp` を参照)。

```bash
/tmp/exp/export --data opus56-methodtest/cpp/data --cache /tmp/exp-cache --out viewer/cpp/icepalace.glb
```

焼き込みには数十分かかる。`tools/shoot.js` で各視点を撮影して確認できる。

削減版 `scene.glb` は、完全版の書き出し時に `--save-bake /tmp/bake.bin` を付けておき、次で作る。

```bash
/tmp/exp/export --data opus56-methodtest/cpp/data --cache /tmp/exp-cache --from-bake /tmp/bake.bin --lite --out viewer/cpp/scene.glb
```
