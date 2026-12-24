# farms から共有側への連絡
- `bush_flower` は近LODが 44,410 三角形で、`zonecheck` の「3万以下」に掛かる（`tree_` 以外は不合格になる）。farms は自前の `farms_shrub` を使って避けた。
- `wall_stone_low`（遠102）、`fence_wood`（遠96）、`barrel`（遠154）、`win_plain`（遠72）は遠LODの三角形が多く、数を並べると遠LOD合計12万の予算を圧迫する。farms は石垣・柵・樽・鉢を自前の軽い形にした。
- `tools/bundle.mjs` は `export { A, B };` 形式に未対応。`export const` で書く必要がある。
- 畑の手前（南東 z -314〜-310、西 z -319〜-310）に、道・石垣・腰掛け・柳を置いた。川岸の区画（brook）と重なって見える場合は、farms の `land.js` の「手前の縁」を減らせばよい。
- 軽い設定の寄り（荷車の手前、x 197 z -388 付近）で、草地の地面に角ばった濃い模様が見えた。farms が置いた物ではなく、原因は調べていない。
