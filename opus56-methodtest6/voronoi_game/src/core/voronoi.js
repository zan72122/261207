// ボロノイ破砕。岩（星形の閉じた網目）を、種点の「いちばん近い点の縄張り」で切り分ける。
//   1. 種点をまく（たたいた所に細かく、遠くに粗く）
//   2. 縄張りごとに、箱を垂直二等分面で順に切って凸多面体にする
//   3. 岩の表面の三角形を縄張りへ振り分け、またがる三角形だけを切る（表面は割れる前と完全に一致する）
//   4. 切り口の面を張る（表面の切り口の点＋多面体の内側の角を、角度順につなぐ）
//   5. 体積・重心・慣性・当たり用の角を求める
// 出力は1つの頂点列にまとめ、破片番号を頂点に持たせる（描画命令が1回で済む）
import { rng } from './rng.js';

const EPS = 1e-6;
export const OUTER = 0, INNER = 1, CAVITY = 2;

export function makeSeeds(shape, { n, seed = 1, impact = null, focus = 0.55, cavity = 0 }) {
  const r = rng(seed * 7 + 13), S = new Float64Array(n * 3), { sc, R } = shape;
  const weight = new Float64Array(n);
  const lo = cavity > 0 ? Math.min(0.9, cavity + 0.1) : 0;
  const cand = [0, 0, 0];
  const uniform = () => {
    const d = r.dir(), q = R(d[0], d[1], d[2]), u = Math.cbrt(lo * lo * lo + (0.94 ** 3 - lo * lo * lo) * r());
    cand[0] = d[0] * q * u * sc[0]; cand[1] = d[1] * q * u * sc[1]; cand[2] = d[2] * q * u * sc[2];
  };
  const near = () => {
    const s = 0.38 * shape.radius;
    for (let k = 0; k < 6; k++) {
      cand[0] = impact[0] * 0.88 + r.gauss() * s; cand[1] = impact[1] * 0.88 + r.gauss() * s; cand[2] = impact[2] * 0.88 + r.gauss() * s;
      if (within(shape, cand[0], cand[1], cand[2], lo, 0.95)) return;
    }
    uniform();
  };
  for (let i = 0; i < n; i++) {
    let bx = 0, by = 0, bz = 0, bs = -1;
    const isNear = impact && r() < focus;
    for (let k = 0; k < 7; k++) {
      if (isNear) near(); else uniform();
      let m = 1e9;
      for (let j = 0; j < i; j++) {
        const dx = cand[0] - S[j * 3], dy = cand[1] - S[j * 3 + 1], dz = cand[2] - S[j * 3 + 2];
        m = Math.min(m, dx * dx + dy * dy + dz * dz);
      }
      if (m > bs) { bs = m; bx = cand[0]; by = cand[1]; bz = cand[2]; }
    }
    S[i * 3] = bx; S[i * 3 + 1] = by; S[i * 3 + 2] = bz; weight[i] = bs;
  }
  return S;
}

export function depth(shape, x, y, z) {
  x /= shape.sc[0]; y /= shape.sc[1]; z /= shape.sc[2];
  const l = Math.sqrt(x * x + y * y + z * z);
  return l < 1e-6 ? 0 : l / shape.R(x / l, y / l, z / l);
}

