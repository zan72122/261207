/* 水：まるい金魚鉢。水は球の中心を軸に回すので、傾いても鉢からはみ出さない。 */
Toy.define('water', {
  r: .64, h: 1.15,
  build() {
    const C = .6, R = .62, W = .585, L = .31, Y0 = .455, arc = (r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const k = a + (b - a) * i / n; return [r * Math.cos(k), r * Math.sin(k)]; });
    const el = Math.asin(L / W), rl = W * Math.cos(el), PI = Math.PI, zf = (x, y) => Math.sqrt(Math.max(.01, (R + .012) ** 2 - x * x - (y + Y0 - C) ** 2));
    // 台・砂・ふち・水草は不透明。透ける部品だけだと床にとけて形が読めない
    const base = Mesh().mat({ color: '#3ea8ea', rough: .3, emit: .08 }).lathe([[.33, 0], [.375, .02], [.39, .055], [.37, .1], [.3, .125]], 28)
      .mat({ color: '#ffe9bd', rough: .9, pat: 6 }).lathe([[.36, .15], [.34, .19], [.26, .235], [.13, .26], [0, .265]], 20)
      .mat({ color: '#eefaff', rough: .08, emit: .12 }).save().move(0, 1.075, 0).turn('x', PI / 2).torus(.475, .042, PI * 2, 28, 7).load();
    for (const [x, z, r, c] of [[.23, .1, .06, '#ff8fae'], [-.05, -.22, .055, '#ffd84d'], [-.24, .06, .05, '#ffffff']]) base.mat({ color: c, rough: .35 }).save().move(x, .25, z).scale(1, .75, 1).sphere(r, 8).load();
    for (const [x, z, h, b] of [[-.36, -.12, .36, .05], [-.27, -.24, .5, -.05], [.36, -.16, .34, -.04]]) base.mat({ color: '#2fbf6b', rough: .5, emit: .08 }).tube([0, 1, 2, 3, 4].map(i => [x + b * Math.sin(i * 1.5), .2 + h * i / 4, z]), k => .008 + .034 * Math.sin(PI * Math.min(1, k * .9 + .1)), 6);
    // 絵本のガラスの白いつや。左上に1本と点1つ
    base.mat({ color: '#ffffff', rough: .2, emit: .5 }).tube(Array.from({ length: 8 }, (_, i) => { const e = .02 + i * .075, a = -.86 + i * .035; return [R * Math.cos(e) * Math.sin(a), C + R * Math.sin(e), R * Math.cos(e) * Math.cos(a)]; }), k => .004 + .018 * Math.sin(PI * k), 5);
    // 顔の下地は鉢の丸みにそわせる。顔の部品も同じ丸みに曲げ、ほおが浮かないようにする
    const n0 = base.count; base.mat({ color: '#d3f2fe', rough: .3, emit: .16 }).save().turn('x', PI / 2).lathe([[0, -.05], [.96, -.05], [1, -.03], [.97, -.01], [.88, 0], [.6, 0], [.3, 0], [0, 0]], 20).load().warp(([x, y, z]) => [x * .425, Y0 + y * .235, zf(x * .425, y * .235) + z], n0);
    const face = Face.parts(.44, { cheek: '#ff94aa' });
    for (const k in face) { const p = face[k].mesh.pos; for (let i = 0; i < p.length; i += 3) p[i + 2] += zf(p[i], p[i + 1]) - zf(0, 0); }
    // 上下の見えない点は、水を鉢より後に描かせるため（GL は大きい物ほど手前とみなす）。先に描くと鉢が水の青を消す
    const water = Mesh().mat({ color: '#22c0f4', rough: .05, emit: .06 }).lathe(arc(W, -1.1, el, 8), 28); for (const y of [-.95, .95]) water.tri([0, y, 0], [0, y, 0], [0, y, 0]);
    const surf = Mesh().mat({ color: '#8fdcfb', rough: .12, emit: .1 }).lathe([5, 4, 3, 2, 1, 0].map(i => [rl * i / 5, 0]), 24)
      .warp(([x, , z]) => { const q = 1 - (x * x + z * z) / (rl * rl); return [x, (Math.sin(x * 11 + .6) * .07 + Math.sin(z * 9 + x * 4) * .04) * q, z]; });
    const line = Mesh().mat({ color: '#ffffff', rough: .2, emit: .25 }).turn('x', PI / 2).torus(rl - .004, .013, PI * 2, 24, 4);
    const bowl = Mesh().mat({ color: '#d9f3ff', rough: .05 }).lathe([...arc(R, -.95, .74, 9).map(([r, y]) => [r, y + C]), [.44, 1.045], [.475, 1.075]], 28);
    // 魚は木のおもちゃのように丸く、しま1本。正面は +X
    const fish = Mesh().mat({ color: '#ff961c', rough: .3, emit: .32 }).save().scale(1.42, 1, .74).sphere(.13, 16).load()
      .save().move(-.02, .115, 0).turn('z', .5).scale(1.3, .8, .32).sphere(.058, 8).load()
      .mat({ color: '#ffffff', rough: .3, emit: .25 }).save().move(-.02, 0, 0).scale(1, 1, .74).turn('y', PI / 2).torus(.126, .017, PI * 2, 16, 4).load();
    for (const k of [-1, 1]) fish.mat({ color: '#ffffff', rough: .2, emit: .25 }).save().move(.092, .03, k * .068).sphere(.038, 8).load().mat({ color: '#2c2430', rough: .15 }).save().move(.102, .032, k * .092).sphere(.022, 8).load()
      .mat({ color: '#ffb52e', rough: .35, emit: .25 }).save().move(.0, -.05, k * .1).turn('x', k * .6).scale(1.2, .5, .3).sphere(.05, 8).load();
    const tail = Mesh().mat({ color: '#ffb52e', rough: .35, emit: .25 });
    for (const k of [-1, 1]) tail.save().move(-.065, k * .042, 0).turn('z', -k * .6).scale(1.5, .8, .32).sphere(.058, 8).load();
    const drop = Mesh().mat({ color: '#6fd0fb', rough: .08, emit: .22 }).lathe([[0, -.05], [.04, -.035], [.048, -.005], [.026, .045], [0, .09]], 8);
    return { base: { mesh: base.build() }, surf: { mesh: surf.build() }, line: { mesh: line.build() }, fish: { mesh: fish.build() }, tail: { mesh: tail.build() }, drop: { mesh: drop.build() }, water: { mesh: water.build(), glass: true }, bowl: { mesh: bowl.build(), glass: true }, ...face };
  },
  pose(st) {
    const { t, hit, awake: a, beat, seed } = st, C = .6, L = .31, up = 1 - a, g = { glow: st.hot * .55 }, T = M4.trs, X = M4.mul, s0 = seed * 1.7;
    const sq = 1 + up * .018 * Math.sin(t * 1.7) - hit * .07 + beat * .05, lean = -hit * .07, px = lean > 0 ? -.33 : .33;
    // 傾きの軸を台のふちに置く。中心で回すと台が床にめりこむ
    const b = X(X(T(px, 0, 0, 0, 0, lean), T(-px)), T(0, 0, 0, 0, 0, 0, 2 - sq, sq, 2 - sq)), w = X(b, T(0, C, 0, hit * .13 + beat * .1 * Math.sin(t * 9), 0, hit * .3 + a * .035 * Math.sin(t * 2.1 + s0)));
    const wave = Math.abs(hit) * .85 + beat * .5 + .1 + a * .1;
    const out = [['base', b, g], ['surf', X(w, T(0, L, 0, 0, hit * .8 + t * .35, 0, 1, wave, 1)), g], ['line', X(w, T(0, L)), g]];
    // 眠る魚は砂の上でゆらゆら。起きると鉢の奥がわを回る（手前は顔にかくれるため）
    const p = t * 1.15 + s0, e = a * a * (3 - 2 * a), fx = .24 * Math.cos(p) * e + .04 * up, fz = -.1 - .13 * Math.sin(p) * e, yaw = Math.atan2(.13 * Math.cos(p), -.24 * Math.sin(p)) * e;
    const f = X(b, T(fx, .41 + e * (.09 + .03 * Math.sin(t * 2.3)) + hit * .05 + beat * .05, fz, 0, yaw, .1 * Math.sin(t * 1.9) * (.4 + e) + hit * .35, 1.08));
    out.push(['fish', f, g], ['tail', X(f, T(-.165, 0, 0, 0, Math.sin(t * (3 + e * 9)) * (.15 + .4 * e))), g]);
    // しずくは水面から出て弧でもどる。ばねが戻る側では向きを変え、2度めの小さなはねにする
    const j = Math.max(Math.abs(hit) ** .75, 3 * beat * (1 - beat));
    if (j > .16) for (let i = 0; i < 5; i++) { const q = i * 1.257 + s0 + (hit < 0 ? 1 : .4), r = .16 + .3 * j, y = j * (.42 + .16 * ((i * 2) % 3)); out.push(['drop', X(b, T(Math.sin(q) * r, C + L - .06 + y, Math.cos(q) * r, 0, 0, 0, Math.min(1, j * 2.4 - .3) * (.8 + .25 * (i % 3)))), g]); }
    return [...out, ['water', w, { ...g, alpha: 1.2 }], ['bowl', b, g], ...Face.pose(st, X(b, T(0, .455, .6226)))];
  },
});
