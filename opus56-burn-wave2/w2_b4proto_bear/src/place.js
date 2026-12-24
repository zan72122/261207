// place.js — where the bear lies. th: how much its body turns towards the town, S: metres per unit, az/d: direction and distance of its head, gy: height of its bed, tilt: it lies on a slope that leans towards the town
const HC = [6.75, 4.05, -1.55], SUN = [.66, .165, .75];
export function place({ th = 30, S = 86, az = 1, d = 1400, gy = 372, tilt = 13, cam = [1, 1.7, 7.2], pitch = 9.5, yaw = 0 } = {}) {
  const r = Math.PI / 180, T = v => { const c = Math.cos(tilt * r), s = Math.sin(tilt * r); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; };
  const f = T([-Math.cos(th * r), 0, Math.sin(th * r)]), u = T([0, 1, 0]), z = T([-Math.sin(th * r), 0, -Math.cos(th * r)]), head = [Math.sin(az * r) * d, 0, -Math.cos(az * r) * d]; const O = [0, 1, 2].map(k => head[k] - S * (f[k] * HC[0] + u[k] * HC[1] + z[k] * HC[2])); O[1] = gy;
  const L = w => { const q = w.map((x, k) => x - O[k]); return [f, u, z].map(a => (a[0] * q[0] + a[1] * q[1] + a[2] * q[2]) / S); }; const eye = L(cam), at = L([cam[0] + Math.sin(yaw * r) * 1000, cam[1] + Math.tan(pitch * r) * 1000, cam[2] - Math.cos(yaw * r) * 1000]);
  return { O, S, f, u, z, eye, at, sun: [f, u, z].map(a => a[0] * SUN[0] + a[1] * SUN[1] + a[2] * SUN[2]) };
}
