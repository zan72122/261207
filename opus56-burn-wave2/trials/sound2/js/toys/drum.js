/* おもちゃの太鼓の子。皮は「ふくらんだ形」と「へこんだ形」の2枚。平らになった所で差しかえるので、つなぎ目は見えない。 */
(() => {
  'use strict';
  const AKA = '#e4483f', KIN = '#f2c14e', R = .565, S = .5, FY = .465, TOP = .9;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;

  function body() {
    const m = Mesh().mat({ color: AKA, rough: .28 }).lathe([[R - .012, .08], [R + .002, .28], [R + .002, .62], [R - .012, .84]], 40);
    m.mat({ color: '#8d2a26', rough: .8 }).lathe([[.001, .012], [.52, .012]].reverse(), 32);
    for (const y of [0, .79]) m.mat({ color: KIN, rough: .3, metal: .85, pat: 4 }).lathe([[R - .03, y + .008], [R + .026, y], [R + .052, y + .028], [R + .052, y + .1], [R + .026, y + .13], [R - .006, y + .122], [R - .012, y + .1]], 40);
    // ひも。2本をより合わせ、顔の前だけは「八」の字に開けて目をふさがない
    const D = Math.PI / 180, legs = 8, step = 312 / legs, strand = 9;
    m.mat({ color: '#f6c84f', rough: .55, pat: 2 });
    for (let k = 0; k < legs; k++) for (const s of [0, Math.PI]) {
      const p = []; for (let i = 0; i <= strand; i++) { const u = i / strand, a = (24 + (k + u) * step) * D, y = mix(.8, .12, k % 2 ? 1 - u : u), h = u * Math.PI * 5 + s, r = R + .02 + .013 * Math.cos(h), q = a + .02 * Math.sin(h); p.push([Math.sin(q) * r, y + .008 * Math.sin(h), Math.cos(q) * r]); }
      m.tube(p, .018, 4);
    }
    for (let k = 0; k <= legs; k++) { const a = (24 + k * step) * D, y = k % 2 ? .13 : .785; m.mat({ color: '#fff3d6', rough: .3 }).save().move(Math.sin(a) * (R + .035), y, Math.cos(a) * (R + .035)).sphere(.036, 8).load(); }
    return m.build();
  }
  const skin = pts => { const m = Mesh(), n = pts.length; pts.forEach((p, i) => { if (i < n - 1) m.mat({ color: i === 2 ? '#efe3cf' : '#fffaf1', rough: .5 }).lathe([p, pts[i + 1]], 40); }); return m.build(); };
  const stick = () => Mesh().mat({ color: '#e0a86a', rough: .4, pat: 1 }).tube([[-.15, 0, 0], [.43, 0, 0]], u => mix(.036, .024, u), 8).save().move(-.15, 0, 0).sphere(.036, 8).load()
    .mat({ color: '#c9803f', rough: .35, pat: 1 }).save().move(.45, 0, 0).scale(1.25, 1, 1).sphere(.062, 12).load().mat({ color: AKA, rough: .3 }).sphere(.08, 12).build();
  // 顔を胴の丸みに巻きつける。平らなままだと、ほっぺが宙に浮く
  const wrap = b => {
    const p = b.pos, n = b.nrm; for (let i = 0; i < p.length; i += 3) { const a = p[i] / R, s = Math.sin(a), c = Math.cos(a), r = R + p[i + 2], x = n[i], z = n[i + 2]; p[i] = s * r; p[i + 2] = c * r - R; n[i] = x * c + z * s; n[i + 2] = z * c - x * s; } return b;
  };

  Toy.define('drum', {
    r: .64, h: 1.15,
    build() {
      const f = Face.parts(S, { cheek: '#ffb0a0' }); for (const k in f) wrap(f[k].mesh);
      return { body: { mesh: body() }, skin: { mesh: skin([[R - .005, 0], [.5, .018], [.4, .034], [.375, .037], [.2, .052], [.001, .058]]) }, dent: { mesh: skin([[R - .005, 0], [.5, -.016], [.4, -.065], [.375, -.08], [.2, -.165], [.001, -.195]]) }, stick: { mesh: stick() }, ...f };
    },
    pose(st) {
      const w = st.awake, hit = clamp(st.hit, -1, 1), on = { glow: st.hot * .35 }, br = Math.sin(st.t * 1.5 + st.seed), idle = Math.sin(st.t * 3 + st.seed) * w, hop = Math.sin(st.beat * Math.PI);
      const tall = mix(.95 + .018 * br, 1, w) * (1 - .13 * hit) * (1 + .05 * st.beat), wide = (1 + (1 - w) * (.02 - .008 * br)) * (1 + .06 * hit);
      const lean = .03 * idle + .04 * (1 - w) + .06 * hit * Math.cos(st.seed * 1.7);
      const b = M4.mul(M4.trs(0, Math.abs(Math.sin(lean)) * .62 * wide + .12 * hop, 0, 0, 0, lean), M4.trs(0, 0, 0, 0, 0, 0, wide, tall, wide));
      const dip = 1 - 2.3 * Math.max(hit, st.beat * .7) + .6 * Math.max(0, -hit) + (1 - w) * .15 * br, sk = M4.mul(b, M4.trs(0, TOP, 0, 0, 0, 0, 1, Math.max(.03, dip > 0 ? dip : -dip), 1));
      const arm = s => { const up = .05 + w * (.1 + .07 * Math.sin(st.t * 3 + st.seed + s * 1.57)) + .8 * Math.abs(hit) + .55 * hop; return M4.mul(b, M4.mul(M4.trs(s * (R + .025), .985, .06, 0, s < 0 ? -.22 : Math.PI + .22, -s * up), M4.id())); };
      // 笑顔の横のびは控えめに。胴が丸いので、大きくのばすとほっぺが浮く
      return [['body', b, on], [dip > 0 ? 'skin' : 'dent', sk, on], ['stick', arm(-1), on], ['stick', arm(1), on], ...Face.pose({ ...st, hit: hit * .3 }, M4.mul(b, M4.trs(0, FY, R + .012)))];
    },
  });
})();