// lo < 深さ < hi か。R は重い（ノイズ4回）ので、R の最小・最大だけで決まる点は計算しない（9割以上がこれで済む）
const _lim = new WeakMap();
function limits(shape) {
  let b = _lim.get(shape);
  if (b) return b;
  const { pos, sc } = shape; let lo = 1e18, hi = 0;
  for (let k = 0; k < pos.length; k += 3) { const x = pos[k] / sc[0], y = pos[k + 1] / sc[1], z = pos[k + 2] / sc[2], q = x * x + y * y + z * z; if (q < lo) lo = q; if (q > hi) hi = q; }
  const m = Math.min(0.5, 8 / Math.sqrt(pos.length / 3)); // 頂点と頂点の間の分の余裕。網目が粗いほど広くとる
  b = [Math.sqrt(lo) * (1 - m), Math.sqrt(hi) * (1 + m)]; _lim.set(shape, b);
  return b;
}
function within(shape, x, y, z, lo, hi) {
  const b = limits(shape), a = shape.sc, p = x / a[0], q = y / a[1], r = z / a[2], l = Math.sqrt(p * p + q * q + r * r);
  if (l >= hi * b[1] || l <= lo * b[0]) return false;
  if (l < hi * b[0] && l > lo * b[1] && l > 1e-6) return true;
  const d = depth(shape, x, y, z); return d < hi && d > lo;
}

// 凸多面体＝面の列。面 = { nb, n:[3], p:[x,y,z,...] }
function boxFaces(b) {
  const f = (nb, nx, ny, nz, p) => ({ nb, nx, ny, nz, p });
  return [
    f(-1, 1, 0, 0, [b, -b, -b, b, b, -b, b, b, b, b, -b, b]), f(-2, -1, 0, 0, [-b, -b, -b, -b, -b, b, -b, b, b, -b, b, -b]),
    f(-3, 0, 1, 0, [-b, b, -b, -b, b, b, b, b, b, b, b, -b]), f(-4, 0, -1, 0, [-b, -b, -b, b, -b, -b, b, -b, b, -b, -b, b]),
    f(-5, 0, 0, 1, [-b, -b, b, b, -b, b, b, b, b, -b, b, b]), f(-6, 0, 0, -1, [-b, -b, -b, -b, b, -b, b, b, -b, b, -b, -b]),
  ];
}

// 面内の点を重心のまわりの角度順に並べ、重複を除く。passes=2 なら面積の重心で並べ直す（凸でない切り口用）
let _key = new Float64Array(256), _ord = new Int32Array(256);
function orderLoop(pts, nx, ny, nz, eps, passes) {
  const m = pts.length / 3;
  if (m < 3) return null;
  if (m > _key.length) { _key = new Float64Array(m * 2); _ord = new Int32Array(m * 2); }
  let ux, uy, uz;
  if (Math.abs(nx) < 0.7) { ux = 0; uy = -nz; uz = ny; } else { ux = nz; uy = 0; uz = -nx; }
  const l = 1 / Math.sqrt(ux * ux + uy * uy + uz * uz); ux *= l; uy *= l; uz *= l;
  const vx = ny * uz - nz * uy, vy = nz * ux - nx * uz, vz = nx * uy - ny * ux;
  let cx = 0, cy = 0, cz = 0;
  for (let i = 0; i < pts.length; i += 3) { cx += pts[i]; cy += pts[i + 1]; cz += pts[i + 2]; }
  cx /= m; cy /= m; cz /= m;
  let out = null;
  for (let pass = 0; pass < passes; pass++) {
    for (let i = 0; i < m; i++) {
      const dx = pts[i * 3] - cx, dy = pts[i * 3 + 1] - cy, dz = pts[i * 3 + 2] - cz;
      const x = dx * ux + dy * uy + dz * uz, y = dx * vx + dy * vy + dz * vz;
      // atan2 の代わりの「ひし形の角度」。順番だけが要るので、これで足りる
      const g = Math.abs(x) + Math.abs(y), q = g > 0 ? x / g : 0, k = y >= 0 ? 1 - q : 3 + q;
      let j = i - 1;
      while (j >= 0 && _key[j] > k) { _key[j + 1] = _key[j]; _ord[j + 1] = _ord[j]; j--; }
      _key[j + 1] = k; _ord[j + 1] = i;
    }
    out = [];
    let lx = 1e9, ly = 0, lz = 0;
    for (let k = 0; k < m; k++) {
      const i = _ord[k] * 3, x = pts[i], y = pts[i + 1], z = pts[i + 2];
      if (Math.abs(lx - x) + Math.abs(ly - y) + Math.abs(lz - z) < eps) continue;
      out.push(x, y, z); lx = x; ly = y; lz = z;
    }
    const k = out.length;
    if (k >= 6 && Math.abs(lx - out[0]) + Math.abs(ly - out[1]) + Math.abs(lz - out[2]) < eps) out.length = k - 3;
    if (out.length < 9) return null;
    if (passes === 1) return out;
    let A = 0, gx = 0, gy = 0, gz = 0;
    for (let i = 0, q = out.length; i < q; i += 3) {
      const j = i + 3 === q ? 0 : i + 3;
      const ax = out[i] - cx, ay = out[i + 1] - cy, az = out[i + 2] - cz, bx = out[j] - cx, by = out[j + 1] - cy, bz = out[j + 2] - cz;
      const w = (ay * bz - az * by) * nx + (az * bx - ax * bz) * ny + (ax * by - ay * bx) * nz;
      A += w; gx += w * (ax + bx); gy += w * (ay + by); gz += w * (az + bz);
    }
    if (A < 1e-10) return null;
    cx += gx / A / 3; cy += gy / A / 3; cz += gz / A / 3;
    out.cx = cx; out.cy = cy; out.cz = cz; out.area = A / 2;
  }
  return out;
}

