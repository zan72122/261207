/* 回る舞台。オルゴールの台のように、敷物の中からせり上がる。 */
var Stage = (() => {
  'use strict';
  const T = Math.PI * 2, CZ = -.2, H = .35, R = 1.8, PR = .53, RUG = .006, BULBS = 24;
  const COL = ['#e4483f', '#f2c14e', '#56b8e6', '#5cc16f', '#f2a7c3', '#f08a3c', '#f4efe4', '#a78bdb'];
  const cl = v => Math.max(0, Math.min(1, v)), sm = v => { v = cl(v); return v * v * (3 - 2 * v); };
  const GLOW = COL.map(c => hex(c).map(v => v * .85 + .1));
  let up;
  // 平らな天面が一度に床を抜けると「ぱっ」と出てしまう。先に丸く開いてから上がる
  const wide = r => .02 + .98 * sm(r / .32), top = r => RUG + .012 + (H - RUG - .012) * sm((r - .2) / .8);
  const at = (i, spin, k = 1) => { const a = i / 8 * T + spin; return [Math.sin(a) * R * k, Math.cos(a) * R * k]; };

  const base = () => {
    const b = Mesh(), L = (c, p, o = {}) => b.mat({ color: c, rough: .32, ...o }).lathe(p, 72);
    // 高さは天面を 0 とする（下は床にもぐる）
    L('#b9743c', [[2.5, -.6], [2.5, -.27], [2.49, -.25], [2.44, -.235]], { pat: 1 });
    L('#d8413a', [[2.44, -.235], [2.44, -.075]]);
    L('#e0a563', [[2.43, -.08], [2.475, -.072], [2.5, -.05], [2.5, -.03], [2.48, -.008], [2.44, 0], [2.3, 0]], { pat: 1 });
    // 帯の山もよう：クリーム色の半円
    for (let i = 0; i < 24; i++) { const a = (i + .5) / 24 * T; b.save().turn('y', a).move(0, -.235, 2.438).scale(.235, .115, .012).mat({ color: '#fbeccb', rough: .35 }).sphere(1, 14).load(); }
    for (let i = 0; i < 24; i++) { const a = i / 24 * T; b.save().turn('y', a).move(0, -.115, 2.44).mat({ color: '#f2c14e', rough: .2, metal: .7, pat: 4, emit: .05 }).sphere(.034, 10).load(); }
    b.mat({ color: '#f2c14e', rough: .22, metal: .7, pat: 4, emit: .05 }).save().move(0, -.247, 0).turn('x', Math.PI / 2).torus(2.465, .018, T, 72, 8).load();
    return b.build();
  };
  const deck = () => {
    const b = Mesh();
    b.mat({ color: '#e9bd84', rough: .3, pat: 1 }).lathe([[2.31, -.02], [2.31, .004], [2.31, .004], [1.12, .004]], 72);
    b.mat({ color: '#f2c14e', rough: .22, metal: .7, pat: 4, emit: .05 }).save().move(0, .004, 0).turn('x', Math.PI / 2).torus(2.305, .016, T, 72, 8).load();
    for (let i = 0; i < 8; i++) {
      const [x, z] = at(i, 0); b.save().move(x, 0, z);
      // くぼみ：ふちが少し盛り上がり、中が一段低い
      b.mat({ color: COL[i], rough: .28 }).lathe([[PR + .035, .004], [PR + .03, .022], [PR + .01, .032], [PR - .02, .03], [PR - .045, .016], [PR - .06, .012]], 40);
      b.mat({ color: hex(COL[i]).map(v => v * .62 + .3), rough: .55, pat: 2 }).lathe([[PR - .06, .012], [0, .012]], 36); b.load();
    }
    // まん中：花びらの絵と、真ちゅうの小さなつまみ
    b.mat({ color: '#fbeccb', rough: .35 }).lathe([[1.13, .004], [1.12, .014], [1.09, .018], [0, .018]], 60);
    for (let i = 0; i < 8; i++) { b.save().turn('y', (i + .5) / 8 * T).move(0, .016, .66).scale(.2, .012, .36).mat({ color: COL[(i * 3) % 8 === 6 ? 7 : (i * 3) % 8], rough: .3 }).sphere(1, 16).load(); }
    b.mat({ color: '#f2c14e', rough: .16, metal: .7, pat: 4, emit: .05 }).lathe([[.34, .016], [.33, .05], [.27, .07], [.2, .08], [.16, .11], [.15, .15], [.12, .19], [.06, .215], [0, .22]], 36);
    return b.build();
  };
  const bulbs = odd => { const b = Mesh().mat({ color: '#ffd98a', rough: .15, emit: .5 }); for (let i = odd; i < BULBS; i += 2) { const a = (i + .5) / BULBS * T; b.save().move(Math.sin(a) * 2.4, .03, Math.cos(a) * 2.4).sphere(.048, 12).load(); } return b.build(); };
  const lit = () => Mesh().mat({ color: '#fff3cf', rough: .6, emit: .35 }).lathe([[PR + .06, .02], [PR + .045, .04], [PR + .01, .05], [PR - .03, .045], [PR - .06, .02]], 36).mat({ color: '#ffffff', rough: .6, emit: .1 }).lathe([[PR - .06, .02], [0, .02]], 32).build();

  return {
    build() { up = { base: GL.mesh(base()), deck: GL.mesh(deck()), b0: GL.mesh(bulbs(0)), b1: GL.mesh(bulbs(1)), lit: GL.mesh(lit()) }; },
    height: H, count: 8,
    pad(i, spin = 0, rise = 1) { const [x, z] = at(i, spin, wide(rise)); return [x, rise <= 0 ? 0 : top(rise) + .012, CZ + z]; },
    draw({ t = 0, rise = 0, spin = 0, pads = [], beat = 0 }) {
      if (rise <= .001) return;
      const w = wide(rise), y = top(rise), m = M4.trs(0, y, CZ, 0, 0, 0, w, 1, w), s = M4.trs(0, y, CZ, 0, spin, 0, w, 1, w), on = sm((rise - .5) * 2);
      GL.draw(up.base, m); GL.draw(up.deck, s);
      // 豆電球は1つおきに明滅。拍に合わせて全部が少し強くなる
      const p = .5 + .5 * Math.sin(t * 3), g = [p, 1 - p].map(k => on * (.25 + .7 * k + 1.1 * beat));
      GL.draw(up.b0, m, { noShadow: 1, glow: g[0] }); GL.draw(up.b1, m, { noShadow: 1, glow: g[1] });
      if (on > .01) for (let i = 0; i < BULBS; i++) { const a = (i + .5) / BULBS * T; GL.spark({ x: Math.sin(a) * 2.41, y: y + .04, z: CZ + Math.cos(a) * 2.41, size: .11 + .07 * beat, c: [1, .72, .32], a: g[i & 1] * .4, kind: 0 }); }
      for (let i = 0; i < 8; i++) {
        const k = cl(pads[i] || 0); if (k < .02) continue;
        const [x, z] = at(i, spin, w), b = .78 + .22 * Math.sin(t * 4 + i * .4);
        GL.draw(up.lit, M4.trs(x, y + .004 * k, CZ + z, 0, 0, 0, w, k, w), { noShadow: 1, tint: GLOW[i], glow: k * b * .55 });
        for (let j = 0; j < 8; j++) { const a = (j / 8) * T + t * .8; GL.spark({ x: x + Math.sin(a) * PR, y: y + .07, z: CZ + z + Math.cos(a) * PR, size: .15, c: [1, .76, .36], a: .55 * k * b, kind: 0 }); }
        // 小さなきらめきが置き場から立ちのぼる
        for (let j = 0; j < 3; j++) { const v = (t * .5 + j / 3 + i * .13) % 1, a = j * 2.1 + i; GL.spark({ x: x + Math.sin(a) * .28, y: y + .12 + v * .75, z: CZ + z + Math.cos(a) * .28, size: .16, c: [1, .85, .5], a: Math.sin(v * Math.PI) * .8 * k, kind: 1 }); }
      }
    },
  };
})();
