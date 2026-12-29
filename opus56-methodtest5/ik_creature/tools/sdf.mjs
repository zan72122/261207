// 断面ロフトの陰関数モデラ。各部位=背骨曲線＋断面（上/下/横の半径）を滑らかに合体し、Surface Nets で網目化する。
// 部位ごとに「どの骨に付くか」を持たせるので、形と皮膚ウェイトが同じ定義から出る。
export const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (3 * p1 - p0 - 3 * p2 + p3) * t3); };
export function spline(rows, per) {                              // Catmull-Rom で細分
  const o = [], n = rows.length;
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < per; k++) { const t = k / per, a = rows[Math.max(0, i - 1)], b = rows[i], c = rows[i + 1], d = rows[Math.min(n - 1, i + 2)]; o.push([...b.map((_, j) => cr(a[j], b[j], c[j], d[j], t)), (i + t) / (n - 1)]); }
  o.push([...rows[n - 1], 1]); return o;
}
let segU = 0, partS = null, partU = 0;
export class Model {
  constructor() { this.parts = []; this.segs = []; }
  // rows: [x,y,z, rU,rD,rL] / opt: k=なじみ幅, n=断面の角ばり, bones=[[u,bone],...], sub=true で彫り込み, mir=左右対称に複製, lat
  loft(name, rows, opt = {}) {
    for (const side of opt.mir === false ? [1] : opt.mir ? [1, -1] : [1]) {
      const R = spline(rows.map(r => [r[0], r[1], r[2] * side, Math.max(r[3], 1e-3), Math.max(r[4] ?? r[3], 1e-3), Math.max(r[5] ?? r[3], 1e-3)]), opt.per || 5);
      const part = { id: this.parts.length, name, side, k: opt.k ?? .03, n: opt.n || 2, bones: (opt.bones || []).map(([u, b]) => [u, typeof b === 'string' ? b.replace('*', side > 0 ? 'R' : 'L') : b]), sub: !!opt.sub, segs: [], tag: opt.tag || {}, flow: opt.flow ?? 1, order: opt.order || 0 };
      const lat = opt.lat ? [opt.lat[0], opt.lat[1], opt.lat[2] * side] : [0, 0, 1];
      const fr = R.map((r, i) => { const p = R[Math.max(0, i - 1)], q = R[Math.min(R.length - 1, i + 1)], t = norm([q[0] - p[0], q[1] - p[1], q[2] - p[2]]), e1 = norm(cross(lat, t)); return { t, e1, e2: cross(t, e1) }; });
      for (let i = 0; i < R.length - 1; i++) {
        const a = R[i], b = R[i + 1], T = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...T) || 1e-9, t = T.map(v => v / L), A = fr[i], B = fr[i + 1], rm = Math.max(a[3], a[4], a[5], b[3], b[4], b[5]);
        const D = Float64Array.of(a[0], a[1], a[2], b[0], b[1], b[2], ...A.t, ...B.t, ...A.e1, ...B.e1, ...A.e2, ...B.e2, a[3], b[3] - a[3], a[4], b[4] - a[4], a[5], b[5] - a[5]);
        part.segs.push({ D, a, b, t, L, rm, cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2, cz: (a[2] + b[2]) / 2, R: L / 2 + rm });
      }
      this.parts.push(part);
    }
    return this;
  }
  blob(name, c, r, opt = {}) {                                   // 楕円体＝短いロフト（rx:軸方向）
    const d = norm(opt.dir || [1, 0, 0]), n = 9, rows = []; for (let i = 0; i < n; i++) { const u = -Math.cos(Math.PI * i / (n - 1)) * .999, w = Math.sqrt(1 - u * u); rows.push([c[0] + d[0] * u * r[0], c[1] + d[1] * u * r[0], c[2] + d[2] * u * r[0], w * r[1], w * r[1], w * r[2]]); }
    return this.loft(name, rows, { per: 2, ...opt });
  }
  segD(p, s, n) {                                                // 擬似距離と軸上位置（Math.hypot は遅いので使わない）
    // 節点の断面平面で挟んだ楔（くさび）の中を補間する → 継ぎ目で折れない
    const D = s.D, px = p[0], py = p[1], pz = p[2], da = (px - D[0]) * D[6] + (py - D[1]) * D[7] + (pz - D[2]) * D[8], db = (D[3] - px) * D[9] + (D[4] - py) * D[10] + (D[5] - pz) * D[11];
    let hc, ax = 0; if (da < 0) { hc = 0; ax = -da; } else if (db < 0) { hc = 1; ax = -db; } else hc = da / (da + db + 1e-12);
    const x = px - D[0] - (D[3] - D[0]) * hc, y = py - D[1] - (D[4] - D[1]) * hc, z = pz - D[2] - (D[5] - D[2]) * hc, g = 1 - hc;
    const q1 = x * (D[12] * g + D[15] * hc) + y * (D[13] * g + D[16] * hc) + z * (D[14] * g + D[17] * hc), q2 = x * (D[18] * g + D[21] * hc) + y * (D[19] * g + D[22] * hc) + z * (D[20] * g + D[23] * hc);
    const a = q1 >= 0 ? D[24] + D[25] * hc : D[26] + D[27] * hc, b = D[28] + D[29] * hc, ia = 1 / a, ib = 1 / b; let d;
    if (n === 2) { const u = q1 * ia, v = q2 * ib, k0 = Math.sqrt(u * u + v * v), ua = u * ia, vb = v * ib, k1 = Math.sqrt(ua * ua + vb * vb); d = k1 < 1e-9 ? -Math.min(a, b) : k0 * (k0 - 1) / k1; }
    else {
      const u = Math.abs(q1 * ia), v = Math.abs(q2 * ib), F2 = Math.sqrt(u * u + v * v);
      if (F2 < 1e-6) d = -Math.min(a, b);
      else if (F2 < .55 || F2 > 1.9) { const ua = u * ia, vb = v * ib; d = F2 * (F2 - 1) / Math.sqrt(ua * ua + vb * vb); }     // 表面から遠い所は n=2 で近似
      else { const F = Math.pow(Math.pow(u, n) + Math.pow(v, n), 1 / n), g1 = Math.pow(u / F, n - 1) * ia, g2 = Math.pow(v / F, n - 1) * ib; d = (F - 1) / Math.sqrt(g1 * g1 + g2 * g2) * (F < 1 ? F : 1); }
    }
    if (ax !== 0) d = d > 0 ? Math.sqrt(d * d + ax * ax) : Math.max(d, Math.abs(ax));
    segU = hc; return d;
  }
  partD(p, part, list) { let m = 1e9; for (const s of list || part.segs) { const d = this.segD(p, s, part.n); if (d < m) { m = d; partS = s; partU = segU; } } return m; }
  eval(p, act) {
    let d = 1e9;
    for (const [part, list] of act || this.all()) { const e = this.partD(p, part, list); d = part.sub ? -smin(-d, e, part.k) : smin(d, e, part.k); }
    return this.disp ? d + this.disp(p, d) : d;
  }
  all() { return this._all ||= [...this.parts].sort((a, b) => a.order - b.order).map(q => [q, q.segs]); }
  active(cx, cy, cz, r) {                                        // このブロックに効く線分だけ残す
    const o = [], P = [cx, cy, cz]; let mn = 1e9;
    for (const [part] of this.all()) { const l = []; for (const s of part.segs) { if (Math.hypot(s.cx - cx, s.cy - cy, s.cz - cz) >= s.R + r + part.k * 1.5) continue; const d = this.segD(P, s, part.n); l.push([s, d]); if (!part.sub && d < mn) mn = d; } if (l.length) o.push([part, l]); }
    const out = []; for (const [part, l] of o) { let pm = 1e9; for (const [, d] of l) if (d < pm) pm = d; const lim = part.sub ? r * 1.3 + part.k : mn + r * 2.6 + part.k; if (pm > lim) continue; const k = l.filter(([, d]) => d < pm + r * 2.6).map(x => x[0]); out.push([part, k]); }
    return out;
  }
  mesh(h, bb, cut, sym) {                                        // sym: 左右対称。右半分だけ作って鏡映する
    const B = 6, [x0, y0, , x1, y1, z1] = bb, z0 = sym ? -h / 2 : bb[2], nx = Math.ceil((x1 - x0) / h / B), ny = Math.ceil((y1 - y0) / h / B), nz = Math.ceil((z1 - z0) / h / B), NX = nx * B + 1, NY = ny * B + 1;
    const vals = new Map(), acts = new Map(), key = (i, j, k) => i + NX * (j + NY * k), diag = h * B * .87, pts = [];
    const verts = [], nrm = [], idx = new Map(), cellAct = [];
    const f = cut ? (p, a) => Math.max(this.eval(p, a), cut(p)) : (p, a) => this.eval(p, a);
    const val = (i, j, k, act) => { const q = key(i, j, k); let v = vals.get(q); if (v === undefined) { v = f([x0 + i * h, y0 + j * h, z0 + k * h], act); vals.set(q, v); } return v; };
    const blocks = [], v = new Float64Array(8);
    for (let c = 0; c < nz; c++) for (let b = 0; b < ny; b++) for (let a = 0; a < nx; a++) {
      const C = [x0 + (a + .5) * B * h, y0 + (b + .5) * B * h, z0 + (c + .5) * B * h], act = this.active(...C, diag + .02); if (!act.length) continue;
      const d = f(C, act); if (Math.abs(d) > diag * 1.9 + .012) continue; blocks.push([a, b, c, act]);
    }
    for (const [a, b, c, act] of blocks) for (let k = c * B; k < c * B + B; k++) for (let j = b * B; j < b * B + B; j++) for (let i = a * B; i < a * B + B; i++) {
      let neg = 0; for (let q = 0; q < 8; q++) { const w = val(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2), act); v[q] = w; if (w < 0) neg++; }
      if (neg === 0 || neg === 8) continue; let sx = 0, sy = 0, sz = 0, n = 0;
      for (const [e0, e1] of EDG) { const A = v[e0], C = v[e1]; if ((A < 0) === (C < 0)) continue; const t = A / (A - C); sx += (e0 & 1) + t * ((e1 & 1) - (e0 & 1)); sy += (e0 >> 1 & 1) + t * ((e1 >> 1 & 1) - (e0 >> 1 & 1)); sz += (e0 >> 2) + t * ((e1 >> 2) - (e0 >> 2)); n++; }
      let p = [x0 + (i + sx / n) * h, y0 + (j + sy / n) * h, z0 + (k + sz / n) * h], g;
      for (let it = 0; it < 2; it++) { g = this.grad(p, act, f); const d = f(p, act), l = Math.hypot(...g) || 1, st = Math.max(-.45 * h, Math.min(.45 * h, d / Math.max(l, .4))); p = p.map((x, q) => x - g[q] / l * st); }
      g = norm(this.grad(p, act, f)); idx.set(key(i, j, k), verts.length / 3); verts.push(...p); nrm.push(...g); cellAct.push(act);
    }
    const tris = [], quad = (a, b, c, d, flip) => { if (a === undefined || b === undefined || c === undefined || d === undefined) return; flip ? tris.push(a, c, b, a, d, c) : tris.push(a, b, c, a, c, d); };
    for (const [a, b, c, act] of blocks) for (let k = c * B; k < c * B + B; k++) for (let j = b * B; j < b * B + B; j++) for (let i = a * B; i < a * B + B; i++) {
      const v0 = val(i, j, k, act) < 0, I = (x, y, z) => idx.get(key(x, y, z));
      if (v0 !== val(i + 1, j, k, act) < 0) quad(I(i, j - 1, k - 1), I(i, j, k - 1), I(i, j, k), I(i, j - 1, k), !v0);
      if (v0 !== val(i, j + 1, k, act) < 0) quad(I(i - 1, j, k - 1), I(i - 1, j, k), I(i, j, k), I(i, j, k - 1), !v0);
      if (v0 !== val(i, j, k + 1, act) < 0) quad(I(i - 1, j - 1, k), I(i, j - 1, k), I(i, j, k), I(i - 1, j, k), !v0);
    }
    if (sym) {
      const n = verts.length / 3, map = new Int32Array(n); for (let v = 0; v < n; v++) { if (Math.abs(verts[v * 3 + 2]) < h * .12) { verts[v * 3 + 2] = 0; nrm[v * 3 + 2] = 0; map[v] = v; } else { map[v] = verts.length / 3; verts.push(verts[v * 3], verts[v * 3 + 1], -verts[v * 3 + 2]); nrm.push(nrm[v * 3], nrm[v * 3 + 1], -nrm[v * 3 + 2]); cellAct.push(null); } }
      const T = tris.length; for (let i = 0; i < T; i += 3) tris.push(map[tris[i]], map[tris[i + 2]], map[tris[i + 1]]);
      return { pos: new Float32Array(verts), nrm: new Float32Array(nrm), idx: new Uint32Array(tris), acts: cellAct, mirror: map, half: n };
    }
    return { pos: new Float32Array(verts), nrm: new Float32Array(nrm), idx: new Uint32Array(tris), acts: cellAct };
  }
  grad(p, act, f = (q, a) => this.eval(q, a)) { const e = 6e-4; return [0, 1, 2].map(i => { const a = [...p], b = [...p]; a[i] += e; b[i] -= e; return (f(a, act) - f(b, act)) / (2 * e); }); }
  // 表面点の属性：近い部位を距離で重み付けし、骨ウェイト・流れ方向・タグを混ぜる
  attr(p, act, sig = .022) {
    const E = []; let mn = 1e9; for (const [part, list] of act || this.all()) { if (part.sub) continue; const d = this.partD(p, part, list); E.push([part, d, partS, partU]); if (d < mn) mn = d; }
    const bones = {}, tag = {}, flow = [0, 0, 0]; let W = 0;
    for (const [part, d, s, u] of E) {
      const w = Math.exp(-(d - mn) / sig); if (w < 1e-3) continue; W += w; const U = s.a[6] + (s.b[6] - s.a[6]) * u;
      const B = part.bones; if (B.length) { let i = 0; while (i < B.length - 1 && B[i + 1][0] <= U) i++; const put = (b, x) => { if (typeof b === 'string') bones[b] = (bones[b] || 0) + x; else for (const [n, y] of b) bones[n.replace('*', part.side > 0 ? 'R' : 'L')] = (bones[n.replace('*', part.side > 0 ? 'R' : 'L')] || 0) + x * y; }; if (i === B.length - 1 || U < B[0][0]) put(B[Math.min(i, B.length - 1)][1], w); else { let t = (U - B[i][0]) / (B[i + 1][0] - B[i][0]); t = t * t * (3 - 2 * t); put(B[i][1], w * (1 - t)); put(B[i + 1][1], w * t); } }
      for (let q = 0; q < 3; q++) flow[q] += w * s.t[q] * part.flow; for (const k in part.tag) { const v = part.tag[k]; tag[k] = (tag[k] || 0) + w * (typeof v === 'function' ? v(U, p, part) : v); }
    }
    for (const k in tag) tag[k] /= W; return { bones, flow, tag };
  }
}
const EDG = []; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) EDG.push([a, a | b]);
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export function smin(a, b, k) { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * h * k / 6; }
// 頂点属性の均し（骨ウェイトのなじませ）
export function smoothAttr(idx, n, A, dim, it, amt = .5, mask) {
  const nb = Array.from({ length: n }, () => new Set()); for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]]; nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); }
  const L = nb.map(s => [...s]); let S = A;
  for (let q = 0; q < it; q++) { const o = new Float32Array(S.length); for (let v = 0; v < n; v++) { const w = amt * (mask ? mask[v] : 1), l = L[v]; for (let d = 0; d < dim; d++) { let s = 0; for (const u of l) s += S[u * dim + d]; o[v * dim + d] = S[v * dim + d] * (1 - w) + (l.length ? s / l.length : S[v * dim + d]) * w; } } S = o; }
  return S;
}