const _cap = [];
function clip(faces, nx, ny, nz, d, nb) {
  const lim = d + EPS, F = faces.length;
  let first = -1;
  for (let k = 0; k < F && first < 0; k++) { const p = faces[k].p; for (let i = 0; i < p.length; i += 3) if (p[i] * nx + p[i + 1] * ny + p[i + 2] * nz > lim) { first = k; break; } }
  if (first < 0) return faces;
  _cap.length = 0;
  const out = [];
  for (let k = 0; k < F; k++) {
    const f = faces[k], p = f.p, m = p.length;
    if (k < first) { out.push(f); continue; }
    let any = false, all = true;
    for (let i = 0; i < m; i += 3) if (p[i] * nx + p[i + 1] * ny + p[i + 2] * nz > lim) any = true; else all = false;
    if (!any) { out.push(f); continue; }
    if (all) continue;
    const q = [];
    let px = p[m - 3], py = p[m - 2], pz = p[m - 1], ps = px * nx + py * ny + pz * nz - d;
    for (let i = 0; i < m; i += 3) {
      const x = p[i], y = p[i + 1], z = p[i + 2], s = x * nx + y * ny + z * nz - d;
      if ((ps > 0) !== (s > 0)) {
        const t = ps / (ps - s), ix = px + (x - px) * t, iy = py + (y - py) * t, iz = pz + (z - pz) * t;
        q.push(ix, iy, iz); _cap.push(ix, iy, iz);
      }
      if (s <= 0) q.push(x, y, z);
      px = x; py = y; pz = z; ps = s;
    }
    if (q.length >= 9) out.push({ nb: f.nb, nx: f.nx, ny: f.ny, nz: f.nz, p: q });
  }
  const loop = orderLoop(_cap, nx, ny, nz, 1e-5, 1);
  if (loop) out.push({ nb, nx, ny, nz, p: loop });
  return out;
}

