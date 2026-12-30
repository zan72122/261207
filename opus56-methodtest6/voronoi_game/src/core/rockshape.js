// 岩の外形。中心から見て星形（どの向きにも表面が1つ）なので、半径の関数 R(向き) だけで決まる。
import { rng, fbm } from './rng.js';

const cache = new Map();
export function icosphere(level) {
  if (cache.has(level)) return cache.get(level);
  const t = (1 + Math.sqrt(5)) / 2;
  let v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]]
    .map((p) => { const l = Math.hypot(...p); return p.map((c) => c / l); });
  let f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let l = 0; l < level; l++) {
    const mid = new Map(), nf = [];
    const m = (a, b) => {
      const k = a < b ? a * 65536 + b : b * 65536 + a;
      let i = mid.get(k);
      if (i === undefined) {
        const p = [v[a][0] + v[b][0], v[a][1] + v[b][1], v[a][2] + v[b][2]], n = Math.hypot(...p);
        i = v.push(p.map((c) => c / n)) - 1; mid.set(k, i);
      }
      return i;
    };
    for (const [a, b, c] of f) { const x = m(a, b), y = m(b, c), z = m(c, a); nf.push([a, x, z], [b, y, x], [c, z, y], [x, y, z]); }
    f = nf;
  }
  const out = { dir: new Float32Array(v.flat()), idx: new Uint32Array(f.flat()) };
  cache.set(level, out);
  return out;
}

// opts: radius, scale[3], planes（面取りの数）, rough（凸凹の量）, level, round（丸さ 0..1）
export function makeRock(seed, opts = {}) {
  const { radius = 1, scale = [1, 0.86, 1], planes = 15, rough = 0.07, level = 4, round = 0 } = opts;
  const r = rng(seed), P = [];
  for (let i = 0; i < planes; i++) {
    // 面の向きがかたよらないよう、候補から一番はなれた向きを選ぶ
    let best = null, bd = -2;
    for (let k = 0; k < 8; k++) {
      const d = r.dir(); let m = 1;
      for (const q of P) m = Math.min(m, 1 - (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]));
      if (m > bd) { bd = m; best = d; }
    }
    P.push([best[0], best[1], best[2], 1 / r.range(0.78, 1.0)]);
  }
  const flat = new Float64Array(P.length * 3);
  P.forEach((p, i) => { flat[i * 3] = p[0] * p[3]; flat[i * 3 + 1] = p[1] * p[3]; flat[i * 3 + 2] = p[2] * p[3]; });
  const off = seed % 997;
  // 1/R が「平面までの近さ」の滑らかな最大値になる（p=16 のべき乗平均。角がわずかに丸い）
  const R = (x, y, z) => {
    let s = 0.0008;
    for (let i = 0; i < flat.length; i += 3) {
      let d = x * flat[i] + y * flat[i + 1] + z * flat[i + 2];
      if (d > 0) { d *= d; d *= d; d *= d; s += d * d; }
    }
    let rad = 1 / Math.sqrt(Math.sqrt(Math.sqrt(Math.sqrt(s))));
    rad = rad * (1 - round) + round * 0.95;
    return rad * (1 + rough * (1.7 * fbm(x * 1.6 + off, y * 1.6, z * 1.6, 2, 3) + 0.75 * fbm(x * 5 + off, y * 6.5, z * 5, 2, 9)));
  };
  const ico = icosphere(level), n = ico.dir.length / 3;
  const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), sc = [scale[0] * radius, scale[1] * radius, scale[2] * radius];
  let bound = 0;
  for (let i = 0; i < n; i++) {
    const x = ico.dir[i * 3], y = ico.dir[i * 3 + 1], z = ico.dir[i * 3 + 2], q = R(x, y, z);
    const a = x * q * sc[0], b = y * q * sc[1], c = z * q * sc[2];
    pos[i * 3] = a; pos[i * 3 + 1] = b; pos[i * 3 + 2] = c;
    bound = Math.max(bound, a * a + b * b + c * c);
  }
  computeNormals(pos, ico.idx, nrm);
  return { seed, pos, nrm, idx: ico.idx, R, sc, radius, bound: Math.sqrt(bound) };
}

export function computeNormals(pos, idx, nrm) {
  nrm.fill(0);
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const i of [a, b, c]) { nrm[i] += nx; nrm[i + 1] += ny; nrm[i + 2] += nz; }
  }
  for (let i = 0; i < nrm.length; i += 3) {
    const l = Math.hypot(nrm[i], nrm[i + 1], nrm[i + 2]) || 1;
    nrm[i] /= l; nrm[i + 1] /= l; nrm[i + 2] /= l;
  }
}

// 岩の中の「深さ」= 中心からの距離 / R(向き)。しま模様を画素ごとに引くため、R を八面体展開の小さな表にする
export const OCT = 48;
export function octTable(shape) {
  const t = new Uint8Array(OCT * OCT);
  for (let j = 0; j < OCT; j++) for (let i = 0; i < OCT; i++) {
    let x = ((i + 0.5) / OCT) * 2 - 1, z = ((j + 0.5) / OCT) * 2 - 1;
    const y = 1 - Math.abs(x) - Math.abs(z);
    if (y < 0) { const ox = x; x = (1 - Math.abs(z)) * Math.sign(ox); z = (1 - Math.abs(ox)) * Math.sign(z); }
    const l = Math.hypot(x, y, z);
    t[j * OCT + i] = Math.min(255, Math.max(1, Math.round((shape.R(x / l, y / l, z / l) / 1.6) * 255)));
  }
  return t;
}
