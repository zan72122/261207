// 粒子: 砂しぶき、きらめき、音の輪、宝石の放物線。それぞれ1回の描画でまとめる。
import * as THREE from 'three';
import { ok, clamp, lerp, rand, uber, TAU, Geo, mixc } from './kit.js';
import { GEMS } from './cast.js';

export const STAR = 0, RING = 1, GLOW = 2, PUFF = 3;
export class Sprites {
  constructor(max = 460) {
    this.max = max; this.list = []; const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d');
    g.save(); g.translate(128, 128); for (const [r, w, a] of [[118, 11, 1], [70, 9, 0.8]]) { for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2 + (k === 0 && r === 70 ? Math.PI / 4 : 0)); const l = g.createLinearGradient(0, 0, 0, -r); l.addColorStop(0, `rgba(255,255,255,${a})`); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(-1, -r * 0.3, 0, -r); g.quadraticCurveTo(1, -r * 0.3, w, 0); g.fill(); } } const h = g.createRadialGradient(0, 0, 0, 0, 0, 60); h.addColorStop(0, 'rgba(255,255,255,1)'); h.addColorStop(0.25, 'rgba(255,255,255,.4)'); h.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = h; g.fillRect(-60, -60, 120, 120); g.restore();
    g.save(); g.translate(384, 128); const r = g.createRadialGradient(0, 0, 80, 0, 0, 122); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.55, 'rgba(255,255,255,.55)'); r.addColorStop(0.75, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 126, 0, TAU); g.fill(); g.restore();
    g.save(); g.translate(640, 128); const s = g.createRadialGradient(0, 0, 0, 0, 0, 124); s.addColorStop(0, 'rgba(255,255,255,1)'); s.addColorStop(0.3, 'rgba(255,255,255,.42)'); s.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = s; g.fillRect(-126, -126, 252, 252); g.restore();
    g.save(); g.translate(896, 128); const q = rand(4); for (let i = 0; i < 16; i++) { const a = q() * TAU, d = q() * 54, R = 34 + q() * 32, x = Math.cos(a) * d, y = Math.sin(a) * d, f = g.createRadialGradient(x, y, 0, x, y, R); f.addColorStop(0, 'rgba(255,255,255,.5)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); } g.restore();
    this.tex = new THREE.CanvasTexture(c); const b = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(1, 1); b.index = p.index; b.attributes.position = p.attributes.position; b.attributes.uv = p.attributes.uv;
    const mk = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * n), n); a.setUsage(THREE.DynamicDrawUsage); b.setAttribute(k, a); return a; }; this.p = mk(4, 'iP'); this.d = mk(4, 'iD'); this.c = mk(4, 'iC');
    this.mesh = new THREE.Mesh(b, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: this.tex } }, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec4 iP, iD, iC; varying vec2 vU; varying vec4 vC; varying float vA; void main(){ float c = cos(iD.x), s = sin(iD.x); vec2 q = mat2(c, s, -s, c) * position.xy * iP.w; vec4 m; if (iD.z > .5) m = viewMatrix * vec4(iP.xyz + vec3(q.x, 0., -q.y), 1.); else { m = viewMatrix * vec4(iP.xyz, 1.); m.xy += q; } gl_Position = projectionMatrix * m; if (iD.y > .5 && iD.y < 1.5) gl_Position.z -= .012 * gl_Position.w; vU = vec2((uv.x + iD.y) * .25, uv.y); vC = iC; vA = iD.w; }`,
      fragmentShader: `uniform sampler2D t; varying vec2 vU; varying vec4 vC; varying float vA; void main(){ float a = texture2D(t, vU).a * vC.a; if (a < .004) discard; gl_FragColor = linearToOutputTexel(vec4(vC.rgb, 1.)); gl_FragColor = vec4(gl_FragColor.rgb * a, a * (1. - vA)); }` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 8;
  }
  // o: x,y,z, kind, size[始,終], life, color, add(加算), v[x,y,z], g(重力), rot, spin, flat, delay
  add(o) { if (this.list.length < this.max) this.list.push({ t: -(o.delay || 0), life: 1, size: [0.3, 0.3], v: [0, 0, 0], g: 0, rot: 0, spin: 0, add: 1, a: 1, ...o }); }
  update(dt) {
    let n = 0; const L = this.list, P = this.p.array, D = this.d.array, C = this.c.array;
    for (let i = L.length - 1; i >= 0; i--) { const s = L[i]; s.t += dt; if (s.t >= s.life) { L[i] = L.at(-1); L.pop(); } }
    for (const s of L) { if (s.t < 0) continue; const k = s.t / s.life; s.v[1] -= s.g * dt; s.x += s.v[0] * dt; s.y += s.v[1] * dt; s.z += s.v[2] * dt; s.rot += s.spin * dt; const a = (s.fade === 'in' ? Math.sin(k * Math.PI) : Math.min(1, k * 9) * (1 - k * k)) * s.a; P.set([s.x, s.y, s.z, lerp(s.size[0], s.size[1], 1 - (1 - k) * (1 - k))], n * 4); D.set([s.rot, s.kind, s.flat ? 1 : 0, s.add], n * 4); C.set([s.color.r, s.color.g, s.color.b, a], n * 4); n++; }
    this.mesh.geometry.instanceCount = n; for (const a of [this.p, this.d, this.c]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true; } this.mesh.visible = n > 0;
  }
}

export class Sand {
  constructor(max = 340) { this.max = max; this.im = new THREE.InstancedMesh(new Geo().add(new THREE.IcosahedronGeometry(0.05, 0), { c: new THREE.Color(1, 1, 1), m: [0.95, 0, 0] }).build(), uber({ flat: true, grain: 0 }), max); this.im.setColorAt(0, new THREE.Color()); this.im.castShadow = true; this.im.frustumCulled = false; this.im.count = 0; this.list = []; this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); }
  burst(x, y, z, n, dir, colors, pow = 1) { for (let i = 0; i < n && this.list.length < this.max; i++) { const a = dir == null ? Math.random() * TAU : dir + (Math.random() - 0.5) * 1.5, s = (0.6 + Math.random() * 1.9) * pow; this.list.push({ x: x + (Math.random() - 0.5) * 0.3, y, z: z + (Math.random() - 0.5) * 0.3, vx: Math.cos(a) * s, vy: (2 + Math.random() * 2.6) * Math.sqrt(pow), vz: Math.sin(a) * s, s: 0.45 + Math.random() * 1.25, r: Math.random() * 9, t: 0, c: colors[(Math.random() * colors.length) | 0], life: 1.2 + Math.random() * 0.5 }); } }
  update(dt, ground) { const L = this.list; for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; p.t += dt; if (p.t > p.life) { L[i] = L.at(-1); L.pop(); continue; } p.vy -= 13 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const g = ground(p.x, p.z) + 0.02; if (p.y < g) { p.y = g; p.vy *= -0.2; p.vx *= 0.5; p.vz *= 0.5; } } L.forEach((p, i) => { const s = p.s * (1 - Math.pow(p.t / p.life, 4)); this.m.compose({ x: p.x, y: p.y, z: p.z }, this.q.setFromEuler(this.e.set(p.r + p.t * 6, p.r, 0)), { x: s, y: s, z: s }); this.im.setMatrixAt(i, this.m); this.im.setColorAt(i, p.c); }); this.im.count = L.length; this.im.instanceMatrix.needsUpdate = true; this.im.instanceColor.needsUpdate = true; this.im.visible = L.length > 0; }
}

// 宝石: 穴から飛び出し、船の船倉へ山になって積もる
const CAP = 260;
export class Jewels {
  constructor() {
    this.fly = []; this.count = 0; this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); const mat = uber({ grain: 0 }); this.r = rand(21);
    this.air = GEMS.map((d) => { const im = new THREE.InstancedMesh(d.g().build(), mat, 90); im.castShadow = true; im.frustumCulled = false; im.count = 0; return im; }); this.pile = this.air.map((a) => { const im = new THREE.InstancedMesh(a.geometry, mat, CAP); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.count = 0; return im; });
  }
  // 積もる順の場所: 下から少しずつ狭くなる山
  slot(i) { const r = rand(i * 7 + 5), k = Math.min(i / CAP, 1), lay = Math.pow(k, 0.8), R = 1 - lay * 0.72, a = r() * TAU, q = Math.sqrt(r()) * R; return { x: Math.cos(a) * q * 0.5, y: 0.03 + lay * 0.5 + r() * 0.05 - q * 0.08, z: Math.sin(a) * q * 0.31 }; }
  spawn(x, y, z, kind, delay = 0) { this.fly.push({ x, y, z, x0: x, y0: y, z0: z, kind, t: -delay, up: 0.62 + this.r() * 0.2, go: 0.75 + this.r() * 0.25, vx: (this.r() - 0.5) * 1.5, vz: (this.r() - 0.5) * 1.1, vy: 4.2 + this.r() * 1.6, r: this.r() * 9, n: -1 }); }
  update(dt, ship, onStart, onLand) {
    const n = GEMS.map(() => 0), T = new THREE.Vector3();
    for (let i = this.fly.length - 1; i >= 0; i--) {
      const f = this.fly[i], was = f.t; f.t += dt; if (f.t < 0) continue; if (was < 0 || (was === 0 && f.t > 0 && !f.on)) { if (!f.on) { f.on = 1; onStart(f); } }
      if (f.t < f.up) { f.vy -= 8.5 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.x0 = f.x; f.y0 = f.y; f.z0 = f.z; }
      else { if (f.n < 0) f.n = this.count + this.fly.filter((q) => q.n >= 0).length; const k = clamp((f.t - f.up) / f.go), e = k * k * (3 - 2 * k), s = this.slot(Math.min(f.n, CAP - 1)); T.set(s.x, s.y, s.z); ship.deck.localToWorld(T); f.x = lerp(f.x0, T.x, e); f.y = lerp(f.y0, T.y, e) + Math.sin(k * Math.PI) * 1.5; f.z = lerp(f.z0, T.z, e); if (k >= 1) { this.settle(f.kind); this.fly[i] = this.fly.at(-1); this.fly.pop(); onLand(f); continue; } }
    }
    for (const f of this.fly) { if (f.t < 0) continue; const k = f.kind; if (n[k] >= 90) continue; const s = (this.size || 2.5) * Math.min(1, f.t * 8) * (f.n < 0 ? 1 : 1 - 0.55 * clamp((f.t - f.up) / f.go)); this.m.compose({ x: f.x, y: f.y, z: f.z }, this.q.setFromEuler(this.e.set(f.r + f.t * 7, f.r + f.t * 5, 0)), { x: s, y: s, z: s }); this.air[k].setMatrixAt(n[k]++, this.m); }
    this.air.forEach((a, k) => { a.count = n[k]; a.visible = n[k] > 0; a.instanceMatrix.needsUpdate = true; });
  }
  settle(kind) { if (this.count < CAP) { const s = this.slot(this.count), r = rand(this.count + 99), im = this.pile[kind]; this.m.compose(s, this.q.setFromEuler(this.e.set(r() * 2.6, r() * 6, r() * 2.6)), { x: 1, y: 1, z: 1 }); im.setMatrixAt(im.count++, this.m); im.instanceMatrix.needsUpdate = true; } this.count++; }
  reset() { this.fly = []; this.count = 0; this.pile.forEach((p) => (p.count = 0)); }
}
