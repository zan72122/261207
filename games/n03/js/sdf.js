'use strict';
/* 形の計算。ページ本体と、裏で計算するスレッド（bake-worker.js）の両方から読まれる */
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sstep = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const hex = (h) => new THREE.Color(h);

// ───────────────────────── 6. なめらかな曲面を作る（距離関数 → 網目） ─────────────────────────
function prepPrim(p) {
  const o = { k: p.k ?? .06, col: p.c !== undefined ? hex(p.c) : hex(0xffffff), z: p.front };
  if (p.e) {
    const [cx, cy, cz, rx, ry = rx, rz = rx] = p.e; let M = null;
    if (p.rot) M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...p.rot)).invert().elements;
    const ix = 1 / rx, iy = 1 / ry, iz = 1 / rz;
    o.f = (x, y, z) => { x -= cx; y -= cy; z -= cz; if (M) { const a = M[0] * x + M[4] * y + M[8] * z, b = M[1] * x + M[5] * y + M[9] * z, c = M[2] * x + M[6] * y + M[10] * z; x = a; y = b; z = c; }
      const a = x * ix, b = y * iy, c = z * iz, k0 = Math.sqrt(a * a + b * b + c * c), d = a * ix, e = b * iy, f = c * iz, k1 = Math.sqrt(d * d + e * e + f * f); return k1 < 1e-6 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1; };
    const R = M ? Math.max(rx, ry, rz) : 0; o.b = [cx - (R || rx), cy - (R || ry), cz - (R || rz), cx + (R || rx), cy + (R || ry), cz + (R || rz)];
  } else {
    const [ax, ay, az, ra, bx, by, bz, rb] = p.s, dx = bx - ax, dy = by - ay, dz = bz - az, L = dx * dx + dy * dy + dz * dz || 1e-6;
    o.f = (x, y, z) => { x -= ax; y -= ay; z -= az; const h = clamp((x * dx + y * dy + z * dz) / L), a = x - dx * h, b = y - dy * h, c = z - dz * h; return Math.sqrt(a * a + b * b + c * c) - (ra + (rb - ra) * h); };
    o.b = [Math.min(ax - ra, bx - rb), Math.min(ay - ra, by - rb), Math.min(az - ra, bz - rb), Math.max(ax + ra, bx + rb), Math.max(ay + ra, by + rb), Math.max(az + ra, bz + rb)];
  }
  return o;
}
const mir = (p) => { const q = { ...p }; if (p.e) { q.e = [...p.e]; q.e[0] *= -1; if (p.rot) q.rot = [p.rot[0], -p.rot[1], -p.rot[2]]; } else { q.s = [...p.s]; q.s[0] *= -1; q.s[4] *= -1; } return q; };
const both = (p) => [p, mir(p)];
function sdfField(prims) {
  const P = prims.map(prepPrim);
  const F = (x, y, z) => { let d = P[0].f(x, y, z); for (let i = 1; i < P.length; i++) { const q = P[i].f(x, y, z), k = P[i].k, h = Math.max(k - Math.abs(d - q), 0) / k; d = Math.min(d, q) - h * h * k * .25; } return d; };
  F.P = P; return F;
}
function bakeArrays(prims, paints = [], cell = .036, o = {}) { // 位置・向き・色・網目の配列だけを返す
  const P = prims.map(prepPrim), pn = paints.map((p) => ({ ...prepPrim(p), s: p.soft ?? .03, a: p.a ?? 1 }));
  const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const p of P) for (let i = 0; i < 3; i++) { b[i] = Math.min(b[i], p.b[i]); b[i + 3] = Math.max(b[i + 3], p.b[i + 3]); }
  if (o.floor !== undefined) b[1] = Math.max(b[1], o.floor);
  const pad = cell * 2.2, x0 = b[0] - pad, y0 = b[1] - pad, z0 = b[2] - pad;
  const nx = Math.ceil((b[3] + pad - x0) / cell) + 1, ny = Math.ceil((b[4] + pad - y0) / cell) + 1, nz = Math.ceil((b[5] + pad - z0) / cell) + 1;
  const val = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1);
  // 4マスずつの かたまりごとに、そこに関係する部品だけを えらんで調べる（形は ぜんぶ調べたときと同じ）
  const S0 = nx * ny, B4 = 4, NP = P.length, bx = Math.ceil(nx / B4), by = Math.ceil(ny / B4), bz = Math.ceil(nz / B4), LN = new Array(bx * by * bz), LA = new Array(bx * by * bz), qc = new Float64Array(NP), kM = P.reduce((m, p) => Math.max(m, p.k), .1);
  const near = cell * 5.2, wide = near + .27, far = cell * 11 + .02, SL = 1.5; let act = P;
  const F1 = (x, y, z) => { let d = act[0].f(x, y, z); for (let i = 1; i < act.length; i++) { const q = act[i].f(x, y, z), k = act[i].k, h = Math.max(k - Math.abs(d - q), 0) / k; d = Math.min(d, q) - h * h * k * .25; } return d; };
  const FF = o.floor !== undefined ? (x, y, z) => { const d = F1(x, y, z), q = o.floor - y, k = .1, h = Math.max(k - Math.abs(d - q), 0) / k; return Math.max(d, q) + h * h * k * .25; } : F1;
  for (let K = 0, B = 0; K < nz; K += B4) for (let J = 0; J < ny; J += B4) for (let I = 0; I < nx; I += B4, B++) {
    const cx = x0 + (I + 1.5) * cell, cy = y0 + (J + 1.5) * cell, cz = z0 + (K + 1.5) * cell; act = P; const d = FF(cx, cy, cz), skip = Math.abs(d) > far, k1 = Math.min(nz, K + B4), j1 = Math.min(ny, J + B4), i1 = Math.min(nx, I + B4);
    if (!skip) { let m = 1e9; for (let p = 0; p < NP; p++) { qc[p] = P[p].f(cx, cy, cz); if (qc[p] < m) m = qc[p]; } LN[B] = P.filter((_, p) => qc[p] - m <= 2 * SL * near + kM); LA[B] = P.filter((_, p) => qc[p] - m <= 2 * SL * wide + kM); act = LN[B]; }
    for (let k = K; k < k1; k++) for (let j = J; j < j1; j++) { let q = I + j * nx + k * S0; for (let i = I; i < i1; i++) val[q++] = skip ? d : FF(x0 + i * cell, y0 + j * cell, z0 + k * cell); }
  }
  const pos = [], nor = [], col = [], idx = [], S = nx * ny;
  const off = [0, 1, nx, nx + 1, S, S + 1, S + nx, S + nx + 1], ed = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const tint = o.ao ?? .55, C = new THREE.Color(), e = cell * .5;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = i + j * nx + k * S; let m = 0; for (let c = 0; c < 8; c++) if (val[a + off[c]] < 0) m |= 1 << c; if (m === 0 || m === 255) continue; const B = (i >> 2) + (j >> 2) * bx + (k >> 2) * bx * by; act = LN[B] || P;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [u, v] of ed) { const A = val[a + off[u]], B = val[a + off[v]]; if ((A < 0) === (B < 0)) continue; const t = A / (A - B), ux = u & 1, uy = (u >> 1) & 1, uz = u >> 2, vx = v & 1, vy = (v >> 1) & 1, vz = v >> 2; sx += ux + (vx - ux) * t; sy += uy + (vy - uy) * t; sz += uz + (vz - uz) * t; n++; }
    let x = x0 + (i + sx / n) * cell, y = y0 + (j + sy / n) * cell, z = z0 + (k + sz / n) * cell, gx, gy, gz;
    for (let r = 0; r < 2; r++) { const d = FF(x, y, z); gx = FF(x + e, y, z) - FF(x - e, y, z); gy = FF(x, y + e, z) - FF(x, y - e, z); gz = FF(x, y, z + e) - FF(x, y, z - e); const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; if (r === 0) { x -= gx * d * .9; y -= gy * d * .9; z -= gz * d * .9; } }
    // 色：いちばん近い部品の色を、境目だけ溶かして混ぜる
    let dm = 1e9; const ds = act.map((p) => { const d = p.f(x, y, z); if (d < dm) dm = d; return d; }); let R = 0, G = 0, Bl = 0, ws = 0; const sg = o.blend ?? .016;
    for (let p = 0; p < act.length; p++) { const w = Math.exp(-(ds[p] - dm) / sg); if (w < .004) continue; R += act[p].col.r * w; G += act[p].col.g * w; Bl += act[p].col.b * w; ws += w; } C.setRGB(R / ws, G / ws, Bl / ws);
    for (const p of pn) { if (p.z !== undefined && z < p.z) continue; const w = (1 - sstep(-p.s, p.s, p.f(x, y, z))) * p.a; if (w > 0) C.lerp(p.col, w); }
    let ao = 0; act = LA[B] || P; for (const [h, w] of [[.05, .5], [.12, .32], [.26, .18]]) ao += w * clamp((h - FF(x + gx * h, y + gy * h, z + gz * h)) / h);
    const s = 1 - ao * tint; C.r *= Math.pow(s, .8); C.g *= s; C.b *= Math.pow(s, .92);
    id[a] = pos.length / 3; pos.push(x, y, z); nor.push(gx, gy, gz); col.push(C.r, C.g, C.b);
  }
  const quad = (a, b2, c, d, flip) => { const A = id[a], B = id[b2], CC = id[c], D = id[d]; if (A < 0 || B < 0 || CC < 0 || D < 0) return; if (flip) idx.push(A, CC, B, A, D, CC); else idx.push(A, B, CC, A, CC, D); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = i + j * nx + k * S, v = val[a] < 0;
    if (v !== val[a + 1] < 0) quad(a - nx - S, a - S, a, a - nx, !v);
    if (v !== val[a + nx] < 0) quad(a - S - 1, a - 1, a, a - S, !v);
    if (v !== val[a + S] < 0) quad(a - 1 - nx, a - nx, a, a - 1, !v);
  }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), col: new Float32Array(col), idx: pos.length / 3 > 65535 ? new Uint32Array(idx) : new Uint16Array(idx) };
}
