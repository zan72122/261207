// 造形の下ごしらえ：陰関数で粘土のようにつないだ形を、表面ネット法で滑らかなメッシュにする（ビルド時だけ使う）。
const { sqrt, min, max, abs, hypot, floor, ceil, sin, cos, PI } = Math;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const hex = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
const rotInv = ([rx = 0, ry = 0, rz = 0] = []) => { // 逆回転（xyz度）
  const d = PI / 180, cx = cos(rx * d), sx = sin(rx * d), cy = cos(ry * d), sy = sin(ry * d), cz = cos(rz * d), sz = sin(rz * d);
  // R = Ry*Rx*Rz、その転置
  const m = [cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx, cx * sz, cx * cz, -sx, -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx];
  return (x, y, z) => [m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z];
};
export const ell = (c, r, o = {}) => { const R = o.rot && rotInv(o.rot), [a, b, d] = Array.isArray(r) ? r : [r, r, r]; return { ...o, c, br: max(a, b, d), f: (x, y, z) => { x -= c[0]; y -= c[1]; z -= c[2]; if (R) [x, y, z] = R(x, y, z); const k0 = hypot(x / a, y / b, z / d), k1 = hypot(x / a / a, y / b / b, z / d / d); return k1 < 1e-9 ? -min(a, b, d) : k0 * (k0 - 1) / k1; } }; };
export const box = (c, h, rr, o = {}) => { const R = o.rot && rotInv(o.rot); return { ...o, c, br: hypot(...h), f: (x, y, z) => { x -= c[0]; y -= c[1]; z -= c[2]; if (R) [x, y, z] = R(x, y, z); const qx = abs(x) - h[0] + rr, qy = abs(y) - h[1] + rr, qz = abs(z) - h[2] + rr; return hypot(max(qx, 0), max(qy, 0), max(qz, 0)) + min(max(qx, qy, qz), 0) - rr; } }; };
export const tor = (c, R0, r, o = {}) => { const R = o.rot && rotInv(o.rot); return { ...o, c, br: R0 + r, f: (x, y, z) => { x -= c[0]; y -= c[1]; z -= c[2]; if (R) [x, y, z] = R(x, y, z); return hypot(hypot(x, z) - R0, y) - r; } }; };
const seg = (x, y, z, a, b, ra, rb) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], h = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1e-9)); return hypot(px - bx * h, py - by * h, pz - bz * h) - (ra + (rb - ra) * h); };
export const cap = (a, b, ra, rb = ra, o = {}) => ({ ...o, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], br: hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 2 + max(ra, rb), f: (x, y, z) => seg(x, y, z, a, b, ra, rb) });
// なめらかな太さ変化の曲線（髪の房・しっぽ・枝）
export const lock = (pts, rad, o = {}) => {
  const n = (pts.length - 1) * 5, P = [], R = [];
  const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i <= n; i++) { const u = i / 5, k = min(pts.length - 2, floor(u)), t = u - k, g = j => pts[clamp(j, 0, pts.length - 1)], h = j => rad[clamp(j, 0, rad.length - 1)]; P.push([0, 1, 2].map(x => cr(g(k - 1)[x], g(k)[x], g(k + 1)[x], g(k + 2)[x], t))); R.push(max(.0015, cr(h(k - 1), h(k), h(k + 1), h(k + 2), t))); }
  const c = [0, 1, 2].map(x => P.reduce((s, p) => s + p[x], 0) / P.length), br = max(...P.map((p, i) => hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) + R[i]));
  return { ...o, c, br, f: (x, y, z) => { let d = 9; for (let i = 0; i < n; i++) { const e = seg(x, y, z, P[i], P[i + 1], R[i], R[i + 1]); if (e < d) d = e; } return d; } };
};
export const mirror = p => [p, { ...p, c: [-p.c[0], p.c[1], p.c[2]], f: (x, y, z) => p.f(-x, y, z), tex: p.tex && ((x, y, z) => p.tex(-x, y, z)) }];

