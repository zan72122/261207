// 揺れる髪の房。頭の骨と支えの面を読み、房ごとの節がばねで追いつく。
import * as THREE from 'three';
import { q as Q, v as V, clamp, lerp, smooth } from '../core/m.js';
import { J, S } from '../motion/rig.js';
import { Follow } from './solver.js';
import { pushCapsule, pushSupport } from './collide.js';
const M = 7, RINGS = 26, SEG = 12;
export class Locks {
  // defs: [{nodes:[[x,y,z]×7]（頭の座標）, w:[7], t:[7], wave, freq, phase, soft}]
  constructor(defs, pal, material) {
    this.d = defs; const n = defs.length; this.sim = new Follow(n * M); this.time = 0;
    defs.forEach((d, k) => { for (let i = 0; i < M; i++) { this.sim.w[k * M + i] = i === 0 ? 90 : lerp(30, d.soft ?? 8.5, Math.pow(i / (M - 1), .6)); this.sim.z[k * M + i] = i === 0 ? 1 : .34; } });
    const W = SEG + 1, nv = n * W * (RINGS + 1), pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = []; let o = 0;
    const c = new THREE.Color(), base = new THREE.Color().setRGB(...pal.base, THREE.SRGBColorSpace), light = new THREE.Color().setRGB(...pal.light, THREE.SRGBColorSpace), dark = new THREE.Color().setRGB(...pal.dark, THREE.SRGBColorSpace);
    defs.forEach((d, k) => { for (let j = 0; j <= RINGS; j++) for (let i = 0; i <= SEG; i++) { const u = j / RINGS, a = i / SEG * Math.PI * 2, st = .5 + .5 * Math.cos(a * 4 + u * 7 + k), out = .5 + .5 * Math.cos(a); c.copy(base).lerp(light, .2 * st + .34 * u * out).lerp(dark, .5 * (1 - out) + .16 * (1 - st) + (d.shade || 0)); col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b; o += 3; }
      const b0 = k * W * (RINGS + 1); for (let j = 0; j < RINGS; j++) for (let i = 0; i < SEG; i++) { const a = b0 + j * W + i, b = a + 1, e = a + W, f = e + 1; idx.push(a, e, f, a, f, b); } });
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, material); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true;
  }
  update(dt, P, wp, wq, B) {
    this.time += dt; const sim = this.sim, G = sim.g, H = wq[J.head], hp = wp[J.head], C = V.add(hp, Q.rot(H, [0, .268, .004])), t = this.time;
    const fwd = Q.rot(H, [0, 0, 1]), yaw = Math.atan2(fwd[0], fwd[2]), U = Q.y(yaw); this.hc = C;
    this.d.forEach((d, k) => { const a = d.nodes[0], A = V.add(hp, Q.rot(H, a)); for (let i = 0; i < M; i++) { const u = i / (M - 1), r = V.sub(d.nodes[i], a), R = Q.slerp(H, U, clamp(u * 1.4) * (d.hang ?? .85)), p = V.add(A, Q.rot(R, r)), o = (k * M + i) * 3; G[o] = p[0]; G[o + 1] = p[1]; G[o + 2] = p[2]; } });
    const wind = P.s[S.wind], T = P.support.t, N = P.support.n, force = (i, f) => { const u = (i % M) / (M - 1), e = wind * u, s = Math.sin(t * 11 + i * 1.7 + Math.floor(i / M) * 2.1); f[0] = (-T[0] * 34 + N[0] * (10 + 12 * s)) * e; f[1] = (-T[1] * 34 + N[1] * (10 + 12 * s)) * e; f[2] = (-T[2] * 34 + N[2] * (10 + 12 * s)) * e; };
    const wh = this.d, collide = (i, x, o) => { const m = i % M; if (!m) return; const d = wh[(i / M) | 0], th = d.t[m] * .7; const dx = x[o] - C[0], dy = x[o + 1] - C[1], dz = x[o + 2] - C[2], l = Math.hypot(dx, dy, dz), R = .272 + th; if (l < R && l > 1e-5) { const q = (R - l) / l; x[o] += dx * q; x[o + 1] += dy * q; x[o + 2] += dz * q; } pushCapsule(x, o, B.torso[0], B.torso[1], .108 + th); pushSupport(x, o, P.support, th + .01); };
    sim.step(dt, force, collide); this.render();
  }
  render() {
    const X = this.sim.x, pos = this.g.attributes.position.array, nor = this.g.attributes.normal.array, W = SEG + 1, C = this.hc, cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); let o = 0;
    this.d.forEach((d, k) => {
      const at = (u) => { const r = clamp(u) * (M - 1), i = Math.min(M - 2, Math.floor(r)), t = r - i, g = (j, a) => X[(k * M + clamp(j, 0, M - 1)) * 3 + a]; return [0, 1, 2].map(a => cr(g(i - 1, a), g(i, a), g(i + 1, a), g(i + 2, a), t)); };
      const wd = (arr, u) => { const r = clamp(u) * (M - 1), i = Math.min(M - 2, Math.floor(r)), t = r - i; return lerp(arr[i], arr[i + 1], t * t * (3 - 2 * t)); };
      let pw = null, pu = null; const start = o;
      for (let j = 0; j <= RINGS; j++) {
        const u = j / RINGS, p = at(u), T = V.norm(V.sub(at(u + .03), at(u - .03))), ref = V.sub(p, C); let n = pu ? V.mad(pu, T, -V.dot(pu, T)) : V.mad(ref, T, -V.dot(ref, T)); if (d.face) { const rr = V.mad(ref, T, -V.dot(ref, T)); if (V.len(rr) > 1e-3) n = V.lerp(V.norm(n), V.norm(rr), .25); } n = V.norm(n); pu = n; const b = V.cross(n, T);
        const ph = u * Math.PI * 2 * (d.freq || 1.3) + (d.phase || 0), wa = (d.wave ?? .02) * smooth(.08, .5, u), q = V.add(p, V.add(V.mul(b, Math.sin(ph) * wa), V.mul(n, Math.cos(ph) * wa * .55))), tip = Math.sqrt(Math.max(.0004, 1 - Math.pow(clamp((u - .8) / .2), 2.2))), w = Math.max(wd(d.w, u), .02) * tip, th = Math.max(wd(d.t, u), .014) * tip, tw = (d.twist || 0) * u;
        for (let i = 0; i <= SEG; i++) { const a = i / SEG * Math.PI * 2, rg = 1 + .1 * Math.cos(a * 4 + u * 7 + k), ca = Math.cos(a + tw), sa = Math.sin(a + tw), x = sa * w * rg, y = ca * th * rg; for (let c = 0; c < 3; c++) pos[o + c] = q[c] + b[c] * x + n[c] * y; const nx = sa / w, ny = ca / th, l = Math.hypot(nx, ny); for (let c = 0; c < 3; c++) nor[o + c] = (b[c] * nx + n[c] * ny) / l; o += 3; }
      }
      // 節のくびれも陰影に出るよう、長さ方向の太さ変化を法線へ足す
      for (let j = 0; j <= RINGS; j++) { const u = j / RINGS, dw = (wd(d.t, Math.min(1, u + .04)) - wd(d.t, Math.max(0, u - .04))) * 3.2, p0 = at(u - .03), p1 = at(u + .03), T = V.norm(V.sub(p1, p0)); for (let i = 0; i <= SEG; i++) { const s = start + (j * W + i) * 3; for (let c = 0; c < 3; c++) nor[s + c] -= T[c] * dw; } }
    });
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
  dispose() { this.g.dispose(); }
}
