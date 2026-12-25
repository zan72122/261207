# NOTES — brook 区画から共有側への申し送り

1. `bush_flower` は近LODが 44,410 三角形で、`tools/zonecheck.mjs` の上限（3万、`tree_*` のみ除外）を超えるため、使うだけで NG になる。brook では軽い `brook_bush`（近9,254／中668／遠52）を自作して置き換えた。
2. `lamp_post` は遠LOD 210、`tree_cherry_*` は 780〜888、`tree_willow` は 1,006 三角形。区画の遠LOD予算（12万）に対して重いので、brook では `brook_lamp`・`brook_cherry`・`brook_tree`・`brook_willow` を自作した（大桜1本だけ共有品 `tree_cherry_a`）。
3. 川面 `river_surface` は桟橋・舟の内側にも描かれるため、舟は床板を水面より 5cm 上に置いて水が見えないようにしている（喫水は中央 0.20m、端 0.15m）。水面の高さや波の上下を変える時は、舟（`brook_boat`）・舟まわりの水（`brook_boatwater`）・波紋（`brook_ripple`、`brook_ripple_b`）が `riverY` の 1cm 上にある点に注意。
4. 水車は親の指定（x≒70〜100）より西の x=55.8 に置いた。望遠 eye(8,地面+5,-6)→橋・fov13 の右端が x≒59 なので、橋と水車を同じ画に入れるため。納屋・荷揚げ台・掛樋・水槽は x=64〜105 に続く。
5. 共有の `gable()`（`src/world/mesh.js`）は屋根の裏に瓦の前縁が飛び出し、下から見ると弧の線が並ぶ。`house()` を使う全区画で起きる。brook の4棟（水車小屋・臼小屋・粉の納屋・番小屋）は `details.js` の `eaves(c, h, {jet, thatch})` で裏板・垂木・鼻隠しを張って隠した。`house()` の戻り値だけで動くので、共有側へ移せば他の区画にも使える（木組みの2階建ては `jet: 0.32`）。
6. 材質 `stone`・`cobble` は形に関係なく 0.62×0.30m などの積み石の目地を描く。丸い物・一枚石（石臼・手すり子・腰掛け・卓）には `plain` を使うこと。
7. `tools/supportcheck.mjs` は水面を支えに数えないため、舟・睡蓮・波紋が「浮いた塊」に出る（seed 1 で 51、睡蓮50と花積みの小舟1）。
8. 共有の `growTree()`（`src/world/mesh.js`）は花と葉を枝先のまわりに正規分布で散らすので、外れた物が枝から 1m ほど離れて宙に浮く（監査 A_26 右上）。`brook_cherry` は骨組みだけを `growTree` から取り、花を小枝の上に付けて直した（`plants.js` の `cherry`）。`tree_cherry_a/b` など共有の木にも同じ性質が残る。共有側で直すなら `rng.gauss()` を ±1.5 で切るのが小さい直し。
9. `blob()` の起伏を 0.3 以上にすると面が折れ込む。`static.wgsl` は視線と逆向きの法線を反転するので、折れた所が縁の暗い枠になる。岩には `util.js` の `boulder(m, R, su, sv, seed)`（凸が保証される玉石）を使う。`westvale_rka/b/c` は直す前の brook の岩と同じ作り。
10. 垣や低木の芯は `util.js` の `clad()`（葉を面に沿わせて貼る）で覆う。`fluff()` の葉は水平に寝るので、縦の面には使わない。
