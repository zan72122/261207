// 島・橋の配置。座標は 1 = 約1m。姫の背は1.5
export const ISLANDS = [
  { id: 'plaza', x: 0, z: 0, y: 0, r: 17, stage: 0 },
  { id: 'cloth', x: -47, z: -14, y: 2.4, r: 13, stage: 1 },
  { id: 'bottle', x: 2, z: -54, y: 5.0, r: 13, stage: 2 },
  { id: 'lantern', x: 48, z: -16, y: 3.2, r: 13, stage: 3 },
  { id: 'nest0', x: 23, z: 21, y: .8, r: 5.6, stage: 0 },
  { id: 'nest1', x: -60, z: 13, y: 3.4, r: 5.6, stage: 1 },
  { id: 'nest2', x: -24, z: -66, y: 6.4, r: 5.6, stage: 2 },
  { id: 'nest3', x: 60, z: 11, y: 4.2, r: 5.6, stage: 3 },
];
// a→b。stage で架かる
export const BRIDGES = [
  { a: 0, b: 4, stage: 0, arch: .9 }, { a: 0, b: 1, stage: 1, arch: 1.6 }, { a: 1, b: 5, stage: 1, arch: .9 },
  { a: 0, b: 2, stage: 2, arch: 1.9 }, { a: 2, b: 6, stage: 2, arch: .9 }, { a: 1, b: 2, stage: 2, arch: 1.8 },
  { a: 0, b: 3, stage: 3, arch: 1.6 }, { a: 3, b: 7, stage: 3, arch: .9 }, { a: 2, b: 3, stage: 3, arch: 1.8 },
];
export const BW = 1.55; // 橋の半幅
BRIDGES.forEach((b, i) => { const A = ISLANDS[b.a], B = ISLANDS[b.b], dx = B.x - A.x, dz = B.z - A.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L; b.i = i; b.ux = ux; b.uz = uz; b.p0 = [A.x + ux * (A.r - 1.1), A.y, A.z + uz * (A.r - 1.1)]; b.p1 = [B.x - ux * (B.r - 1.1), B.y, B.z - uz * (B.r - 1.1)]; b.len = Math.hypot(b.p1[0] - b.p0[0], b.p1[2] - b.p0[2]); });
export const gatesOf = i => BRIDGES.flatMap(b => b.a === i ? [Math.atan2(b.ux, b.uz)] : b.b === i ? [Math.atan2(-b.ux, -b.uz)] : []);
const ss = t => t * t * (3 - 2 * t);
// 橋の面の高さ：両端の高さをなめらかにつなぎ、木の根らしく弓なりに
export const bridgeY = (b, t) => b.p0[1] + (b.p1[1] - b.p0[1]) * ss(t) + Math.max(0, Math.sin(t * Math.PI)) ** 1.2 * b.arch + .06;
export function groundAt(x, z) {
  for (let i = 0; i < ISLANDS.length; i++) { const s = ISLANDS[i], d = Math.hypot(x - s.x, z - s.z); if (d < s.r - 1.05) return { y: s.y, isl: i, br: -1 }; }
  for (const b of BRIDGES) { const dx = x - b.p0[0], dz = z - b.p0[2], t = (dx * b.ux + dz * b.uz) / b.len, s = Math.abs(-dx * b.uz + dz * b.ux); if (t >= -.03 && t <= 1.03 && s < BW + .5) return { y: bridgeY(b, Math.min(1, Math.max(0, t))), isl: -1, br: b.i, t }; }
  for (let i = 0; i < ISLANDS.length; i++) { const s = ISLANDS[i], d = Math.hypot(x - s.x, z - s.z); if (d < s.r + .5) return { y: s.y, isl: i, br: -1 }; }
  return null;
}
