// 生き物：群れは 1 回の描画で GPU が泳がせ、海馬・亀・鱏・海月・鯨は 1 匹ずつ泳ぐ。触れると姫のまわりへ集まり、しばらくして帰る
import * as THREE from 'three';
import { U, COMMON } from './shaders.js';
import { damp, clamp, wrap } from './rig.js'; import { real as baked } from './geo.js';
const KIND = { anthias0: 'anthiasA', anthias1: 'anthiasB', anthias2: 'anthiasA', silver: 'silver', tang0: 'tangA', tang1: 'tangB', tang2: 'tangB', butter0: 'butterfly', butter1: 'butterflyB', angel0: 'angel', angel1: 'angelB', veil: 'veil', puff0: 'puffer', '蝶魚0': 'butterfly', '蝶魚1': 'butterflyB', '海馬金': 'seahorseG', '海馬藤': 'seahorseL', '鱏': 'manta', '亀': 'turtle', '海月1': 'jellyA', '海月4': 'jellyA', '海月': 'jellyB', '鯨母': 'whale', '鯨子': 'calf' };
const MOVE = { manta: 2, turtle: 3, jellyA: 4, jellyB: 4, whale: 5, calf: 5, seahorseG: 1, seahorseL: 1 };
export const kindOf = n => { let b = null; for (const k in KIND) if (n.startsWith(k) && (!b || k.length > b.length)) b = k; return b && KIND[b]; };
const ANIM = /* glsl */`
vec3 anim(vec3 p, float t, float sp){
#if MV == 0
 float k = clamp(.5 - p.z, 0., 1.4); p.x += sin(t*(5.5+sp*5.) + p.z*4.2)*k*k*.13; return p;
#elif MV == 1
 float k = clamp(.25 - p.y, 0., 1.); p.z += sin(t*1.7 + p.y*3.)*k*k*.22; p.x += sin(t*2.3 + p.y*5.)*.012; if(p.z < -.05 && p.y > .1 && p.y < .55) p.x += sin(t*19. + p.y*30.)*.012; return p;
#elif MV == 2
 float w = abs(p.x); p.y += sin(t*1.5 - w*1.5)*w*w*.42; return p;
#elif MV == 3
 float w = max(abs(p.x) - .28, 0.); p.y += sin(t*1.8 + (p.z > 0. ? 0. : 1.6) - w*1.2)*w*.42; p.z += cos(t*1.8 - w)*w*.16; return p;
#elif MV == 4
 float b = sin(t*1.9 - p.y*1.6); float e = smoothstep(-.8, .4, p.y); p.xz *= 1. + b*.11*e; p.y += b*.035*e; float q = clamp(.1 - p.y, 0., 1.); p.x += sin(t*1.2 + p.y*5.)*q*q*.18; p.z += cos(t*1.0 + p.y*4.3)*q*q*.18; return p;
#else
 float k = clamp(.35 - p.z, 0., 1.); p.y += sin(t*.75 + p.z*2.2)*k*k*.16; return p;
#endif
}`;
const FS = /* glsl */`precision highp float; varying vec4 vC; varying vec3 vW; varying vec3 vN; varying vec4 vP; varying float vF; uniform float uGl; ${COMMON}
void main(){ vec3 v = vW - uCam; float d = length(v); v /= d; vec3 n = normalize(vN); if(dot(n, v) > 0.) n = -n; float g = max(glowAt(vW), uGl*.8); vec3 o = grade(vC.rgb, clamp(vC.a*(.55 + .6*max(n.y, 0.)), 0., 1.), vW, g, .6, d); float nv = max(-dot(n, v), 0.); vec3 r = reflect(v, n); float s = max(dot(r, uSun), 0.); vec3 env = mix(vec3(.10,.20,.30), vec3(.46,.74,.88), smoothstep(-.3, .9, r.y))*mix(.35, 1., g); o += vP.x*(env*(.05 + .8*pow(1.-nv, 4.)) + vec3(1.,.94,.84)*(pow(s, 60.)*1.2 + pow(s, 10.)*.12)*g); o += vC.rgb*uGl*.55 + vec3(.30,.55,.62)*uGl*pow(1.-nv, 2.)*.5; o += vC.rgb*vP.w*(.6+.3*sin(uT*1.4+vW.x)); gl_FragColor = outc(fogit(o, v, d*FOGK, g)); }`;
function mat(mv, inst, fogk = 1) {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, defines: { MV: mv, FOGK: fogk.toFixed(2), ...(inst ? { INST: 1 } : {}) }, uniforms: { ...U, uGl: { value: 0 }, uC: { value: new THREE.Vector3() }, uR: { value: new THREE.Vector4(1, 1, 1, 6.28) }, uPh: { value: 0 }, uDir: { value: 1 }, uTh: { value: .5 }, uTl: { value: new THREE.Vector2() }, uTm: { value: 0 }, uSpd: { value: 0 } }, vertexShader: /* glsl */`attribute vec4 color; attribute vec4 _param; varying vec4 vC; varying vec3 vW; varying vec3 vN; varying vec4 vP; varying float vF; uniform float uT; uniform float uTm; uniform float uSpd;
 ${ANIM}
 #ifdef INST
 attribute vec4 aS; attribute vec4 aQ; uniform vec3 uFace; uniform vec3 uCam; uniform vec3 uC; uniform vec4 uR; uniform float uPh; uniform float uDir; uniform float uTh; uniform vec2 uTl;
 #endif
 void main(){ vC = vec4(color.rgb*color.rgb, color.a); vP = _param; vF = 1.;
 #ifdef INST
  float th = uPh + aS.x*uR.w + .10*sin(uT*.6*aQ.y + aQ.x); float k = 1. + aS.y*uTh; vec3 p = anim(position, uT*aQ.y + aQ.x, 0.)*aQ.z; float s = sin(th), c = cos(th); vec3 h = vec3(uC.x + s*uR.x*k, uC.y + aS.z*uR.z + sin(th*2. + aQ.x)*uR.z*.18, uC.z + c*uR.y*k); h.y += dot(h.xz - uC.xz, uTl); { vec3 e = uFace - uCam; float hl = max(length(e.xz), 1e-3); vec2 q = e.xz/hl, j = h.xz - uCam.xz; float t = dot(j, q)/hl, l = abs(j.x*q.y - j.y*q.x), R = .30 + aQ.z*.55, z = h.y - (uCam.y + e.y*clamp(t, 0., 1.)); h.y += (1. - smoothstep(R*.6, R*2.2, l))*smoothstep(-R*1.8, -R*.7, z)*(1. - smoothstep(.92, 1.06, t))*smoothstep(-.12, .02, t)*max(R - z, 0.); } vec3 f = normalize(vec3(c*uR.x, cos(th*2.+aQ.x)*uR.z*.30, -s*uR.y)*uDir + vec3(1e-4)); f.y += dot(f.xz, uTl); f.y += .10*sin(uT*.9*aQ.y+aQ.x*2.); f = normalize(f); vec3 x = normalize(cross(vec3(0.,1.,0.), f)); vec3 y = cross(f, x); vec4 w = vec4(h + x*p.x + y*p.y + f*p.z, 1.); vN = x*normal.x + y*normal.y + f*normal.z;
 #else
  vec4 w = modelMatrix*vec4(anim(position, uTm, uSpd), 1.); vN = normalize(mat3(modelMatrix)*normal);
 #endif
  vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`, fragmentShader: FS });
}
// 目と姫の顔のあいだに来た魚は、ふわりと上へよける（顔をかくさない）。v：位置、R：よける半径。動かした後の位置を v に書く
const CL = { e: new THREE.Vector3(), f: new THREE.Vector3(), d: new THREE.Vector3(), L: 1 }; const ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
function clearFace(v, R) { const dx = v.x - CL.e.x, dz = v.z - CL.e.z, h = Math.hypot(CL.d.x, CL.d.z) || 1e-3, ux = CL.d.x / h, uz = CL.d.z / h, t = (dx * ux + dz * uz) / h; if (t < -.2 || t > 1.25) return v; const l = Math.abs(dx * uz - dz * ux), q = v.y - (CL.e.y + CL.d.y * clamp(t, 0, 1)), k = (1 - ss(R * .6, R * 2.2, l)) * ss(-R * 1.8, -R * .7, q) * (1 - ss(.92, 1.06, t)) * ss(-.12, .02, t); if (k > 0 && q < R) v.y += k * (R - q); return v; }
const R01 = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
class School {
  constructor(it, geo, kind, n, o, lite) {
    this.it = it; this.id = it.id; this.n = n; this.kind = kind; const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.instanceCount = n; const S = new Float32Array(n * 4), Q = new Float32Array(n * 4); this.S = S;
    for (let i = 0; i < n; i++) { S[i * 4] = R01() - .5; const r = R01() + R01() - 1; S[i * 4 + 1] = r; S[i * 4 + 2] = (R01() + R01() - 1); const e = 1 - Math.pow(Math.abs(S[i * 4]) * 2, 2.2) * .7; S[i * 4 + 1] *= e; S[i * 4 + 2] *= e; Q[i * 4] = R01() * 6.28; Q[i * 4 + 1] = .8 + R01() * .5; Q[i * 4 + 2] = o.sc * (.8 + .4 * R01()); }
    g.setAttribute('aS', new THREE.InstancedBufferAttribute(S, 4)); g.setAttribute('aQ', new THREE.InstancedBufferAttribute(Q, 4)); this.m = mat(MOVE[kind] || 0, true, o.fogk || 1); this.o = new THREE.Mesh(g, this.m); this.o.frustumCulled = false; this.o.name = 'school:' + it.id; this.sc = o.sc; this.far = null; if (lite) { const l = new THREE.InstancedBufferGeometry(); l.index = lite.index; for (const k in lite.attributes) l.setAttribute(k, lite.attributes[k]); l.setAttribute('aS', g.attributes.aS); l.setAttribute('aQ', g.attributes.aQ); l.instanceCount = n; this.far = new THREE.Mesh(l, this.m); this.far.frustumCulled = false; this.far.name = 'school:' + it.id; this.far.visible = false; } this.ball = new THREE.Sphere();
    this.home = { c: new THREE.Vector3(...o.c), rx: o.rx, rz: o.rz, h: o.h, sp: o.sp, w: o.w, th: o.th ?? .35 }; this.cur = { ...this.home, c: this.home.c.clone(), tx: 0, tz: 0 }; this.ph = R01() * 6.28; this.dir = o.dir || 1; this.t = 0; this.fest = null; this.gl = 0; this.lag = new THREE.Vector3().copy(this.home.c);
  }
  at(i, out) { const S = this.S, a = this.cur, th = this.ph + S[i * 4] * a.sp, k = 1 + S[i * 4 + 1] * a.th; const x = Math.sin(th) * a.rx * k, z = Math.cos(th) * a.rz * k; return clearFace(out.set(a.c.x + x, a.c.y + S[i * 4 + 2] * a.h + x * a.tx + z * a.tz, a.c.z + z), .30 + this.sc * .55); }
  points(f) { const v = new THREE.Vector3(), n = Math.min(this.n, 28); for (let i = 0; i < n; i++) f(this.at(i, v), this.sc * .7); }
  react() { this.t = 9; this.gl = 1; }
  // 見えない群れは描かず、遠い群れは軽い形で描く
  lod(fr, eye) { const a = this.cur; this.ball.center.copy(a.c); this.ball.radius = Math.hypot(Math.max(a.rx, a.rz) * (1 + a.th), a.h * 1.4) + this.sc * 1.5 + Math.max(a.rx, a.rz) * Math.hypot(a.tx, a.tz); const on = fr.intersectsSphere(this.ball), near = Math.max(eye.distanceTo(a.c) - Math.max(a.rx, a.rz) * (1 + a.th), 0) < this.sc * 26; this.o.visible = on && (near || !this.far); if (this.far) this.far.visible = on && !near; }
  update(dt, T, pr) {
    const h = this.home, c = this.cur; let c1 = h.c, rx = h.rx, rz = h.rz, hh = h.h, sp = h.sp, w = h.w, th = h.th, r = .55; if (this.fest) { const f = this.fest; c1 = f.c; rx = rz = f.r; hh = f.h; sp = f.sp; w = f.w; th = .16; r = .8; } else if (this.t > 0) { this.t -= dt; const R = 1.5 + this.sc * 5; this.lag.set(pr.x, pr.y + 1.25 + this.sc * 1.2, pr.z); c1 = this.lag; rx = rz = R; hh = .35 + this.sc * 1.4; sp = 6.28; w = 1.5 / (1 + this.sc * 2); th = .22; r = 1.35; }
    const k = 1 - Math.exp(-r * dt); c.c.lerp(c1, k); c.rx += (rx - c.rx) * k; c.rz += (rz - c.rz) * k; c.h += (hh - c.h) * k; c.sp += (sp - c.sp) * k; c.w += (w - c.w) * k; c.th += (th - c.th) * k; const q = this.fest; c.tx += ((q ? q.tx : 0) - c.tx) * k; c.tz += ((q ? q.tz : 0) - c.tz) * k; this.m.uniforms.uTl.value.set(c.tx, c.tz); this.ph += c.w * this.dir * dt; this.gl = damp(this.gl, 0, .7, dt); const u = this.m.uniforms; u.uC.value.copy(c.c); u.uR.value.set(c.rx, c.rz, c.h, c.sp); u.uPh.value = this.ph; u.uDir.value = this.dir; u.uTh.value = c.th; u.uGl.value = this.gl;
  }
}
class Swimmer {
  constructor(id, geo, kind, p, sc, yaw, o = {}) { this.id = id; this.kind = kind; this.sc = sc; this.m = mat(MOVE[kind] || 0, false, o.fogk || 1); this.o = new THREE.Mesh(geo, this.m); this.o.name = 'swim:' + id; this.o.scale.setScalar(sc); this.home = new THREE.Vector3(...p); this.p = this.home.clone(); this.v = new THREE.Vector3(); this.yaw = yaw; this.pit = 0; this.ph = R01() * 6.28; this.t = 0; this.fest = null; this.gl = 0; this.tm = R01() * 9; this.tg = new THREE.Vector3(); this.lead = null; this.vis = 1; this.R = o.roam ?? sc * .9; this.fast = o.fast ?? 1; this.up = kind.startsWith('seahorse') || kind.startsWith('jelly'); this.turn = 1; this.hd = !!o.hidden; if (this.hd) { this.vis = 0; this.o.visible = false; } this.o.frustumCulled = kind !== 'whale'; }
  points(f) { if (this.vis > .3) f(_v.set(this.p.x, this.o.position.y + (this.kind.startsWith('seahorse') ? this.sc * .35 : 0), this.p.z), this.sc * .55); }
  react() { this.t = this.kind === 'whale' || this.kind === 'calf' ? 11 : 8.5; this.gl = 1; this.turn = 1; }
  update(dt, T, pr, W) {
    const t = this.tg, big = this.kind === 'whale' || this.kind === 'calf', s = this.sc; this.ph += dt * .5; let acc = 1.4, vmax = .55 + s * .5;
    if (this.fest) { const f = this.fest, a = f.a + f.w * T; t.set(f.c.x + Math.sin(a) * f.r, f.c.y + f.h + Math.sin(T * .9 + f.a * 3) * f.dy, f.c.z + Math.cos(a) * f.r); acc = 3.0; vmax = 5 + s * 2; }
    else if (this.lead) { t.copy(this.lead); t.x += Math.sin(T * 1.6 + this.ph) * .28; t.z += Math.cos(T * 1.3 + this.ph) * .28; t.y += Math.sin(T * 1.9 + this.ph) * .12; acc = 2.2; vmax = 3.6; }
    else if (this.t > 0) { this.t -= dt; if (big) { const a = this.ph * 1.2; t.set(this.home.x * .55 + Math.sin(a) * s * 1.2, this.home.y * .80, this.home.z * .72 + Math.cos(a) * s * 1.2); acc = .5; vmax = 9; } else if (this.kind === 'manta' || this.kind === 'turtle') { const a = T * .75, r = 2.2 + s * 1.5; t.set(pr.x + Math.sin(a) * r, pr.y + 1.9 + s * .5, pr.z + Math.cos(a) * r); acc = 1.3; vmax = 6; } else if (this.kind.startsWith('jelly')) { t.copy(this.home); t.y += 2.0 * Math.sin(Math.min(1, (8.5 - this.t) / 3) * 3.14); acc = 1; } else { const a = T * 1.5 + this.ph, r = .85 + s * .8; t.set(pr.x + Math.sin(a) * r, pr.y + .75 + s * .4 + .25 * Math.sin(T * 1.1 + this.ph), pr.z + Math.cos(a) * r); acc = 2.6; vmax = 3.4; } }
    else { const a = this.ph * (big ? .10 : .55) + this.home.x, R = this.R; t.set(this.home.x + Math.sin(a) * R, this.home.y + Math.sin(a * 1.7) * Math.min(R * .25, 1.2), this.home.z + Math.cos(a) * R); acc = big ? .3 : 1; }
    t.sub(this.p); const d = t.length(); const want = Math.min(vmax, d * acc * 1.25); if (d > 1e-4) t.multiplyScalar(want / d); this.v.lerp(t, 1 - Math.exp(-(acc + .8) * dt)); this.p.addScaledVector(this.v, dt); if (W && !big && s < 1.3) { const g = W.top(this.p.x, this.p.z) + s * .32; if (this.p.y < g) this.p.y = g; W.pushOut(this.p, s * .3); }
    if (!big) { const ex = this.p.x - pr.x, ez = this.p.z - pr.z, e = Math.hypot(ex, ez) || 1, R = (this.p.y - pr.y < .9 ? .62 : .34) + Math.min(s, 1) * .22; if (e < R && this.p.y > pr.y - .4 && this.p.y < pr.y + 1.75) { const k = (R - e) * Math.min(1, 9 * dt); this.p.x += ex / e * k; this.p.z += ez / e * k; } }
    const sp = Math.hypot(this.v.x, this.v.z); let ty = this.yaw; if (sp > .05 * (1 + s)) ty = Math.atan2(this.v.x, this.v.z); this.yaw = wrap(this.yaw + clamp(wrap(ty - this.yaw) * (big ? .6 : 3), -3.2, 3.2) * dt); this.pit = damp(this.pit, clamp(-this.v.y / (sp + .6) * (this.up ? .25 : .9), -.7, .7), 2, dt); this.gl = damp(this.gl, 0, .6, dt); this.tm += dt * (1 + Math.min(sp, 3) * .5); this.vis = damp(this.vis, this.hd && !this.fest ? 0 : 1, 2, dt); this.o.visible = this.vis > .02;
    this.o.position.copy(this.p); if (!big && s < 2.4) clearFace(this.o.position, .30 + s * .45); if (this.kind === 'manta' || this.kind === 'turtle') { const e = Math.atan2(pr.x - this.p.x, pr.z - this.p.z); this.rol = damp(this.rol || 0, -Math.sin(e - this.yaw) * (this.kind === 'manta' ? .62 : .35) * clamp((this.p.y - pr.y) / 5, 0, 1), 1.5, dt); } this.o.rotation.set(this.pit, this.yaw, this.rol || 0, 'YXZ'); this.o.scale.setScalar(s * this.vis); const u = this.m.uniforms; u.uTm.value = this.tm; u.uGl.value = this.gl; u.uSpd.value = Math.min(1, sp / 3);
  }
}
const _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _f = new THREE.Frustum();
// 見た目の頭数の上限（遠い群れは間引く。CONVERSION.md に記録）
const CAP = { silver: 170, anthiasA: 110, anthiasB: 110, tangA: 25, tangB: 25 };
export class Creatures {
  constructor(items, gltf, world) {
    this.g = new THREE.Group(); this.g.name = 'creatures'; this.L = []; this.w = world; this.by = new Map(); const geo = k => { const o = gltf.getObjectByName('cr_' + k); return o && baked(o); }; const cache = {}; const G = k => cache[k] || (cache[k] = geo(k));
    const ind = new Set(items.filter(i => i.id.includes('#')).map(i => i.id)); let sd = 1;
    for (const it of items) {
      if (it.type !== 'creature') continue; const nm = it.id.split('/')[1]; if (!nm || !it.id.startsWith('s6/')) continue; const k = kindOf(nm); if (!k || !G(k)) continue;
      if (it.id.includes('#')) { const m = it.member; this.add(new Swimmer(it.id, G(k), k, m.slice(0, 3), m[4], m[3], ROAM(k, m[4]))); continue; }
      const M = it.members; if (M) { M.forEach((m, i) => { if (!ind.has(it.id + '#' + i)) this.add(new Swimmer(it.id, G(k), k, m.slice(0, 3), m[4], m[3], { ...ROAM(k, m[4]), hidden: !it.interact })); }); continue; }
      const a = it.spread.min, b = it.spread.max, n = Math.min(it.count, CAP[k] || 60), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; let rx = (b[0] - a[0]) * .36, rz = (b[2] - a[2]) * .36, h = (b[1] - a[1]) * .42; const sc = it.size; if (k === 'silver') { c[0] = 6 + sd * 7; c[1] = 15 + sd * 7; c[2] = -58 - sd * 22; rx = 13 + sd * 3; rz = 11 + sd * 2; h = 1.5; } else h = Math.min(h, k.startsWith('anthias') ? .95 : 1.4); this.add(new School(it, G(k), k, n, { c, rx, rz, h, sc, sp: k === 'silver' ? 2.3 : k.startsWith('anthias') ? 1.9 : 1.5, th: k === 'silver' ? .11 : .16, w: (k === 'silver' ? 1.5 : .9) / Math.max(rx, 3), dir: sd % 2 ? 1 : -1, fogk: 1 }, G(k + '_l'))); sd++;
    }
    // 祝祭の時に母貝から生まれる小さな海馬
    this.baby = []; for (let i = 0; i < 14; i++) { const k = i % 2 ? 'seahorseG' : 'seahorseL'; if (!G(k)) break; const s = new Swimmer('baby' + i, G(k), k, [0, -5, 0], .26 + .05 * (i % 3), 0, { hidden: true }); this.baby.push(s); this.L.push(s); this.g.add(s.o); }
    this.pair = this.L.filter(s => s.kind && s.kind.startsWith('seahorse') && !s.hd && !s.id.startsWith('baby')).slice(0, 2);
  }
  lod(cam) { _m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); _f.setFromProjectionMatrix(_m); for (const s of this.L) if (s.lod) s.lod(_f, cam.position); }
  add(s) { this.L.push(s); this.g.add(s.o); if (s.far) this.g.add(s.far); const a = this.by.get(s.id) || []; a.push(s); this.by.set(s.id, a); }
  react(id) { const a = this.by.get(id); if (!a) return false; a.forEach(s => s.react()); return true; }
  each(id, f) { (this.by.get(id) || []).forEach(s => s.points(f)); }
  guide(p) { this.pair.forEach((s, i) => { s.lead = p ? (s.lead || new THREE.Vector3()).copy(p).add(_v.set(i ? .5 : -.5, .35 + i * .25, 0)) : null; }); }
  // 祝祭：海馬は母貝を低く、小さな海馬は渦を巻いてのぼり、魚の群れは姫の頭より上を大きな輪で回る（姫を隠さない高さ。奥ほど高く傾けて、宮殿への眺めもふさがない）
  fest(on, c, pr, dir) {
    const L = this.L, W = L.filter(s => s instanceof Swimmer), hs = W.filter(s => s.kind.startsWith('seahorse') && !s.id.startsWith('baby')); if (on) this.fc = new THREE.Vector3((c.x + pr.x) / 2 - dir.x * 1.5, pr.y, (c.z + pr.z) / 2 - dir.z * 1.5); const f = this.fc || c;
    hs.forEach((s, i) => { s.lead = null; s.fest = on ? { c, a: i / hs.length * 6.283, w: .62, r: 1.75, h: 1.30, dy: .22 } : null; });
    this.baby.forEach((s, i) => { if (on) s.p.copy(c); s.fest = on ? { c, a: i / this.baby.length * 12.566, w: -.95, r: .75 + .055 * i, h: .85 + .16 * i, dy: .10 } : null; });
    let q = 0, sv = 0; for (const s of L) if (s instanceof School) { const pk = s.kind.startsWith('anthias') || (s.kind === 'silver' && sv++ === 0) || s.kind === 'tangA'; const r = 3.1 + q * .46; s.fest = on && pk ? { c: f.clone().setY(f.y + 3.0 + q * .24 + r * .30), r, h: .20 + s.sc * .5, w: (q % 2 ? 1.25 : 1.5) / r * 1.35, sp: s.kind === 'tangA' ? 6.28 : 3.4, tx: -dir.x * .30, tz: -dir.z * .30 } : null; if (pk) q++; }
    W.filter(s => !/whale|calf|jelly|manta|seahorse/.test(s.kind)).forEach((s, i) => { s.fest = on ? { c: f, a: i * 2.4, w: .42, r: 2.7 + .16 * (i % 6), h: 3.0 + .22 * (i % 5), dy: .14 } : null; }); W.filter(s => s.kind === 'manta').forEach((s, i) => { s.fest = on ? { c: f, a: i * 2.1, w: .28, r: 9 + i * 2.5, h: 7 + i * 1.7, dy: .8 } : null; });
  }
  update(dt, T, pr, eye) { CL.e.copy(eye); CL.f.set(pr.x, pr.y + 1.42, pr.z); CL.d.copy(CL.f).sub(eye); U.uFace.value.copy(CL.f); for (const s of this.L) s.update(dt, T, pr, this.w); }
}
function ROAM(k, s) { return k === 'whale' ? { roam: 26 } : k === 'calf' ? { roam: 17 } : k === 'manta' ? { roam: 11 } : k === 'turtle' ? { roam: 3.2 } : k.startsWith('jelly') ? { roam: .8 } : k.startsWith('seahorse') ? { roam: .35 } : { roam: Math.max(.35, s * 1.6) }; }
