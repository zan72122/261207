// 光の粒・葉・花びら・しずく・種など（一枚の絵を持たない、計算で描く小さな四角）と、その場に浮かぶ灯り
import * as THREE from 'three';
import { U, program } from '../engine/shading.js';
const ADDB = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
// 種類: 0 光 1 きらめき 2 葉 3 花びら 4 しずく 5 羽根 6 種 7 地面の輪 8 泡 9 音の波
export const MOTE = 0, SPARK = 1, LEAF = 2, PETAL = 3, DROP = 4, FEATHER = 5, SEED = 6, RING = 7, BUBBLE = 8, NOTE = 9;
const VS = /* glsl */`in vec3 position; in vec4 iA, iB, iC; uniform mat4 viewMatrix, projectionMatrix; out vec2 vU; out vec3 vP, vN, vL3; out vec4 vB; flat out float vK;
void main(){ vK = iC.x; vB = iB; vec3 r = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), u = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); vec2 q = position.xy; vU = q; float a = iC.y, c = cos(a), s = sin(a); vec3 n = cross(r, u);
  if (vK > 1.5 && vK < 3.5 || vK > 4.5 && vK < 5.5) { float b = iC.z; vec3 ax = normalize(vec3(sin(a * 1.3), .4 + .6 * cos(b), cos(a * .7))), t = normalize(cross(ax, vec3(.3, .9, .2))), w = cross(ax, t); r = t * cos(b) + w * sin(b); u = ax; n = cross(r, u); } else if (vK > 6.5 && vK < 7.5) { r = vec3(1., 0., 0.); u = vec3(0., 0., -1.); n = vec3(0., 1., 0.); } else q = vec2(c * q.x - s * q.y, s * q.x + c * q.y);
  float nk = vK < 1.5 ? smoothstep(.4, 2.6, distance(uCam, iA.xyz)) : 1.; vB.a *= mix(.12, 1., nk); /* 目の前の粒は小さく薄く */ vP = iA.xyz + (r * q.x + u * q.y) * iA.w * mix(.35, 1., nk); vN = n; vL3 = vK > 1.5 && vK < 6.5 ? probe(iA.xyz, vec3(0., 1., 0.)) : vec3(0.); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); if (vK < 1.5) gl_Position.z -= .0006 * gl_Position.w; }`;
