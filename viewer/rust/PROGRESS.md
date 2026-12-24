# PROGRESS — viewer/rust

- 12-25 03:40 JST 元作品(rust)と先行例(threejs/tsumugi、参考に cpp)を調査。方針: 元の経路追跡で頂点に見え方を焼き込み、現像して頂点色にした unlit の GLB を作る
- 12-25 03:55 JST 判断: 先行例に倣い元コードは変更せず、写し(tools/work)に export.rs を足してビルドする
- 12-25 04:00 JST 削減(1,975,388三角形、顔は無削減)ができ、焼き込みを実行中