export function voronoiCells(shape, S, cavity = 0) {
  const n = S.length / 3, cells = [], b = shape.bound * 1.05;
  const order = new Int32Array(n), dist = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const sx = S[i * 3], sy = S[i * 3 + 1], sz = S[i * 3 + 2];
    for (let j = 0; j < n; j++) { const dx = S[j * 3] - sx, dy = S[j * 3 + 1] - sy, dz = S[j * 3 + 2] - sz; dist[j] = dx * dx + dy * dy + dz * dz; order[j] = j; }
    let faces = boxFaces(b), rad = b * 1.8;
    if (cavity > 0) {
      const qx = sx / shape.sc[0], qy = sy / shape.sc[1], qz = sz / shape.sc[2], l = Math.hypot(qx, qy, qz);
      const h = cavity * shape.R(qx / l, qy / l, qz / l);
      // 楕円に伸ばした座標での平面 q·d >= h を元の座標へ戻す
      let nx = -qx / l / shape.sc[0], ny = -qy / l / shape.sc[1], nz = -qz / l / shape.sc[2];
      const m = Math.hypot(nx, ny, nz); nx /= m; ny /= m; nz /= m;
      faces = clip(faces, nx, ny, nz, -h / m, -10);
    }
    order[i] = 0; order[0] = i; // 自分を先頭に。残りは、近い順に要る分だけ取り出す（全部は並べない）
    for (let k = 1; k < n; k++) {
      let e = k, j = order[k], dj = dist[j];
      for (let t = k + 1; t < n; t++) { const o = order[t], v = dist[o]; if (v < dj || (v === dj && o < j)) { e = t; j = o; dj = v; } }
      order[e] = order[k]; order[k] = j;
      const dd = Math.sqrt(dj);
      if (dd > 2 * rad) break; // これより遠い種点は、もうこの縄張りに触れない
      const nx = (S[j * 3] - sx) / dd, ny = (S[j * 3 + 1] - sy) / dd, nz = (S[j * 3 + 2] - sz) / dd;
      const d = nx * (S[j * 3] + sx) / 2 + ny * (S[j * 3 + 1] + sy) / 2 + nz * (S[j * 3 + 2] + sz) / 2;
      const nf = clip(faces, nx, ny, nz, d, j);
      if (nf !== faces) {
        faces = nf; rad = 0;
        for (const f of faces) for (let q = 0; q < f.p.length; q += 3) { const x = f.p[q] - sx, y = f.p[q + 1] - sy, z = f.p[q + 2] - sz; rad = Math.max(rad, x * x + y * y + z * z); }
        rad = Math.sqrt(rad);
      }
    }
    cells.push(faces);
  }
  return cells;
}

// 作業用の配列。使い回す（毎回つくると、確保と拡張だけで生成の1割を使う）
let _P = new Float32Array(3 << 15), _N = new Int8Array(1 << 17), _E = new Float32Array(1 << 15), _D = new Uint8Array(1 << 17), _I = new Uint32Array(1 << 16), _slot = new Int32Array(4096);
const grow = (a, k) => { const b = new a.constructor(Math.max(a.length * 2, k)); b.set(a); return b; };
function roomV(k) { while (_E.length < k) { _P = grow(_P, k * 3); _N = grow(_N, k * 4); _D = grow(_D, k * 4); _E = grow(_E, k); } }
function roomI(k) { if (_I.length < k) _I = grow(_I, k); }

const _ax = new Float64Array(7), _pa = new Float64Array(192), _pb = new Float64Array(192), _pl = new Float64Array(4 * 256);