const FS = /* glsl */`in vec2 vU; in vec3 vP, vN, vL3; in vec4 vB; flat in float vK; out vec4 outC;
void main(){ float r = length(vU); vec3 c = vB.rgb; float a = vB.a;
  if (vK < .5) { float g = exp(-r * r * 9.) + .35 * exp(-r * r * 60.); g *= smoothstep(1., .7, r); outC = vec4(c * g * a, 0.); return; }
  if (vK < 1.5) { vec2 q = abs(vU); float st = exp(-q.x * 26.) * exp(-q.y * 3.2) + exp(-q.y * 26.) * exp(-q.x * 3.2); float g = st * smoothstep(1., .2, r) + exp(-r * r * 30.) * 1.2; outC = vec4(c * g * a, 0.); return; }
  if (vK > 6.5 && vK < 7.5) { float g = exp(-pow((r - .78) * 9., 2.)) + .25 * smoothstep(.8, .0, r); outC = vec4(c * g * a * smoothstep(1., .92, r), 0.); return; }
  if (vK > 7.5 && vK < 8.5) { float g = smoothstep(1., .94, r); float e = pow(r, 5.); vec3 ir = .5 + .5 * cos(6.283 * (r * 1.4 + vU.y * .4 + vec3(0., .33, .67))); vec2 h = vU - vec2(-.35, .42); outC = vec4((uSky * mix(vec3(.6), ir, .6) * e * .7 + uSunCol * exp(-dot(h, h) * 60.) * .4) * g * a, e * .25 * g * a); return; }
  if (vK > 8.5) { float g = exp(-pow((r - .8) * 14., 2.)); outC = vec4(c * g * a, 0.); return; }
  if (vK > 3.5 && vK < 4.5) { float g = smoothstep(1., .75, r); vec2 h = vU - vec2(-.3, .35); float f = pow(r, 3.); outC = vec4((c * .25 + uSky * (.15 + .7 * f) + uSunCol * (exp(-dot(h, h) * 40.) * .5 + .08)) * g * a, g * a * .55); return; }
  float m = 0.; vec3 N = normalize(vN); vec3 V = normalize(uCam - vP); if (dot(N, V) < 0.) N = -N; float v = vU.y * .5 + .5, tr = .5;
  if (vK < 2.5) { float w = .55 * sin(v * 3.1416) * (1.15 - .5 * v); m = smoothstep(w, w - .08, abs(vU.x)); c *= .75 + .4 * smoothstep(.0, .06, abs(vU.x)); }
  else if (vK < 3.5) { float w = .62 * pow(sin(min(v * 1.35 + .05, 1.) * 1.5708), .8) * sqrt(max(1. - pow(max(v - .74, 0.) / .26, 2.), 0.)); m = smoothstep(w, w - .08, abs(vU.x)); c *= .8 + .25 * v; }
  else if (vK < 5.5) { float w = .22 * pow(sin(clamp(v, 0., 1.) * 3.1416), .6) * (1.2 - .5 * v); float x = vU.x - .12 * sin(v * 3.); m = smoothstep(w, w - .07, abs(x)); c *= .82 + .18 * smoothstep(0., .03, abs(x)); }
  else { m = smoothstep(1., .8, length(vU * vec2(1., .72))); c *= .7 + .5 * (vU.y * .5 + .5); tr = 0.; }
  if (m < .02) discard; float nl = max(dot(N, uSunDir), 0.) + max(-dot(N, uSunDir), 0.) * tr; vec3 sun = sunAt(vP, vec3(0., 1., 0.)); vec3 L = c * (vL3.r * uSky + vL3.g * uBounce + vL3.b * uLamp + sun * (nl * .8 + .15)); outC = vec4(L * m * a, m * a); }`;

