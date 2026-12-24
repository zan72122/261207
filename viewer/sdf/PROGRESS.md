# PROGRESS — viewer/sdf

- [x] 元の作品 (origin/claude/fervent-mendel-b254py の opus56-methodtest2/sdf/) と先行例 (viewer/threejs, viewer/tsumugi) の調査
- [ ] 距離関数の評価とメッシュ抽出
- [ ] 色の焼き込みと GLB 書き出し
- [ ] ビューワー
- [ ] 確認

## 決めたこと
- 先行例は別ブランチにある (threejs: claude/vigilant-keller-tjh43q、tsumugi: claude/kind-ride-fl794g)。threejs の構成に倣い index.html + scene.glb とする。
- 距離関数は移植せず、元の GLSL をそのまま GPU(llvmpipe) で評価して格子点の値を取る。
- 色は元の経路追跡コードを頂点/テクセル向けに走らせて焼き込む (先行例 threejs の「元のシェーダーで焼き込む」に倣う)。
