# DECISIONS — viewer/cpp_series/s10_dress_fitting

1. 元は読むだけ。`tools/build.sh` が作業用フォルダ（`.cache/`）へ `git archive` で取り出してコンパイルする。
2. 先行例（`viewer/threejs`, `viewer/tsumugi`）と同じく、表示色を焼き込んだ unlit の GLB ＋ three.js（0.188.0、jsDelivr）＋ meshopt 圧縮とした。
3. 「鏡を通るたびに素材が変わる」が作品の核なので、静止した貼り絵にせず、ビューワーで再帰反射を描いて状態を切り替える（左右の壁で +1 / +2 は元と同じ）。
4. 4着は GLB の別シーンに分け、形が共通のサテンは頂点色だけを4組持つ。
5. 三角形の目安 200万は、4着ぶん全部とインスタンスの配置数を含めて数える。
6. 顔・頭・首・目・まつ毛・眉は削減しない。
7. カメラは部屋の中に制限する（外へ出ると手前の壁の裏になるため）。望遠の3視点（星屑・花びら・氷）は鏡の中を注視するため、その間だけ制限を外す。
8. 髪の色は元の静止画に合わせて手で補正した（`tools/export.cpp` の係数）。
9. 先行例は指定ブランチに無かったため、`claude/vigilant-keller-tjh43q`（threejs）と `claude/kind-ride-fl794g`（tsumugi）を参照した。成果は指定の作業ブランチ `claude/gallant-hamilton-itnk76` に置く（PR なし、main へは未反映）。
