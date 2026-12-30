// 彫刻の置き場所（元のシーンAと同じ）と、水の通り道
export const SPOTS = [
  { n: 'lily', x: 2.70, z: -1.25, ry: .3, R: .60, H: 1.15, by: .20, need: 3, lim: 2.0, tr: .62 },
  { n: 'swan', x: -2.70, z: -1.45, ry: Math.PI + .42, R: .62, H: 1.6, by: .58, need: 5, lim: 2.7, tr: .70 },
  { n: 'unicorn', x: .10, z: -3.55, ry: .22, R: 1.12, H: 2.2, by: .62, need: 7, lim: 99, tr: 1.05 }];
export const POOL = [-.25, .95, 1.05, .52], LPOOL = [2.70, -1.25, .74, .70];
export const CH = [[[2.55, -.95], [2.20, -.45], [2.05, .0], [1.35, .25], [.95, .80], [.25, .95]], [[-2.55, -1.10], [-2.25, -.85], [-1.95, -.15], [-1.35, .10], [-1.0, .70], [-.55, .90]], [[.10, -2.75], [.45, -2.0], [.05, -1.2], [.18, -.35], [-.10, .55]], [[-.25, 1.2], [.05, 1.9], [-.25, 2.6], [.10, 3.5]]];
const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
export const chanD = (x, z, k) => { let m = 9; const c = CH[k]; for (let i = 0; i < c.length - 1; i++) m = Math.min(m, seg(x, z, c[i], c[i + 1])); return m; };
export const ell = (x, z, P) => Math.hypot((x - P[0]) / P[2], (z - P[1]) / P[3]);
