// 部屋をぐるっと回る列車の通り道（角の丸い長方形）。弧長 s でたどる。
export function makeLoop({ cx, cz, hw, hd, r }) {
  const L1 = 2 * (hw - r);
  const L2 = 2 * (hd - r);
  const Lc = (Math.PI * r) / 2;
  const segs = [
    { line: true, x0: cx - hw + r, z0: cz + hd, dx: 1, dz: 0, len: L1 },
    { line: false, cx: cx + hw - r, cz: cz + hd - r, a0: Math.PI / 2, len: Lc },
    { line: true, x0: cx + hw, z0: cz + hd - r, dx: 0, dz: -1, len: L2 },
    { line: false, cx: cx + hw - r, cz: cz - hd + r, a0: 0, len: Lc },
    { line: true, x0: cx + hw - r, z0: cz - hd, dx: -1, dz: 0, len: L1 },
    { line: false, cx: cx - hw + r, cz: cz - hd + r, a0: -Math.PI / 2, len: Lc },
    { line: true, x0: cx - hw, z0: cz - hd + r, dx: 0, dz: 1, len: L2 },
    { line: false, cx: cx - hw + r, cz: cz + hd - r, a0: -Math.PI, len: Lc },
  ];
  const P = segs.reduce((a, s) => a + s.len, 0);

  function at(s, out = {}) {
    s = ((s % P) + P) % P;
    for (const g of segs) {
      if (s <= g.len || g === segs[segs.length - 1]) {
        if (g.line) {
          out.x = g.x0 + g.dx * s;
          out.z = g.z0 + g.dz * s;
          out.tx = g.dx;
          out.tz = g.dz;
        } else {
          const a = g.a0 - s / r;
          out.x = g.cx + r * Math.cos(a);
          out.z = g.cz + r * Math.sin(a);
          out.tx = Math.sin(a);
          out.tz = -Math.cos(a);
        }
        out.heading = Math.atan2(out.tx, out.tz);
        return out;
      }
      s -= g.len;
    }
    return out;
  }

  // 床の点から一番近い弧長（粗い探索）
  function nearestS(x, z) {
    let best = 0;
    let bd = Infinity;
    const o = {};
    for (let i = 0; i < 400; i++) {
      const s = (i / 400) * P;
      at(s, o);
      const d = (o.x - x) ** 2 + (o.z - z) ** 2;
      if (d < bd) {
        bd = d;
        best = s;
      }
    }
    return best;
  }

  return { P, at, nearestS, cx, cz, hw, hd, r };
}
