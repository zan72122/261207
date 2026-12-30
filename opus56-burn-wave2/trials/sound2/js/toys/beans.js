/* マラカスの子。丸い頭が上、持ち手が下。丸い足で起き上がりこぼしのように傾く。 */
(() => {
  const R = .425, HY = 1.06, SY = 1.08, RB = .25, D = Math.PI / 180, FACE = 3 * D;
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
  // 少しふくらんだ水玉
  const dot = (B, lat, lon, size) => {
    const P = (q, h, i) => { const a = i / 14 * 2 * Math.PI, k = R + h, b = q / R; return [-Math.sin(a) * Math.sin(b) * k, Math.cos(a) * Math.sin(b) * k, Math.cos(b) * k]; };
    B.save().turn('y', lon * D).turn('x', -lat * D);
    for (let i = 0; i < 14; i++) { const a = P(size * .75, .013, i), b = P(size * .75, .013, i + 1), c = P(size, -.004, i), d = P(size, -.004, i + 1); B.tri(P(0, .016, 0), a, b).tri(a, c, d).tri(a, d, b); }
    B.load();
  };
  const arc = (r, cy, a, b, n) => [...Array(n + 1)].map((_, i) => { const q = (a + (b - a) * i / n) * D; return [Math.max(0, r * Math.cos(q)), cy + r * Math.sin(q)]; });
  Toy.define('beans', {
    r: .56, h: 1.58,
    build() {
      const B = Mesh(), O = { color: '#f08a3c', rough: .32 }, Y = { color: '#ffd23c', rough: .34 };
      // 足：下は半径 RB の球の一部。転がしても床にちょうど付く
      B.mat(O).lathe([...arc(RB, RB, -90, -32, 5), ...arc(.085, .165, -18, 75, 4).map(([x, y]) => [x + .13, y]), [.1, .262]], 26);
      B.mat(Y).lathe([[.115, .2], [.135, .29], [.12, .38], [.112, .47], [.122, .56], [.15, .68]], 18);
      B.mat(O); for (const y of [.325, .405]) B.save().move(0, y, 0).turn('x', Math.PI / 2).torus(.118, .021, undefined, 18, 6).load();
      B.save().move(0, HY, 0).scale(1, SY, 1).mat(O).sphere(R, 32).mat(Y);
      for (const [lat, lons, s] of [[52, [0, 60, 120, 180, 240, 300], .092], [12, [84, 132, 180, 228, 276], .096], [-32, [60, 108, 156, 204, 252, 300], .092], [-46, [0], .08]]) for (const l of lons) dot(B, lat, l, s);
      B.load();
      B.mat(Y).save().move(0, HY + R * SY + .02, 0).sphere(.07, 12).load();
      B.save().move(0, .615, 0).turn('x', Math.PI / 2).torus(.145, .036, undefined, 20, 6).load();
      // 面から法線を作り直して水玉を丸く見せる。ほぼ0の x は0にそろえる（正面の継ぎ目が見えないように）
      B.warp(([x, y, z]) => [Math.abs(x) < 1e-6 ? 0 : x, y, z]);
      return { body: { mesh: B.build() }, ...bendFace(Face.parts(.43, { cheek: '#f4506a' }), R) };
    },
    pose(st) {
      const { t, hit, awake, beat, hot, seed = 0 } = st, nap = 1 - awake, side = seed % 2 ? -1 : 1, s = Math.min(1, Math.abs(hit));
      const lean = side * (hit * .34 + awake * (1 - s) * (.05 + .05 * Math.sin(t * 1.8 + seed)) + nap * (.13 + .025 * Math.sin(t * 1.7 + seed)) + .16 * beat * Math.sin(beat * 6.3)) + .04 * s * Math.sin(t * 71 + seed);
      const nod = .05 * s * Math.sin(t * 58 + 1) + .07 * beat + nap * .06, sy = 1 + nap * .012 * Math.sin(t * 1.7 + seed) - .05 * Math.max(0, hit);
      // 丸い足のまん中を軸に回し、回した分だけ横へ転がす
      const m = M4.mul(M4.trs(-RB * lean, RB, RB * nod, nod, 0, lean), M4.trs(0, -RB, 0, 0, 0, 0, 1 / Math.sqrt(sy), sy));
      const o = { glow: .55 * hot + .3 * beat }, f = M4.mul(m, M4.mul(M4.trs(0, HY, 0, 0, 0, 0, 1, SY, 1), M4.mul(M4.trs(0, 0, 0, -FACE), M4.trs(0, 0, R - .003))));
      return [['body', m, o], ...Face.pose(st, f).map(([n, q]) => [n, n === 'smile' ? wide(q, hit) : q])];
    },
  });
  // 笑った口は横へ広がる。頬が球から離れないよう、曲がりも同じだけ深くする
  const wide = (q, h) => { const k = 1 + .25 * Math.max(0, h); return M4.mul(q, M4.trs(0, 0, 0, 0, 0, 0, 1, 1 / (1 + .3 * Math.max(0, h)), k * k)); };
})();
