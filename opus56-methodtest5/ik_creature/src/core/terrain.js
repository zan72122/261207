// 地面の高さ場。描画・足場計画・接地計測がすべて同じ関数を使う（ここがずれると接地は成立しない）。
const fract = x => x - Math.floor(x);
export const hash2 = (x, y) => fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5453123);
const sm = t => t * t * t * (t * (t * 6 - 15) + 10);
export function vnoise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), v = sm(y - j);
  const a = hash2(i, j), b = hash2(i + 1, j), c = hash2(i, j + 1), d = hash2(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// 固い障害物（踏んではいけない・またぐ物）。capsule: a->b, r / 石: 楕円体
export const OBST = [];
export function groundH(x, z) {
  let h = (vnoise(x * .11 + 3.1, z * .11 + 7.7) - .5) * 1.10;          // 起伏 ±0.6m / 約9m
  h += (vnoise(x * .42 + 11.3, z * .42 + 1.9) - .5) * .21;              // 中うねり ±13cm / 約2.4m
  h += (vnoise(x * 1.35 + 5.2, z * 1.35 + 21.4) - .5) * .085;           // こぶ ±4cm / 0.75m
  return h;
}
export function solidH(x, z) {                                          // 障害物込みの上面
  let h = groundH(x, z);
  for (const o of OBST) {
    if (Math.abs(x - o.cx) > o.R || Math.abs(z - o.cz) > o.R) continue;
    const t = o.top(x, z); if (t > h) h = t;
  }
  return h;
}
// 布の点を倒木・石の外へ出す（m = 布と苔の厚み）。倒木は円柱の法線へ、少し上向きに逃がす
const _pq = [0, 0, 0];
export function pushOut(x, y, z, m) {
  _pq[0] = x; _pq[1] = y; _pq[2] = z; let hit = false;
  for (const o of OBST) {
    if (Math.abs(x - o.cx) > o.R || Math.abs(z - o.cz) > o.R) continue;
    if (o.type !== 'log') { const t = o.top(_pq[0], _pq[2]) + m; if (_pq[1] < t) { _pq[1] = t; hit = true; } continue; }
    const dx = o.bx - o.ax, dy = o.yb - o.ya, dz = o.bz - o.az, t = Math.max(0, Math.min(1, ((_pq[0] - o.ax) * dx + (_pq[1] - o.ya) * dy + (_pq[2] - o.az) * dz) / (dx * dx + dy * dy + dz * dz))), X = _pq[0] - o.ax - dx * t, Y = _pq[1] - o.ya - dy * t, Z = _pq[2] - o.az - dz * t, d = Math.hypot(X, Y, Z), r = o.r + m;
    if (d < r) { const e = r - d, l = d || 1e-6, u = X / l, v = Y / l + .55, w = Z / l, k = e / Math.max(.35, (u * X + v * Y + w * Z) / l); _pq[0] += u * k; _pq[1] += v * k; _pq[2] += w * k; hit = true; }
  }
  return hit ? _pq : null;
}
export function obstructed(x, z, m = 0) {
  for (const o of OBST) {
    if (Math.abs(x - o.cx) > o.R + m || Math.abs(z - o.cz) > o.R + m) continue;
    if (o.inside(x, z, m)) return true;
  }
  return false;
}
export function groundN(x, z, e = .05) {
  const dx = (groundH(x + e, z) - groundH(x - e, z)) / (2 * e), dz = (groundH(x, z + e) - groundH(x, z - e)) / (2 * e);
  const l = Math.hypot(dx, 1, dz); return [-dx / l, 1 / l, -dz / l];
}
export function addLog(ax, az, bx, bz, r, sink = .35) {
  const ya = groundH(ax, az) + r * (1 - sink * 2) , yb = groundH(bx, bz) + r * (1 - sink * 2);
  const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
  const o = { type: 'log', ax, az, bx, bz, r, ya, yb, cx: (ax + bx) / 2, cz: (az + bz) / 2, R: Math.sqrt(L2) / 2 + r + .3 };
  const pt = (x, z) => { const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)); return [t, Math.hypot(x - ax - dx * t, z - az - dz * t)]; };
  o.top = (x, z) => { const [t, d] = pt(x, z); return d < r ? ya + (yb - ya) * t + Math.sqrt(r * r - d * d) : -1e9; };
  o.inside = (x, z, m) => pt(x, z)[1] < r + m;
  OBST.push(o); return o;
}
export function addStone(x0, z0, rx, ry, rz, yaw = 0, sink = .45) {
  const y0 = groundH(x0, z0) - ry * (sink * 2 - 1) * 1, c = Math.cos(yaw), s = Math.sin(yaw);
  const o = { type: 'stone', x0, z0, y0, rx, ry, rz, yaw, cx: x0, cz: z0, R: Math.max(rx, rz) + .2 };
  const q = (x, z, m) => { const X = x - x0, Z = z - z0; return ((X * c + Z * s) / (rx + m)) ** 2 + ((-X * s + Z * c) / (rz + m)) ** 2; };
  o.top = (x, z) => { const k = q(x, z, 0); return k < 1 ? y0 + ry * Math.sqrt(1 - k) : -1e9; };
  o.inside = (x, z, m) => q(x, z, m) < 1;
  OBST.push(o); return o;
}
