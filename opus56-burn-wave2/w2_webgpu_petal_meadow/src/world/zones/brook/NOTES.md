# NOTES — brook 区画から共有側への申し送り

1. `bush_flower` は近LODが 44,410 三角形で、`tools/zonecheck.mjs` の上限（3万、`tree_*` のみ除外）を超えるため、使うだけで NG になる。brook では軽い `brook_bush`（近9,254／中668／遠52）を自作して置き換えた。
2. `lamp_post` は遠LOD 210、`tree_cherry_*` は 780〜888、`tree_willow` は 1,006 三角形。区画の遠LOD予算（12万）に対して重いので、brook では `brook_lamp`・`brook_cherry`・`brook_tree`・`brook_willow` を自作した（大桜1本だけ共有品 `tree_cherry_a`）。
3. 川面 `river_surface` は桟橋・舟の内側にも描かれるため、舟は床板を水面より 4.5cm 上に置いて水が見えないようにしている。
4. 水車は親の指定（x≒70〜100）より西の x=55.8 に置いた。望遠 eye(8,地面+5,-6)→橋・fov13 の右端が x≒59 なので、橋と水車を同じ画に入れるため。納屋・荷揚げ台・掛樋・水槽は x=64〜105 に続く。
