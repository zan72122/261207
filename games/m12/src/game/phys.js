// tiny rigid bodies (shape matching) for treasures heaping up inside the chest. chest-local space.
import * as THREE from 'three';
import { hypot, min, max, abs, clamp, exp } from './util.js';
const V = THREE.Vector3, Q = THREE.Quaternion, cache = new Map();
function rig(name, geo, scale) { // a few spheres hugging the mesh
  const k = name + scale; if (cache.has(k)) return cache.get(k); const g = geo.o || geo.glass, p = g.attributes.position, n = g.attributes.normal, bb = g.boundingBox.getSize(new V), r = clamp(min(bb.x, bb.y, bb.z) * .5, .10, .26), P = [], ix = g.index;
  for (let i = 0; i < ix.count; i += max(1, ix.count / 500 | 0)) { const v = ix.getX(i); P.push(new V(p.getX(v) - n.getX(v) * r, p.getY(v) - n.getY(v) * r, p.getZ(v) - n.getZ(v) * r)); }
  const S = [P[0]]; while (S.length < 8) { let b = null, bd = -1; for (const q of P) { let m = 9; for (const s of S) m = min(m, s.distanceToSquared(q)); if (m > bd) { bd = m; b = q; } } S.push(b); } const c = new V; S.forEach(s => c.add(s)); c.multiplyScalar(1 / S.length); const o = { r: r * scale, c: c.multiplyScalar(scale), pts: S.map(s => s.clone().multiplyScalar(scale).sub(c)) }; cache.set(k, o); return o;
}
export class Bin {
  constructor(hx, hz, y0) { this.hx = hx; this.hz = hz; this.y0 = y0; this.b = []; this.onHit = null; }
  add(name, geo, scale, pos, quat, vel) { const g = rig(name, geo, scale), b = { g, q: quat.clone(), c: pos.clone(), p: g.pts.map(s => s.clone().applyQuaternion(quat).add(pos)), o: g.pts.map(() => new V), v: g.pts.map(() => vel.clone()), rest: 0, hit: 0 }; b.p.forEach((p, i) => b.o[i].copy(p)); this.b.push(b); return b; }
  xform(b, pos, quat) { quat.copy(b.q); pos.copy(b.g.c).applyQuaternion(b.q).negate().add(b.c); }
  step(dt) { if (this.b.every(b => b.rest > 1.2)) return; const n = 3, h = min(dt, .033) / n; for (let i = 0; i < n; i++) this.sub(h); }
  sub(h) {
    const B = this.b, t = new V; for (const b of B) for (let i = 0; i < b.p.length; i++) { b.o[i].copy(b.p[i]); b.v[i].y -= 9 * h; b.v[i].multiplyScalar(exp(-1.1 * h)); b.p[i].addScaledVector(b.v[i], h); }
    for (let it = 0; it < 4; it++) {
      for (let a = 0; a < B.length; a++) for (let c = a + 1; c < B.length; c++) { const A = B[a], C = B[c], R = A.g.r + C.g.r; if (A.c.distanceToSquared(C.c) > 1.4) continue; for (const p of A.p) for (const q of C.p) { t.subVectors(p, q); const l2 = t.lengthSq(); if (l2 < R * R && l2 > 1e-9) { const l = Math.sqrt(l2), m = (R - l) / l * .5; p.addScaledVector(t, m); q.addScaledVector(t, -m); } } }
      for (const b of B) { const r = b.g.r; for (let i = 0; i < b.p.length; i++) { const p = b.p[i], o = b.o[i]; let c = 0; if (p.y < this.y0 + r) { const pen = this.y0 + r - p.y; if (pen > .012 && b.v[i].y < -.8 && !b.hit) { b.hit = 1; this.onHit && this.onHit(b); } p.y = this.y0 + r; c = 1; } if (p.y < 1.4) { if (p.x > this.hx - r) { p.x = this.hx - r; c = 1; } if (p.x < -this.hx + r) { p.x = -this.hx + r; c = 1; } if (p.z > this.hz - r) { p.z = this.hz - r; c = 1; } if (p.z < -this.hz + r) { p.z = -this.hz + r; c = 1; } } if (c) { p.x += (o.x - p.x) * .25; p.z += (o.z - p.z) * .25; } } this.match(b); }
    }
    for (const b of B) { let e = 0; for (let i = 0; i < b.p.length; i++) { b.v[i].subVectors(b.p[i], b.o[i]).divideScalar(h); const l = b.v[i].length(); e = max(e, l); if (l > 6) b.v[i].multiplyScalar(6 / l); } b.rest = e < .12 ? b.rest + h : 0; if (b.rest > .1) for (const v of b.v) v.multiplyScalar(.8); if (e > 1 && !b.hit && b.v[0].y > -.4 && b.c.y < 1.2) { b.hit = 1; this.onHit && this.onHit(b); } }
  }
  match(b) { // rotation extraction (Mueller 2016)
    const c = b.c.set(0, 0, 0), n = b.p.length; for (const p of b.p) c.add(p); c.multiplyScalar(1 / n); const A = [0, 0, 0, 0, 0, 0, 0, 0, 0]; for (let i = 0; i < n; i++) { const r = b.g.pts[i], p = b.p[i], x = p.x - c.x, y = p.y - c.y, z = p.z - c.z; A[0] += x * r.x; A[1] += y * r.x; A[2] += z * r.x; A[3] += x * r.y; A[4] += y * r.y; A[5] += z * r.y; A[6] += x * r.z; A[7] += y * r.z; A[8] += z * r.z; }
    const m = new THREE.Matrix4, q = b.q, w = new V, dq = new Q; for (let k = 0; k < 3; k++) { const e = m.makeRotationFromQuaternion(q).elements; let ox = 0, oy = 0, oz = 0, dn = 0; for (let j = 0; j < 3; j++) { const rx = e[j * 4], ry = e[j * 4 + 1], rz = e[j * 4 + 2], ax = A[j * 3], ay = A[j * 3 + 1], az = A[j * 3 + 2]; ox += ry * az - rz * ay; oy += rz * ax - rx * az; oz += rx * ay - ry * ax; dn += rx * ax + ry * ay + rz * az; } const s = 1 / (abs(dn) + 1e-9); w.set(ox * s, oy * s, oz * s); const l = w.length(); if (l < 1e-6) break; dq.setFromAxisAngle(w.multiplyScalar(1 / l), l); q.premultiply(dq).normalize(); }
    for (let i = 0; i < n; i++) b.p[i].copy(b.g.pts[i]).applyQuaternion(q).add(c);
  }
}
