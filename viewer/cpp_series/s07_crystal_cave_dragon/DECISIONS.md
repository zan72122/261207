# DECISIONS — viewer/cpp_series/s07_crystal_cave_dragon

1. 元のフォルダは読むだけ。`git archive` で一時領域に取り出して使う。
2. 元の C++ の場面構築コードをそのまま実行し、描画部の代わりに書き出し器を使う(cpp_series s09 と同じ方式)。
3. 色は、元のパストレーサーを各頂点の手前から視線を飛ばして実行し、頂点に焼く。現像は元の `post.cpp` の階調。
4. GLB には表示色を unlit で入れる(threejs 例と同じ)。どの GLB ビューワーで開いても元に近い色になる。
5. 水晶・水・角膜・金属は、ビューワー側で視点に応じて動く艶を足す。
6. 顔まわり(頭の肌・目・涙・眉・まつ毛)は削減しない。
7. 髪は本数を間引いた帯にする。
8. 圧縮は `KHR_mesh_quantization` と `EXT_meshopt_compression`。
9. three.js はビューワーが CDN(jsDelivr)から読む。
10. 作業ブランチは `claude/happy-carson-pnyx2g`。`main` への反映と PR 作成はしていない。