const quad = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
export class Fx {
  constructor(R, cap = 1100) {
    this.cap = cap; this.n = 0; const f = () => new Float32Array(cap); this.x = f(); this.y = f(); this.z = f(); this.vx = f(); this.vy = f(); this.vz = f(); this.s = f(); this.k = f(); this.r = f(); this.g = f(); this.b = f(); this.a = f(); this.t = f(); this.life = f(); this.grav = f(); this.drag = f(); this.rot = f(); this.spin = f(); this.floor = f(); this.swirl = f(); this.count = 0;
    const g = this.geo = quad(); this.at = ['iA', 'iB', 'iC'].map((k) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); return b; }); g.instanceCount = 0; const m = this.mesh = new THREE.Mesh(g, program(VS, FS, { probe: true, side: THREE.DoubleSide, ...ADDB })); m.frustumCulled = false; m.renderOrder = 80; R.scene.add(m);
  }
  add(k, p, o = {}) {
    let i = this.n < this.cap ? this.n++ : (Math.random() * this.cap) | 0; this.count++; const j = o.jit ?? 0, R = () => (Math.random() * 2 - 1); this.k[i] = k; this.x[i] = p.x + R() * j; this.y[i] = p.y + R() * j; this.z[i] = p.z + R() * j; const v = o.v, sp = o.sp ?? 0; this.vx[i] = (v ? v.x : 0) + R() * sp; this.vy[i] = (v ? v.y : 0) + R() * sp; this.vz[i] = (v ? v.z : 0) + R() * sp; this.s[i] = (o.s ?? .05) * (1 + R() * (o.sj ?? .35)); const c = o.c ?? [3, 2.1, 1]; const br = 1 + R() * (o.cj ?? .15); this.r[i] = c[0] * br; this.g[i] = c[1] * br; this.b[i] = c[2] * br; this.a[i] = o.a ?? 1; this.t[i] = -(o.delay ?? 0); this.life[i] = (o.life ?? 1.5) * (1 + R() * .25); this.grav[i] = o.g ?? 0; this.drag[i] = o.drag ?? 1; this.rot[i] = Math.random() * 6.28; this.spin[i] = R() * (o.spin ?? 1); this.floor[i] = o.floor ?? -1e9; this.swirl[i] = o.swirl ?? 0; return i;
  }
  burst(k, p, n, o = {}) { for (let i = 0; i < n; i++) this.add(k, p, o); }
  _copy(a, b) { for (const n of ['x', 'y', 'z', 'vx', 'vy', 'vz', 's', 'k', 'r', 'g', 'b', 'a', 't', 'life', 'grav', 'drag', 'rot', 'spin', 'floor', 'swirl']) this[n][a] = this[n][b]; }
  update(dt) {
    const [A, B, C] = this.at.map((q) => q.array); let m = 0; for (let i = 0; i < this.n; i++) {
      this.t[i] += dt; if (this.t[i] >= this.life[i]) { this._copy(i, --this.n); i--; continue; } if (this.t[i] < 0) continue; const d = Math.exp(-this.drag[i] * dt), k = this.k[i]; let vx = this.vx[i] * d, vy = this.vy[i] * d - this.grav[i] * dt, vz = this.vz[i] * d; const w = this.swirl[i]; if (w) { const a = this.t[i] * 3 + this.rot[i]; vx += Math.sin(a) * w * dt; vz += Math.cos(a * 1.1) * w * dt; vy += Math.sin(a * .7) * w * .5 * dt; } this.vx[i] = vx; this.vy[i] = vy; this.vz[i] = vz; this.x[i] += vx * dt; this.y[i] += vy * dt; this.z[i] += vz * dt; let sp = this.spin[i]; if (this.y[i] < this.floor[i]) { this.y[i] = this.floor[i]; this.vx[i] *= .2; this.vz[i] *= .2; this.vy[i] = 0; sp = 0; } this.rot[i] += sp * dt; const u = this.t[i] / this.life[i]; let a = this.a[i] * Math.min(1, u * 8) * Math.min(1, (1 - u) * 3), s = this.s[i]; if (k === 7 || k === 9) { s *= .25 + .75 * Math.sqrt(u); a = this.a[i] * (1 - u) * (1 - u); } if (k < 2) s *= .6 + .4 * Math.sin(u * 3.14); const q = m++ * 4; A[q] = this.x[i]; A[q + 1] = this.y[i]; A[q + 2] = this.z[i]; A[q + 3] = s; B[q] = this.r[i]; B[q + 1] = this.g[i]; B[q + 2] = this.b[i]; B[q + 3] = a; C[q] = k; C[q + 1] = this.rot[i]; C[q + 2] = this.rot[i] * 1.7; C[q + 3] = u;
    } this.geo.instanceCount = m; this.mesh.visible = m > 0; for (const q of this.at) { q.clearUpdateRanges(); q.addUpdateRange(0, m * 4); q.needsUpdate = true; }
  }
}
// ずっとそこにある灯り（ほたる・星・眠る本の光）。set で毎フレーム動かせる
export class Glows {
  constructor(R, cap = 220) { this.n = 0; this.cap = cap; const g = this.geo = quad(); this.at = ['iA', 'iB', 'iC'].map((k) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); return b; }); const m = this.mesh = new THREE.Mesh(g, program(VS, FS, { probe: true, side: THREE.DoubleSide, ...ADDB })); m.frustumCulled = false; m.renderOrder = 78; R.scene.add(m); }
  add(k = 0) { const i = this.n++; this.at[2].array[i * 4] = k; this.geo.instanceCount = this.n; return i; }
  set(i, x, y, z, s, r, g, b, a = 1, rot = 0) { const [A, B, C] = this.at, q = i * 4; A.array[q] = x; A.array[q + 1] = y; A.array[q + 2] = z; A.array[q + 3] = s; B.array[q] = r; B.array[q + 1] = g; B.array[q + 2] = b; B.array[q + 3] = a; C.array[q + 1] = rot; }
  commit() { for (const q of this.at) q.needsUpdate = true; }
}
void U;
