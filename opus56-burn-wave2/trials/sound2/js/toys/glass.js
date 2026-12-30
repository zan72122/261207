/* ガラス：足つきの杯。水の鉢と見分けがつくよう、細い軸と広がった口で縦長にする。 */
Toy.define('glass', {
  r: .56, h: 1.42,
  build() {
    const PI = Math.PI, Y0 = .88, wall = [[.05, .44], [.2, .48], [.34, .56], [.43, .68], [.47, .82], [.475, .98], [.475, 1.15], [.485, 1.27], [.505, 1.38]];
    const rad = y => { let i = 1; while (i < 8 && wall[i][1] < y) i++; const [a, b] = [wall[i - 1], wall[i]]; return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); };
    const zf = (x, y) => Math.sqrt(Math.max(.01, (rad(y + Y0) + .014) ** 2 - x * x));
    // ふち・玉かざり・足のへりだけ不透明にして、透けても輪かくが読めるようにする
    const frame = Mesh().mat({ color: '#fff0f6', rough: .06, emit: .16 }).save().move(0, 1.38, 0).turn('x', PI / 2).torus(.505, .032, PI * 2, 36, 8).load()
      .mat({ color: '#ff6ba6', rough: .1, emit: .15 }).save().move(0, .3, 0).scale(1, .82, 1).sphere(.12, 16).load()
      .mat({ color: '#ffd3e2', rough: .08, emit: .12 }).save().move(0, .034, 0).turn('x', PI / 2).torus(.375, .034, PI * 2, 32, 7).load();
    // 絵本のガラスの白いつや。左上に長い1本、足に短い1本
    frame.mat({ color: '#ffffff', rough: .2, emit: .5 }).tube(Array.from({ length: 7 }, (_, i) => { const y = .93 + i * .056, r = rad(y) + .004; return [-r * Math.sin(.8), y, r * Math.cos(.8)]; }), k => .004 + .02 * Math.sin(PI * k), 5);
    // 顔の下地と顔の部品を、杯の丸みにそわせる
    const n0 = frame.count; frame.mat({ color: '#ffe3ee', rough: .28, emit: .2 }).save().turn('x', PI / 2).lathe([[0, -.05], [.96, -.05], [1, -.03], [.97, -.01], [.88, 0], [.6, 0], [.3, 0], [0, 0]], 24).load().warp(([x, y, z]) => [x * .33, Y0 + y * .225, zf(x * .33, y * .225) + z], n0);
    const face = Face.parts(.37, { cheek: '#ff7da2' });
    for (const k in face) { const p = face[k].mesh.pos; for (let i = 0; i < p.length; i += 3) p[i + 2] += zf(p[i], p[i + 1]) - zf(0, 0); }
    const cup = Mesh().mat({ color: '#ff62b0', rough: .05, emit: .04 }).lathe([[.37, .05], [.24, .07], [.12, .11], [.062, .18], [.052, .3], [.06, .42], ...wall.slice(1)], 32);
    const inner = Mesh().mat({ color: '#ffd3e3', rough: .05 }).lathe([[0, .53], [.2, .545], [.31, .61], [.39, .71], [.425, .84], [.43, 1], [.435, 1.16], [.475, 1.38]], 32);
    const orb = Mesh().mat({ color: '#ffffff', rough: .08, emit: .2 }).sphere(.135, 14);
    return { frame: { mesh: frame.build() }, orb: { mesh: orb.build() }, inner: { mesh: inner.build(), glass: true }, cup: { mesh: cup.build(), glass: true }, ...face };
  },
  pose(st) {
    const { t, hit, awake: a, beat, seed } = st, T = M4.trs, X = M4.mul, up = 1 - a, k = Math.abs(hit), g = { glow: st.hot * .55 };
    // 硬いので形はつぶさず、こまかいふるえと傾きで見せる。軸は足のへり
    const buzz = Math.sin(t * 74) * (k * .028 + beat * .03), lean = -hit * .15 + buzz + a * .012 * Math.sin(t * 1.5 + seed), px = lean > 0 ? -.4 : .4, s = 1 + up * .014 * Math.sin(t * 1.7) + beat * .04;
    const b = X(X(T(px, 0, 0, 0, 0, lean), T(-px)), T(0, 0, 0, 0, Math.sin(t * 61) * k * .03, 0, 2 - s, s, 2 - s)), out = [['frame', b, g]];
    [[-.26, .735, -.05, hex('#38b6ff')], [.26, .735, -.05, hex('#ffc91f')], [0, .74, -.25, hex('#a878ff')], [0, .915, -.08, hex('#6fdc52')]].forEach(([x, y, z, c], i) => {
      const hop = Math.abs(Math.sin(t * 13 + i * 2)) * (k * .14 + beat * .1) * (i === 3 ? 1.8 : 1) + a * .012 * Math.sin(t * 2 + i * 2);
      out.push(['orb', X(b, T(x + hit * .04, y + hop, z)), { tint: c, glow: g.glow }]);
    });
    return [...out, ['inner', b, g], ['cup', b, { ...g, alpha: .65 }], ...Face.pose(st, X(b, T(0, .88, .4958)))];
  },
});
