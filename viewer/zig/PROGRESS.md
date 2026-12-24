# PROGRESS — viewer/zig

- [x] 先行例(viewer/threejs = claude/vigilant-keller-tjh43q、viewer/tsumugi = claude/kind-ride-fl794g)を確認
- [x] 元の作品(claude/quirky-ptolemy-xzx38v の opus56-methodtest2/zig)の形状を Zig 0.17.1 で再生成
- [x] 削減ツール(顔は無削減、合計 1,945,595 三角形)
- [ ] 元の経路追跡器で頂点色を焼き込み(実行中)
- [ ] GLB 書き出し・ビューワー確認

## 決めたこと
- 作業ブランチは claude/laughing-pascal-0sfmyb(指定の開発ブランチ)。
- 色は tsumugi の例に倣い、元のレンダラーで焼き込んで unlit の頂点色にする。