// prims を順に合成。op: 'u' 合体 / 's' けずる / 'p' 色だけ塗る。k = なじみ幅、kc = 色のなじみ幅
export function field(prims) {
  const P = prims.flat(Infinity);
  const dist = (x, y, z) => {
    let d = 9;
    for (const p of P) {
      if (p.op === 'p') continue; const k = p.k || .001;
      const far = hypot(x - p.c[0], y - p.c[1], z - p.c[2]) - p.br; if (p.op === 's' ? -far < d - k : far > d + k) continue;
      let e = p.f(x, y, z);
      if (p.op === 's') { e = -e; const h = max(k - abs(d - e), 0) / k; d = max(d, e) + h * h * k * .25; }
      else { const h = max(k - abs(d - e), 0) / k; d = min(d, e) - h * h * k * .25; }
    } return d;
  };
  const color = (x, y, z) => {
    let d = 9, c = [1, 1, 1];
    for (const p of P) {
      const e = p.f(x, y, z), k = p.k || .001, kc = p.kc || .006, pc = p.tex ? p.tex(x, y, z) : p.col;
      if (p.op === 's') { if (pc) { const w = clamp(.5 + .5 * (-e + .004) / kc) * (abs(e) < .02 ? 1 : 0); if (w > .5) c = pc; } continue; }
      if (p.op === 'p') { const w = clamp(.5 - .5 * e / kc) * (p.a ?? 1); c = c.map((v, i) => v + (pc[i] - v) * w); continue; }
      const w = clamp(.5 + .5 * (d - e) / kc); if (pc) c = c.map((v, i) => v + (pc[i] - v) * w); d = min(d, e);
    } return c;
  };
  let lo = [9, 9, 9], hi = [-9, -9, -9]; for (const p of P) if (!p.op || p.op === 'u') for (let i = 0; i < 3; i++) { lo[i] = min(lo[i], p.c[i] - p.br); hi[i] = max(hi[i], p.c[i] + p.br); }
  return { dist, color, lo, hi };
}

export function mesh(prims, h, { aoScale = 1, aoPow = 1, clipY } = {}) {
  const F = field(prims), pad = h * 2.5, lo = F.lo.map(v => v - pad), hi = F.hi.map(v => v + pad); if (clipY != null) lo[1] = max(lo[1], clipY);
  const n = lo.map((l, i) => ceil((hi[i] - l) / h) + 1), [nx, ny, nz] = n, G = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k), B = 6;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const c = F.dist(lo[0] + (i + B / 2) * h, lo[1] + (j + B / 2) * h, lo[2] + (k + B / 2) * h), far = abs(c) > B * h * 1.35;
    for (let kk = k; kk < min(nz, k + B); kk++) for (let jj = j; jj < min(ny, j + B); jj++) for (let ii = i; ii < min(nx, i + B); ii++) G[id(ii, jj, kk)] = far ? c : F.dist(lo[0] + ii * h, lo[1] + jj * h, lo[2] + kk * h);
  }
  const grad = (p, e) => { const g = [F.dist(p[0] + e, p[1], p[2]) - F.dist(p[0] - e, p[1], p[2]), F.dist(p[0], p[1] + e, p[2]) - F.dist(p[0], p[1] - e, p[2]), F.dist(p[0], p[1], p[2] + e) - F.dist(p[0], p[1], p[2] - e)], l = hypot(...g) || 1; return g.map(v => v / l); };
  const V = new Int32Array(nx * ny * nz).fill(-1), pos = [], nor = [], col = [], idx = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], C = [...Array(8)].map((_, i) => [i & 1, i >> 1 & 1, i >> 2 & 1]);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const g = C.map(c => G[id(i + c[0], j + c[1], k + c[2])]); let s = 0; for (const x of g) s += x < 0; if (!s || s === 8) continue;
    let p = [0, 0, 0], m = 0; for (const [a, b] of E) if ((g[a] < 0) !== (g[b] < 0)) { const t = g[a] / (g[a] - g[b]); for (let x = 0; x < 3; x++) p[x] += C[a][x] + (C[b][x] - C[a][x]) * t; m++; }
    p = [lo[0] + (i + p[0] / m) * h, lo[1] + (j + p[1] / m) * h, lo[2] + (k + p[2] / m) * h];
    for (let it = 0; it < 2; it++) { const d = F.dist(...p); if (abs(d) > h) break; const N = grad(p, h * .3); p = p.map((v, x) => v - N[x] * d * .8); }
    const N = grad(p, h * .45); let ao = 0; for (const [d, w] of [[.03, .4], [.08, .35], [.18, .25]]) { const q = d * aoScale; ao += w * clamp(F.dist(p[0] + N[0] * q, p[1] + N[1] * q, p[2] + N[2] * q) / q); }
    V[id(i, j, k)] = pos.length / 3; pos.push(...p); nor.push(...N); col.push(...F.color(...p).map(v => clamp(v)), Math.pow(ao, aoPow));
  }
  const quad = (a, b, c, d, f) => { if (min(a, b, c, d) < 0) return; const P = i => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], D = (i, j) => hypot(...P(i).map((v, x) => v - P(j)[x])); const t = D(a, c) < D(b, d) ? [a, b, c, a, c, d] : [a, b, d, b, c, d]; if (f) for (let i = 0; i < 6; i += 3) idx.push(t[i], t[i + 2], t[i + 1]); else idx.push(...t); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = G[id(i, j, k)] < 0;
    if (a !== G[id(i + 1, j, k)] < 0) quad(V[id(i, j - 1, k - 1)], V[id(i, j, k - 1)], V[id(i, j, k)], V[id(i, j - 1, k)], !a);
    if (a !== G[id(i, j + 1, k)] < 0) quad(V[id(i - 1, j, k - 1)], V[id(i - 1, j, k)], V[id(i, j, k)], V[id(i, j, k - 1)], !a);
    if (a !== G[id(i, j, k + 1)] < 0) quad(V[id(i - 1, j - 1, k)], V[id(i, j - 1, k)], V[id(i, j, k)], V[id(i - 1, j, k)], !a);
  }
  return { pos, nor, col, idx, F };
}

