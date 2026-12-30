/* ゴムまりの子。黄色い帯と浮き出た星。つぶれても体積が変わらないように見せる。 */
(() => {
  const R = .6, CY = .546, D = Math.PI / 180, FACE = 12 * D;
  /** 平らな絵 (x,y,高さ) を、半径 r の球の面に沿わせる。原点は面の上のまん中 */
  const onBall = (r, [x, y, z]) => { const a = x / r, b = y / r, k = r + z; return [k * Math.sin(a) * Math.cos(b), k * Math.sin(b), k * Math.cos(a) * Math.cos(b) - r]; };
  // 顔は平らに作られているので、頬が球から浮かないように曲げる
  const bendFace = (parts, r) => {
    for (const k in parts) {
      const { pos: p, nrm: n } = parts[k].mesh;
      for (let i = 0; i < p.length; i += 3) {
        const a = p[i] / r, b = p[i + 1] / r, q = onBall(r, [p[i], p[i + 1], p[i + 2]]), m = M4.dir(M4.trs(0, 0, 0, -b, a), [n[i], n[i + 1], n[i + 2]]);
        p.set(q, i); n.set(m, i);
      }
    }
    return parts;
  };
  // 角の丸い星の輪郭（てっぺんが先。長さ1）
  const N = 30, raw = [...Array(N)].map((_, i) => { const f = Math.abs((i / N * 5) % 1 - .5) * 2, a = (1 - f) * Math.PI / 5, q = .54; return q * Math.sin(Math.PI / 5) / (Math.sin(a) + q * Math.sin(Math.PI / 5 - a)); });
  const edge = raw.map((v, i) => (v * 2 + raw[(i + 1) % N] + raw[(i + N - 1) % N]) / 4);
  const star = (B, lat, lon, size, spin = 0) => {
    const ring = [[0, 1], [.55, .98], [.86, .78], [1, -.25]], P = (j, i) => { const a = i / N * 2 * Math.PI + spin, q = ring[j][0] * edge[i % N] * size, v = onBall(R, [-Math.sin(a) * q, Math.cos(a) * q, ring[j][1] * .024]); v[2] += R; return v; };
    B.save().turn('y', lon * D).turn('x', -lat * D);
    for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) { const a = P(j, i), b = P(j, i + 1), c = P(j + 1, i), d = P(j + 1, i + 1); B.tri(a, c, d); if (j) B.tri(a, d, b); }
    B.load();
  };
  Toy.define('rubber', {
    r: .66, h: 1.15,
    build() {
      const B = Mesh(), band = [], w = 9.5 * D;
      B.mat({ color: '#5cc16f', rough: .58 }).sphere(R, 38);
      for (let i = 0; i <= 4; i++) { const t = [-1, -.8, 0, .8, 1][i], h = .024 * (1 - t ** 6) - .004, a = t * w; band.push([(R + h) * Math.cos(a), (R + h) * Math.sin(a)]); }
      B.mat({ color: '#ffd23c', rough: .55 }).save().turn('z', 12 * D).turn('x', 33 * D).lathe(band, 44).load();
      star(B, 63, 0, .19);
      for (const k of [-1, 1]) { star(B, 30 + k * 13, k * 84, .16, k * -.25); star(B, -30, k * 122, .15, k * .3); }
      star(B, -4, 180, .19); star(B, 76, 180, .12, Math.PI);
      // 底を少し平らにして、床にぺたっと座らせる。ほぼ0の x は0にそろえる（正面の縦の継ぎ目が見えないように）
      B.warp(([x, y, z]) => { if (Math.abs(x) < 1e-6) x = 0; const e = -y - .48; return e > 0 ? [x, -.48 - .07 * Math.tanh(e / .07), z] : [x, y, z]; });
      return { body: { mesh: B.build() }, ...bendFace(Face.parts(.54), R) };
    },
    pose(st) {
      const { t, hit, awake, beat, hot, seed = 0 } = st, nap = 1 - awake, p = 1 - beat, shake = Math.min(1, Math.abs(hit));
      const sy = (1 - nap * (.07 - .035 * Math.sin(t * 1.7 + seed)) + awake * .012 * Math.sin(t * 2.6 + seed)) * (1 - (hit > 0 ? .37 : .42) * hit) * (1 - .17 * beat * Math.cos(p * 5));
      // 横は 1/√縦。さらに横と奥行きを逆にゆらして「ぷるぷる」を足す
      const j = 1 + .07 * shake * Math.sin(t * 27 + seed), sx = 1 / Math.sqrt(sy), up = .2 * Math.max(0, -hit) + .13 * beat * Math.sin(p * Math.PI);
      const m = M4.trs(0, CY * sy + up, 0, 0, 0, 0, sx * j, sy, sx / j), k = .1 * shake * Math.sin(t * 19 + seed * 2) + awake * .025 * Math.sin(t * 1.3 + seed);
      // かたむけると床にめりこむので、上だけを横へずらす
      m[4] = k * sy; m[12] = k * (CY * sy);
      const o = { glow: .55 * hot + .3 * beat }, f = M4.mul(m, M4.mul(M4.trs(0, 0, 0, -FACE), M4.trs(0, 0, R - .004)));
      return [['body', m, o], ...Face.pose(st, f).map(([n, q]) => [n, n === 'smile' ? wide(q, st.hit) : q])];
    },
  });
  // 笑った口は横へ広がる。頬が球から離れないよう、曲がりも同じだけ深くする
  const wide = (q, h) => { const k = 1 + .25 * Math.max(0, h); return M4.mul(q, M4.trs(0, 0, 0, 0, 0, 0, 1, 1 / (1 + .3 * Math.max(0, h)), k * k)); };
})();