export function fracture(shape, opts) {
  const { n, cavity = 0 } = opts;
  const S = opts.seeds || makeSeeds(shape, opts);
  const cells = voronoiCells(shape, S, cavity);
  const { pos, nrm, idx } = shape, nv = pos.length / 3;

  roomV(nv * 4); roomI(idx.length * 2);
  let P = _P, N = _N, E = _E, D = _D, I = _I, vc = nv, ic = 0; // vc=頂点の数, ic=番号の数

  // 縄張りの面を1列に並べる：from[c]..from[c+1] が縄張り c の面（隣の番号と平面）
  const from = new Int32Array(n + 1); let nf = 0;
  for (let c = 0; c < n; c++) { from[c] = nf; const fs = cells[c]; for (let k = 0; k < fs.length; k++) if (fs[k].nb >= 0) nf++; }
  from[n] = nf;
  const nbr = new Int32Array(nf), pl = new Float64Array(nf * 4), chain = new Array(nf).fill(null);
  if (_slot.length < n * n) _slot = new Int32Array(n * n); else _slot.fill(-1, 0, n * n);
  const slot = _slot; // (縄張り, 隣) → 面の番号
  if (slot[0] === 0) slot.fill(-1);
  for (let c = 0, h = 0; c < n; c++) for (const f of cells[c]) if (f.nb >= 0) {
    const j = f.nb, w = h * 4; nbr[h] = j; slot[c * n + j] = h;
    pl[w] = f.nx; pl[w + 1] = f.ny; pl[w + 2] = f.nz; pl[w + 3] = f.nx * (S[c * 3] + S[j * 3]) / 2 + f.ny * (S[c * 3 + 1] + S[j * 3 + 1]) / 2 + f.nz * (S[c * 3 + 2] + S[j * 3 + 2]) / 2; h++;
  }

  // --- 表面の頂点を縄張りへ。直前の頂点の縄張りから始め、境目の外にいたら隣へ移る（全部の種点を調べなくてよい）
  const own = new Uint8Array(nv);
  P.set(pos);
  for (let v = 0, k = 0, w = 0, cur = 0; v < nv; v++, k += 3, w += 4) {
    const x = pos[k], y = pos[k + 1], z = pos[k + 2];
    let m = 9;
    for (let g = 0; g <= 64; g++) {
      let hit = 0; m = 9;
      for (let h = from[cur], e = from[cur + 1]; h < e; h++) { const a = h * 4, s = pl[a + 3] - (x * pl[a] + y * pl[a + 1] + z * pl[a + 2]); if (s < m) { m = s; hit = h; } }
      if (m >= 0 || g === 64) break;
      cur = nbr[hit];
    }
    own[v] = cur; E[v] = m > 0 ? m : 0;
    N[w] = nrm[k] * 127; N[w + 1] = nrm[k + 1] * 127; N[w + 2] = nrm[k + 2] * 127; N[w + 3] = 0;
    D[w] = cur; D[w + 1] = OUTER; D[w + 2] = D[w + 3] = 0;
  }

  // --- 三角形。1つの縄張りに収まるものはそのまま、またがるものだけ切る
  const mass = new Float64Array(n * 10); // vol, mx,my,mz, xx,yy,zz,xy,yz,zx
  const cd = new Float64Array(n), cand = new Int32Array(n), pool = new Int32Array(n), seen = new Int32Array(n);
  let stamp = 0;
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t], b = idx[t + 1], c = idx[t + 2];
    const A = a * 3, B = b * 3, C = c * 3, oa = own[a], ob = own[b], oc = own[c];
    if (oa === ob && ob === oc) {
      if (ic + 3 > I.length) { roomI(ic + 3); I = _I; }
      I[ic] = a; I[ic + 1] = b; I[ic + 2] = c; ic += 3;
      tri(mass, oa, pos[A], pos[A + 1], pos[A + 2], pos[B], pos[B + 1], pos[B + 2], pos[C], pos[C + 1], pos[C + 2]);
      continue;
    }
    const gx = (pos[A] + pos[B] + pos[C]) / 3, gy = (pos[A + 1] + pos[B + 1] + pos[C + 1]) / 3, gz = (pos[A + 2] + pos[B + 2] + pos[C + 2]) / 3;
    const rho = Math.sqrt(Math.max((pos[A] - gx) ** 2 + (pos[A + 1] - gy) ** 2 + (pos[A + 2] - gz) ** 2, (pos[B] - gx) ** 2 + (pos[B + 1] - gy) ** 2 + (pos[B + 2] - gz) ** 2, (pos[C] - gx) ** 2 + (pos[C + 1] - gy) ** 2 + (pos[C + 2] - gz) ** 2));
    // 候補は、3頂点の縄張りとその隣だけ
    let dm = 1e9, pc = 0, cc = 0; stamp++;
    for (let g = 0; g < 3; g++) {
      const v = g === 0 ? oa : g === 1 ? ob : oc;
      if ((g === 1 && v === oa) || (g === 2 && (v === oa || v === ob))) continue;
      if (seen[v] !== stamp) { seen[v] = stamp; pool[pc++] = v; }
      for (let h = from[v], e = from[v + 1]; h < e; h++) { const o = nbr[h]; if (seen[o] !== stamp) { seen[o] = stamp; pool[pc++] = o; } }
    }
    for (let k = 0; k < pc; k++) { const j = pool[k], dx = gx - S[j * 3], dy = gy - S[j * 3 + 1], dz = gz - S[j * 3 + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz); cd[k] = d; if (d < dm) dm = d; }
    for (let k = 0, m = dm + 2 * rho; k < pc; k++) if (cd[k] <= m) cand[cc++] = pool[k];
    const need = cc * (cc + 3); // この三角形から増える頂点の上限
    if (vc + need > E.length) { roomV(vc + need); P = _P; N = _N; E = _E; D = _D; }
    if (ic + need * 3 > I.length) { roomI(ic + need * 3); I = _I; }
    for (let ci = 0; ci < cc; ci++) {
      const q = cand[ci], qx = S[q * 3], qy = S[q * 3 + 1], qz = S[q * 3 + 2];
      let poly = _pa, tmp = _pb, pn = 18;
      for (let k = 0; k < 3; k++) { poly[k] = pos[A + k]; poly[k + 3] = nrm[A + k]; poly[k + 6] = pos[B + k]; poly[k + 9] = nrm[B + k]; poly[k + 12] = pos[C + k]; poly[k + 15] = nrm[C + k]; }
      for (let oi = 0; oi < cc; oi++) {
        if (oi === ci) continue;
        const o = cand[oi] * 3, w = oi * 4, ox = S[o], oy = S[o + 1], oz = S[o + 2], nx = ox - qx, ny = oy - qy, nz = oz - qz, d = (nx * (ox + qx) + ny * (oy + qy) + nz * (oz + qz)) / 2;
        _pl[w] = nx; _pl[w + 1] = ny; _pl[w + 2] = nz; _pl[w + 3] = d;
        let tn = 0, pi = pn - 6, ps = poly[pi] * nx + poly[pi + 1] * ny + poly[pi + 2] * nz - d;
        for (let i = 0; i < pn; i += 6) {
          const s = poly[i] * nx + poly[i + 1] * ny + poly[i + 2] * nz - d;
          if ((ps > 0) !== (s > 0)) { const u = ps / (ps - s); for (let k = 0; k < 6; k++) tmp[tn++] = poly[pi + k] + (poly[i + k] - poly[pi + k]) * u; }
          if (s <= 0) for (let k = 0; k < 6; k++) tmp[tn++] = poly[i + k];
          pi = i; ps = s;
        }
        const sw = poly; poly = tmp; tmp = sw; pn = tn;
        if (pn < 18) break;
      }
      if (pn < 18) continue;
      const base = vc, m = pn / 6, h0 = from[q], h1 = from[q + 1];
      for (let i = 0; i < m; i++) {
        const o = i * 6, x = poly[o], y = poly[o + 1], z = poly[o + 2], nx = poly[o + 3], ny = poly[o + 4], nz = poly[o + 5], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        let e = 9;
        for (let h = h0; h < h1; h++) { const g = h * 4, s = pl[g + 3] - (x * pl[g] + y * pl[g + 1] + z * pl[g + 2]); if (s < e) { e = s; if (s <= 0) break; } }
        const p = vc * 3, w = vc * 4;
        P[p] = x; P[p + 1] = y; P[p + 2] = z; N[w] = nx / l * 127; N[w + 1] = ny / l * 127; N[w + 2] = nz / l * 127; N[w + 3] = 0;
        E[vc] = e > 0 ? e : 0; D[w] = q; D[w + 1] = OUTER; D[w + 2] = D[w + 3] = 0; vc++;
        for (let k = 0; k < cc; k++) {
          if (k === ci) continue;
          const g = k * 4, s = x * _pl[g] + y * _pl[g + 1] + z * _pl[g + 2] - _pl[g + 3];
          if (s < 1e-7 && s > -1e-7) { const h = slot[q * n + cand[k]]; if (h >= 0) { const l2 = chain[h]; if (l2) l2.push(x, y, z); else chain[h] = [x, y, z]; } }
        }
      }
      for (let i = 1; i < m - 1; i++) {
        I[ic] = base; I[ic + 1] = base + i; I[ic + 2] = base + i + 1; ic += 3;
        tri(mass, q, poly[0], poly[1], poly[2], poly[i * 6], poly[i * 6 + 1], poly[i * 6 + 2], poly[i * 6 + 6], poly[i * 6 + 7], poly[i * 6 + 8]);
      }
    }
  }

  // --- 切り口の面
  const druse = []; // 空洞に面した所（水晶を生やす場所）
  const rx = 1e-4 * shape.radius;
  let innerArea = 0;
  for (let c = 0; c < n; c++) for (const f of cells[c]) {
    if (f.nb < 0 && f.nb !== -10) continue;
    const pts = (f.nb >= 0 && chain[slot[c * n + f.nb]]) || [];
    for (let i = 0; i < f.p.length; i += 3) if (within(shape, f.p[i], f.p[i + 1], f.p[i + 2], -1, 1)) pts.push(f.p[i], f.p[i + 1], f.p[i + 2]);
    const L = orderLoop(pts, f.nx, f.ny, f.nz, rx, 2);
    if (!L) continue;
    const m = L.length / 3, type = f.nb === -10 ? CAVITY : INNER;
    let dmin = 1e18;
    for (let i = 0, e = m * 3; i < e; i += 3) {
      const j = i + 3 === e ? 0 : i + 3, ex = L[j] - L[i], ey = L[j + 1] - L[i + 1], ez = L[j + 2] - L[i + 2];
      const wx = L.cx - L[i], wy = L.cy - L[i + 1], wz = L.cz - L[i + 2], px = ey * wz - ez * wy, py = ez * wx - ex * wz, pz = ex * wy - ey * wx;
      const q = (px * px + py * py + pz * pz) / (ex * ex + ey * ey + ez * ez + 1e-20);
      if (q < dmin) dmin = q;
    }
    dmin = Math.sqrt(dmin);
    if (vc + m + 1 > E.length) { roomV(vc + m + 1); P = _P; N = _N; E = _E; D = _D; }
    if (ic + m * 3 > I.length) { roomI(ic + m * 3); I = _I; }
    const o = vc, nx = f.nx * 127, ny = f.ny * 127, nz = f.nz * 127;
    for (let i = -1; i < m; i++, vc++) {
      const p = vc * 3, w = vc * 4;
      if (i < 0) { P[p] = L.cx; P[p + 1] = L.cy; P[p + 2] = L.cz; E[vc] = dmin; } else { P[p] = L[i * 3]; P[p + 1] = L[i * 3 + 1]; P[p + 2] = L[i * 3 + 2]; E[vc] = 0; }
      N[w] = nx; N[w + 1] = ny; N[w + 2] = nz; N[w + 3] = 0; D[w] = c; D[w + 1] = type; D[w + 2] = D[w + 3] = 0;
    }
    for (let i = 0; i < m; i++) {
      const j = i + 1 === m ? 0 : i + 1;
      I[ic] = o; I[ic + 1] = o + 1 + i; I[ic + 2] = o + 1 + j; ic += 3;
      tri(mass, c, L.cx, L.cy, L.cz, L[i * 3], L[i * 3 + 1], L[i * 3 + 2], L[j * 3], L[j * 3 + 1], L[j * 3 + 2]);
    }
    innerArea += L.area;
    if (type === CAVITY) druse.push({ cell: c, loop: Array.from(L), c: [L.cx, L.cy, L.cz], n: [f.nx, f.ny, f.nz], area: L.area });
  }

  // --- 剛体としての量と、当たり用の角
  const hi = new Float64Array(n * 7).fill(-1e9), lo = new Float64Array(n * 7).fill(1e9), hullI = new Int32Array(n * 14).fill(-1), Pa = P, Da = D;
  const ax = _ax;
  for (let v = 0, p = 0, w = 0; v < vc; v++, p += 3, w += 4) {
    const c = Da[w], x = Pa[p], y = Pa[p + 1], z = Pa[p + 2];
    ax[0] = x; ax[1] = y; ax[2] = z; ax[3] = x + y + z; ax[4] = x + y - z; ax[5] = x - y + z; ax[6] = y + z - x; // 6面＋8角 = 14方向
    for (let k = 0, h = c * 7, g = c * 14; k < 7; k++, h++) { const d = ax[k]; if (d > hi[h]) { hi[h] = d; hullI[g + k] = v; } if (d < lo[h]) { lo[h] = d; hullI[g + 7 + k] = v; } }
  }
  const frags = [];
  for (let c = 0; c < n; c++) {
    const m = c * 10, V = mass[m];
    if (!(V > 1e-9) || hullI[c * 14] < 0) { frags.push(null); continue; }
    const cx = mass[m + 1] / V, cy = mass[m + 2] / V, cz = mass[m + 3] / V;
    const xx = mass[m + 4] / V - cx * cx, yy = mass[m + 5] / V - cy * cy, zz = mass[m + 6] / V - cz * cz, xy = mass[m + 7] / V - cx * cy, yz = mass[m + 8] / V - cy * cz, zx = mass[m + 9] / V - cz * cx;
    const uniq = [...new Set(hullI.subarray(c * 14, c * 14 + 14))], hull = new Float32Array(uniq.length * 3);
    let rmax = 0, rsum = 0;
    uniq.forEach((v, i) => { const x = Pa[v * 3] - cx, y = Pa[v * 3 + 1] - cy, z = Pa[v * 3 + 2] - cz, l = Math.hypot(x, y, z); hull[i * 3] = x; hull[i * 3 + 1] = y; hull[i * 3 + 2] = z; rmax = Math.max(rmax, l); rsum += l; });
    // 質量1あたりの慣性テンソル（xx,yy,zz,xy,yz,zx）
    frags.push({ com: [cx, cy, cz], vol: V, hull, rmax, r: Math.cbrt(V * 0.2387), I: [yy + zz, xx + zz, xx + yy, -xy, -yz, -zx] });
  }
  return { n, frags, druse, innerArea, position: P.slice(0, vc * 3), normal: N.slice(0, vc * 4), edge: E.slice(0, vc), id: D.slice(0, vc * 4), index: vc < 65536 ? new Uint16Array(I.subarray(0, ic)) : I.slice(0, ic), vertexCount: vc };
}

// 三角形1枚と原点が作る四面体の、体積・重心・二次の量を破片 c に足す
function tri(mass, c, ax, ay, az, bx, by, bz, cx, cy, cz) {
  const v = (ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx)) / 6, m = c * 10;
  mass[m] += v;
  mass[m + 1] += v * (ax + bx + cx) / 4; mass[m + 2] += v * (ay + by + cy) / 4; mass[m + 3] += v * (az + bz + cz) / 4;
  const sx = ax + bx + cx, sy = ay + by + cy, sz = az + bz + cz, w = v / 20;
  mass[m + 4] += w * (ax * ax + bx * bx + cx * cx + sx * sx); mass[m + 5] += w * (ay * ay + by * by + cy * cy + sy * sy); mass[m + 6] += w * (az * az + bz * bz + cz * cz + sz * sz);
  mass[m + 7] += w * (ax * ay + bx * by + cx * cy + sx * sy); mass[m + 8] += w * (ay * az + by * bz + cy * cz + sy * sz); mass[m + 9] += w * (az * ax + bz * bx + cz * cx + sz * sx);
}