// 量子化して1本のバイナリへ
export function pack(meshes) {
  const head = {}, bufs = []; let off = 0; const push = a => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), o = off; bufs.push(b); off += b.length; const p = (4 - off % 4) % 4; if (p) { bufs.push(Buffer.alloc(p)); off += p; } return o; };
  for (const [name, m] of Object.entries(meshes)) {
    const nv = m.pos.length / 3, lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; for (let i = 0; i < m.pos.length; i++) { lo[i % 3] = min(lo[i % 3], m.pos[i]); hi[i % 3] = max(hi[i % 3], m.pos[i]); }
    const P = new Uint16Array(nv * 3), N = new Int8Array(nv * 3), C = new Uint8Array(nv * 4), I = new (nv > 65535 ? Uint32Array : Uint16Array)(m.idx);
    for (let i = 0; i < nv * 3; i++) { P[i] = Math.round((m.pos[i] - lo[i % 3]) / (hi[i % 3] - lo[i % 3] || 1) * 65535); N[i] = Math.round(m.nor[i] * 127); } for (let i = 0; i < nv * 4; i++) C[i] = Math.round(m.col[i] * 255);
    head[name] = { nv, ni: m.idx.length, lo: lo.map(v => +v.toFixed(5)), hi: hi.map(v => +v.toFixed(5)), P: push(P), N: push(N), C: push(C), I: push(I), w: nv > 65535 ? 4 : 2 };
  }
  const h = Buffer.from(JSON.stringify(head)), len = Buffer.alloc(4); len.writeUInt32LE(h.length); const pad = Buffer.alloc((4 - (4 + h.length) % 4) % 4, 32); len.writeUInt32LE(h.length + pad.length); return Buffer.concat([len, h, pad, ...bufs]);
}

// 輪郭をくっきり見せたい小物（瞳・つや・水玉）は、別の滑らかな楕円体として足す。{c, r, col, dir} … dir は薄い軸の向き
export function append(m, list, seg = 14) {
  for (const e of list) {
    const base = m.pos.length / 3, n = e.dir ? (l => e.dir.map(v => v / l))(hypot(...e.dir)) : [0, 0, 1], up = abs(n[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
    let x = [up[1] * n[2] - up[2] * n[1], up[2] * n[0] - up[0] * n[2], up[0] * n[1] - up[1] * n[0]]; const l = hypot(...x); x = x.map(v => v / l); const y = [n[1] * x[2] - n[2] * x[1], n[2] * x[0] - n[0] * x[2], n[0] * x[1] - n[1] * x[0]];
    const rings = 7; for (let j = 0; j <= rings; j++) for (let i = 0; i <= seg; i++) { const a = i / seg * 2 * PI, b = j / rings * PI * .62, d = [sin(b) * cos(a), sin(b) * sin(a), cos(b)], q = [d[0] * e.r[0], d[1] * e.r[1], d[2] * e.r[2]], N = [d[0] / e.r[0], d[1] / e.r[1], d[2] / e.r[2]], w = [0, 1, 2].map(k => N[0] * x[k] + N[1] * y[k] + N[2] * n[k]), L = hypot(...w); m.pos.push(...[0, 1, 2].map(k => e.c[k] + q[0] * x[k] + q[1] * y[k] + q[2] * n[k])); m.nor.push(...w.map(v => v / L)); m.col.push(...e.col, 1); }
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) { const a = base + j * (seg + 1) + i, b = a + 1, c = a + seg + 1, d = c + 1; m.idx.push(a, c, d, a, d, b); }
  } return m;
}
