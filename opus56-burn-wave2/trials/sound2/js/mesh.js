/* 形づくりと行列。部品はすべて自作。 */
var M4 = {
  id: () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  /** 拡大 → X→Y→Z の順に回転 → 移動。角度はラジアン */
  trs(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
    return new Float32Array([e * c * sx, f * c * sx, -d * sx, 0, (e * d * b - f * a) * sy, (f * d * b + e * a) * sy, c * b * sy, 0, (e * d * a + f * b) * sz, (f * d * a - e * b) * sz, c * a * sz, 0, x, y, z, 1]);
  },
  apply(m, p) { return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]; },
  dir(m, p) { return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2], m[1] * p[0] + m[5] * p[1] + m[9] * p[2], m[2] * p[0] + m[6] * p[1] + m[10] * p[2]]; },
  look(e, t, u = [0, 1, 0]) {
    let z = [e[0] - t[0], e[1] - t[1], e[2] - t[2]], l = Math.hypot(...z); z = z.map(v => v / l);
    let x = [u[1] * z[2] - u[2] * z[1], u[2] * z[0] - u[0] * z[2], u[0] * z[1] - u[1] * z[0]]; l = Math.hypot(...x); x = x.map(v => v / l);
    const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], d = a => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, d(x), d(y), d(z), 1]);
  },
  persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); },
  ortho(w, h, n, f) { return new Float32Array([2 / w, 0, 0, 0, 0, 2 / h, 0, 0, 0, 0, 2 / (n - f), 0, 0, 0, (f + n) / (n - f), 1]); },
  inv(m) {
    const a = m, o = new Float32Array(16), s0 = a[0] * a[5] - a[1] * a[4], s1 = a[0] * a[6] - a[2] * a[4], s2 = a[0] * a[7] - a[3] * a[4], s3 = a[1] * a[6] - a[2] * a[5], s4 = a[1] * a[7] - a[3] * a[5], s5 = a[2] * a[7] - a[3] * a[6];
    const c5 = a[10] * a[15] - a[11] * a[14], c4 = a[9] * a[15] - a[11] * a[13], c3 = a[9] * a[14] - a[10] * a[13], c2 = a[8] * a[15] - a[11] * a[12], c1 = a[8] * a[14] - a[10] * a[12], c0 = a[8] * a[13] - a[9] * a[12];
    const d = 1 / (s0 * c5 - s1 * c4 + s2 * c3 + s3 * c2 - s4 * c1 + s5 * c0);
    o[0] = (a[5] * c5 - a[6] * c4 + a[7] * c3) * d; o[1] = (-a[1] * c5 + a[2] * c4 - a[3] * c3) * d; o[2] = (a[13] * s5 - a[14] * s4 + a[15] * s3) * d; o[3] = (-a[9] * s5 + a[10] * s4 - a[11] * s3) * d;
    o[4] = (-a[4] * c5 + a[6] * c2 - a[7] * c1) * d; o[5] = (a[0] * c5 - a[2] * c2 + a[3] * c1) * d; o[6] = (-a[12] * s5 + a[14] * s2 - a[15] * s1) * d; o[7] = (a[8] * s5 - a[10] * s2 + a[11] * s1) * d;
    o[8] = (a[4] * c4 - a[5] * c2 + a[7] * c0) * d; o[9] = (-a[0] * c4 + a[1] * c2 - a[3] * c0) * d; o[10] = (a[12] * s4 - a[13] * s2 + a[15] * s0) * d; o[11] = (-a[8] * s4 + a[9] * s2 - a[11] * s0) * d;
    o[12] = (-a[4] * c3 + a[5] * c1 - a[6] * c0) * d; o[13] = (a[0] * c3 - a[1] * c1 + a[2] * c0) * d; o[14] = (-a[12] * s3 + a[13] * s1 - a[14] * s0) * d; o[15] = (a[8] * s3 - a[9] * s1 + a[10] * s0) * d;
    return o;
  },
};
/** '#rrggbb' → 計算用の明るさ（リニア） */
var hex = s => [1, 3, 5].map(i => { const v = parseInt(s.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });

/** 形の組み立て役。使い方は API.md */
function Mesh() {
  const pos = [], nrm = [], col = [], mat = [], idx = [], stack = [];
  let m = M4.id(), cur = { c: [.8, .8, .8], q: [.6, 0, 0, 0] };
  const T = Math.PI * 2;
  const put = (p, n) => {
    const q = M4.apply(m, p); pos.push(...q);
    // 法線は「逆行列の転置」で回す。のびちぢみしても正しい向きになる
    const i = put.inv ||= M4.inv(m), r = [i[0] * n[0] + i[1] * n[1] + i[2] * n[2], i[4] * n[0] + i[5] * n[1] + i[6] * n[2], i[8] * n[0] + i[9] * n[1] + i[10] * n[2]], l = Math.hypot(...r) || 1;
    nrm.push(r[0] / l, r[1] / l, r[2] / l); col.push(...cur.c); mat.push(...cur.q); return pos.length / 3 - 1;
  };
  const set = n => { m = n; put.inv = null; };
  const grid = (nu, nv, f, flip) => {
    const s = pos.length / 3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [p, n] = f(i / nu, j / nv); put(p, n); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = s + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; flip ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c); }
  };
  const B = {
    /** 色と材質。pat: 0無地 1木目 2布 3紙 4磨いた金属 5木の床 6つぶつぶ（GL 側で模様になる） */
    mat({ color = '#cccccc', rough = .6, metal = 0, pat = 0, emit = 0 }) { cur = { c: typeof color === 'string' ? hex(color) : color, q: [rough, metal, pat, emit] }; return B; },
    save() { stack.push(m); return B; }, load() { set(stack.pop()); return B; },
    move(x, y, z) { set(M4.mul(m, M4.trs(x, y, z))); return B; },
    turn(ax, a) { set(M4.mul(m, M4.trs(0, 0, 0, ax === 'x' ? a : 0, ax === 'y' ? a : 0, ax === 'z' ? a : 0))); return B; },
    scale(x, y = x, z = x) { set(M4.mul(m, M4.trs(0, 0, 0, 0, 0, 0, x, y, z))); return B; },
    sphere(r, seg = 24) { grid(seg, seg >> 1, (u, v) => { const a = u * T, b = (v - .5) * Math.PI, n = [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)]; return [n.map(k => k * r), n]; }); return B; },
    /** 角の丸い箱。中心が原点 */
    box(w, h, d, r = .05, seg = 3) {
      const H = [w / 2 - r, h / 2 - r, d / 2 - r], n = seg * 2 + 1;
      const ax = [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]];
      const e = t => { const k = Math.round(t * n); return k <= seg ? [-1, Math.tan((k / seg - 1) * Math.PI / 4)] : [1, Math.tan((k - seg - 1) / seg * Math.PI / 4)]; };
      for (const [N, U, V] of ax) grid(n, n, (u, v) => {
        const [su, tu] = e(u), [sv, tv] = e(v), q = [0, 1, 2].map(k => N[k] + U[k] * tu + V[k] * tv), l = Math.hypot(...q), nn = q.map(k => k / l);
        return [[0, 1, 2].map(k => (N[k] + U[k] * su + V[k] * sv) * H[k] + nn[k] * r), nn];
      });
      return B;
    },
    /** 回転体。pts=[[半径,高さ],…] を下から外側を通って上へ。同じ点を2回続けて書くと、そこが角になる */
    lathe(pts, seg = 40) {
      const runs = [[pts[0]]]; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; if (a[0] === b[0] && a[1] === b[1]) runs.push([b]); else runs[runs.length - 1].push(b); }
      for (const P of runs) if (P.length > 1) {
        const N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
        grid(seg, P.length - 1, (u, v) => { const k = Math.round(v * (P.length - 1)), a = u * T, s = Math.sin(a), c = Math.cos(a); return [[P[k][0] * s, P[k][1], P[k][0] * c], [N[k][0] * s, N[k][1], N[k][0] * c]]; });
      }
      return B;
    },
    /** 管。path=[[x,y,z],…]、r は太さ（数、または 0〜1 を受けて太さを返す関数） */
    tube(path, r, seg = 10) {
      const n = path.length - 1, R = typeof r === 'function' ? r : () => r; let prev = null;
      const fr = path.map((p, i) => {
        const a = path[Math.max(0, i - 1)], b = path[Math.min(n, i + 1)]; let t = [0, 1, 2].map(k => b[k] - a[k]), l = Math.hypot(...t) || 1; t = t.map(k => k / l);
        let u = prev || (Math.abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0]); const d = u[0] * t[0] + u[1] * t[1] + u[2] * t[2]; u = u.map((k, i) => k - t[i] * d); l = Math.hypot(...u) || 1; u = u.map(k => k / l); prev = u;
        return [u, [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]]];
      });
      grid(seg, n, (u, v) => { const k = Math.round(v * n), a = -u * T, [U, V] = fr[k], N = [0, 1, 2].map(i => U[i] * Math.cos(a) + V[i] * Math.sin(a)); return [N.map((q, i) => path[k][i] + q * R(k / n)), N]; }, true);
      return B;
    },
    /** 輪。XY 平面。arc を短くすると弧になる（始まりは +X、反時計回り） */
    torus(R, r, arc = T, seg = 32, seg2 = 10) { grid(seg, seg2, (u, v) => { const a = u * arc, b = v * T, n = [Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)]; return [[R * Math.cos(a) + r * n[0], R * Math.sin(a) + r * n[1], r * n[2]], n]; }); return B; },
    /** 丸い板。XZ 平面、上向き */
    disc(r, seg = 40) { grid(seg, 1, (u, v) => { const a = u * T; return [[Math.sin(a) * r * (1 - v), 0, Math.cos(a) * r * (1 - v)], [0, 1, 0]]; }); return B; },
    /** 好きな三角形。法線は面から作る。表は反時計回り */
    tri(a, b, c) { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; idx.push(put(a, n), put(b, n), put(c, n)); return B; },
    /** ここまでに置いた from 番目以降の点を動かす。法線は面から作り直す */
    warp(f, from = 0) {
      for (let i = from; i < pos.length / 3; i++) { const q = f([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], i); pos[i * 3] = q[0]; pos[i * 3 + 1] = q[1]; pos[i * 3 + 2] = q[2]; }
      const acc = new Map(), key = i => `${pos[i * 3].toFixed(4)},${pos[i * 3 + 1].toFixed(4)},${pos[i * 3 + 2].toFixed(4)}`, use = new Set();
      for (let k = 0; k < idx.length; k += 3) {
        const t = [idx[k], idx[k + 1], idx[k + 2]]; if (t[0] < from) continue; const [a, b, c] = t.map(i => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]), u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]);
        const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const i of t) { const s = key(i), o = acc.get(s) || [0, 0, 0]; acc.set(s, o.map((v, j) => v + n[j])); use.add(i); }
      }
      for (const i of use) { const n = acc.get(key(i)), l = Math.hypot(...n) || 1; for (let j = 0; j < 3; j++) nrm[i * 3 + j] = n[j] / l; }
      return B;
    },
    get count() { return pos.length / 3; },
    build() { return { pos: new Float32Array(pos), nrm: new Float32Array(nrm), col: new Float32Array(col), mat: new Float32Array(mat), idx: new Uint32Array(idx) }; },
  };
  return B;
}
