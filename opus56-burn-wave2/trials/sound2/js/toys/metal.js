/* 金属：鉤（かぎ）にぶら下がった、真ちゅうの鐘。
 * hit はすぐ止まるばねなので、それを合図に自前の振り子をゆらし、長い余韻を目で見せる。 */
(() => {
  // 金属だけだと映り込みの暗い所がにごるので、地の色と発光をほんの少し足して、おもちゃらしい金色に保つ
  const BRASS = { color: '#ffcb57', rough: .13, metal: .85, pat: 4, emit: .05 }, BAND = { color: '#f0a040', rough: .2, metal: .85, pat: 4, emit: .04 }, DARK = { color: '#9a6424', rough: .5, metal: .8 }, POST = { color: '#e4a544', rough: .22, metal: .88, pat: 4, emit: .04 }, STEEL = { color: '#ffffff', rough: .15, metal: .55, pat: 4, emit: .08 };
  /** 点の並びを、なめらかな曲線にする */
  const curve = (p, n) => { const o = []; for (let i = 0; i < p.length - 1; i++) for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n, [a, b, c, d] = [p[i - 1] || p[i], p[i], p[i + 1], p[i + 2] || p[i + 1]]; o.push(b.map((v, j) => v + .5 * t * (c[j] - a[j] + t * (2 * a[j] - 5 * v + 4 * c[j] - d[j] + t * (3 * (v - c[j]) + d[j] - a[j]))))); } return o; };
  const TOP = 1.36, FACE = .43, FY = -.47;
  const OUT = [[.49, -.9], [.52, -.885], [.525, -.86], [.5, -.815], [.455, -.735], [.42, -.65], [.4, -.55], [.392, -.45], [.38, -.35], [.35, -.26], [.29, -.185], [.2, -.14], [.1, -.122], [0, -.118]];
  const radius = y => { for (let i = 1; i < OUT.length; i++) if (y <= OUT[i][1]) { const [a, b] = [OUT[i - 1], OUT[i]], k = (y - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * Math.max(0, k); } return 0; };
  /** 平らな顔を、鐘の丸みに巻きつける（ほおが宙にうくのを防ぐ） */
  const wrap = b => {
    const R0 = radius(FY);
    for (let i = 0; i < b.pos.length; i += 3) {
      const [x, y, z] = b.pos.subarray(i, i + 3), a = x / R0, r = radius(FY + y) + z, s = Math.sin(a), c = Math.cos(a), [nx, , nz] = b.nrm.subarray(i, i + 3);
      b.pos[i] = s * r; b.pos[i + 2] = c * r - R0; b.nrm[i] = nx * c + nz * s; b.nrm[i + 2] = nz * c - nx * s;
    }
    return b;
  };
  const P = { t: null, a: 0, v: 0, b: 0, u: 0, hit: 0 };
  /** 鐘 a と玉 b の振り子。静止画や時刻が飛んだ時は hit から形を決める */
  const swing = ({ t, hit }) => {
    let dt = P.t === null ? -1 : t - P.t;
    if (dt < 0 || dt > 1) { Object.assign(P, { a: hit * .32, v: 0, b: hit * .04, u: 0 }); dt = 0; }
    else {
      // ばねが 0 より上へのびた分だけ押す。一瞬で上がっても、数コマかけて上がっても、同じ強さになる
      const kick = Math.max(0, hit - Math.max(0, P.hit)) * 2.1;
      // 連打しても、ゆれの大きさは 0.4 ラジアンまで（隣にぶつけない）
      if (kick) { const top = Math.sqrt(Math.max(0, 3.9 - 24 * P.a * P.a)); P.v = Math.max(-top, Math.min(top, P.v + (P.v < 0 ? -kick : kick))); }
      dt = Math.min(dt, .1);
      for (let n = Math.ceil(dt / .01), h = dt / (n || 1); n > 0; n--) {
        P.v += (-24 * P.a - .75 * P.v) * h; P.a += P.v * h;
        P.u += (30 * (P.a - P.b) - 12 * P.b - 1.1 * P.u) * h; P.b += P.u * h;
        const d = P.b - P.a; if (Math.abs(d) > .3) { P.b = P.a + Math.sign(d) * .3; P.u = P.v - (P.u - P.v) * .4; }   // 玉が内側に当たって返る
      }
    }
    P.t = t; P.hit = hit; return P;
  };
  Toy.define('metal', {
    r: .62, h: 1.5,
    build() {
      const stand = Mesh(), bell = Mesh(), ball = Mesh(), ring = (m, r, y, w) => m.save().move(0, y, 0).turn('x', Math.PI / 2).torus(r, w, Math.PI * 2, 36, 5).load();
      stand.mat(POST).save().move(0, 0, -.12).lathe([[.46, 0], [.48, .02], [.47, .05], [.43, .07], [.36, .075], [.33, .1], [0, .11]], 30).load();
      stand.tube(curve([[.24, .06, -.4], [.47, .5, -.58], [.47, 1.1, -.54], [.2, 1.47, -.24], [-.03, 1.45, 0], [-.04, 1.345, .02], [.04, 1.34, .02]], 4), .036, 8).save().move(.05, 1.35, .02).sphere(.052, 10).load();
      bell.mat(BRASS).lathe(OUT, 42).mat(DARK).lathe([[0, -.2], [.24, -.24], [.33, -.35], [.36, -.55], [.4, -.72], [.47, -.87], [.49, -.9]], 26);
      bell.mat(BAND); ring(bell, .462, -.75, .028); ring(bell, .345, -.25, .02);
      bell.mat(BRASS).save().move(0, -.05, 0).turn('y', Math.PI / 2).torus(.075, .026, Math.PI * 2, 16, 6).load();
      ball.mat(DARK).tube([[0, -.2, 0], [0, -1.05, 0]], .02, 6).mat(STEEL).save().move(0, -1.13, 0).sphere(.125, 16).load();
      const face = Face.parts(FACE); for (const k in face) wrap(face[k].mesh);
      return { stand: { mesh: stand.build() }, bell: { mesh: bell.build() }, ball: { mesh: ball.build() }, ...face };
    },
    pose(st) {
      const { t, hit, beat, awake: w } = st, S = Math.sin, p = swing(st), o = { glow: st.hot * .4 + beat * .08 }, breath = S(t * 1.7) * (1 - w);
      const idle = S(t * 1.25) * .035 * (.4 + .6 * w), pitch = -.13 * w + .07 * (1 - w) + breath * .012 - beat * .05;
      const a = M4.trs(0, TOP, 0, pitch, S(t * .9) * .06 * w, p.a + idle + hit * .05, 1 + breath * .012);
      const b = M4.trs(0, TOP, 0, pitch * .5, 0, p.b + S(t * 1.25 - .7) * .045 * (.4 + .6 * w));
      return [['stand', M4.id(), o], ['bell', a, o], ['ball', b, o], ...Face.pose(st, M4.mul(a, M4.trs(0, FY, radius(FY) + .004)))];
    },
  });
})();
