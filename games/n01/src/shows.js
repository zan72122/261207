// 山場の出し物。凧の絵によって、夕日の大きな輪の中で起きることが変わる。
// 0 にこにこ＝空のくじら / 1 たこ＝シャボン玉と赤ちゃんだこ / 2 ながれぼし＝星をつないで星座 / 3 こい＝りゅうに変身 / 4 ロケット＝花火とひよこ
import * as THREE from 'three';
import { clamp, damp, lch, mix, sat, smooth, PI, TAU } from './util.js';
import { air, softMat } from './kit.js';
import { RAIN } from './kite.js';
import { chickGeo, dragonHeadGeo, legGeo, octoGeo, rocketGeo, starGeo, tuftGeo, whaleGeo } from './props.js';
const V3 = THREE.Vector3, Qt = THREE.Quaternion, M4 = THREE.Matrix4, UP = new V3(0, 1, 0), ONE = new V3(1, 1, 1), rnd = (a, b) => a + Math.random() * (b - a), m4 = new M4(), q4 = new Qt(), s3 = new V3(), P3 = new V3();
const PASTEL = [20, 60, 95, 145, 195, 235, 285, 335].map(h => lch(.84, .12, h)), glow = (c, k) => c.map(v => v * k);

// ---- 輪と、山場の最後に鳥の光でえがく形 ----
const FORM = [
  a => { const t = PI / 2 - a, s = Math.sin(t); return [s * s * s * 1.06, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 15.4 + .1]; },          // ハート
  a => { const r = .8 + .26 * Math.cos(8 * a); return [Math.cos(a) * r, Math.sin(a) * r]; },                                                                                        // 8まいの花
  a => { const w = TAU / 5, u = ((a - PI / 2) % w + w) % w, v = Math.min(u, w - u), A = 1.1, B = .48, h = w / 2, r = A * B * Math.sin(h) / (A * Math.sin(v) + B * Math.sin(h - v)); return [Math.cos(a) * r, Math.sin(a) * r]; }, // 星
  (a, lag, t) => { const r = .86 + .13 * Math.sin(5 * a + t * 1.2); return [Math.cos(a) * r, Math.sin(a) * r]; },                                                                     // うねる輪
  a => [Math.sin(a) * 1.2, Math.sin(2 * a) * .72 - .08],                                                                                                                             // 横向きの8の字
];
export function ringAt(C, lag, lane, o = new V3()) {
  const a = C.a - lag, R = C.r + lane, x = Math.cos(a) * R, y = Math.sin(a) * R; o.set(x, y, -y * .42); if (C.form > .001) { const f = FORM[C.kind || 0](a, lag, C.t || 0), S = 9 * (1 + lane / 11); o.x = mix(o.x, f[0] * S, C.form); o.y = mix(o.y, f[1] * S - 1.1, C.form); o.z = mix(o.z, -f[1] * S * .15, C.form); } return o.add(C.p);
}
// 鳥の光の色と、輪の太さ
export const PAINT = [
  u => lch(.8, .165, 20 + u * 345), u => lch(.88, .11, 170 + 190 * (.5 - .5 * Math.cos(u * TAU * 2))), u => lch(.9 - .08 * Math.sin(u * TAU) ** 2, .13, 95 - 40 * Math.sin(u * TAU)), u => lch(.82, .17, 30 + 60 * (.5 - .5 * Math.cos(u * TAU))), u => lch(.82, .18, [25, 60, 140, 235, 330][Math.floor(u * 25) % 5]),
];
export const LANE = [1, 1, 1, 0, 1], RING = [8.6, 8.6, 8.6, 7.5, 8.6], DUSK = [0, 0, .5, .1, .62];

// 同じ形をたくさん出す入れ物
class Pool {
  constructor(scene, geo, mat, n, order = 0) { this.n = n; this.m = new THREE.InstancedMesh(geo, mat, n); this.m.frustumCulled = false; this.m.renderOrder = order; this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.m.count = 0; for (let i = 0; i < n; i++) this.m.setColorAt(i, new THREE.Color(1, 1, 1)); scene.add(this.m); this.k = 0; }
  begin() { this.k = 0; }
  put(p, q, s, c) { if (this.k >= this.n) return; this.m.setMatrixAt(this.k, m4.compose(p, q, typeof s === 'number' ? s3.set(s, s, s) : s)); if (c) { const a = this.m.instanceColor.array, o = this.k * 3; a[o] = c[0]; a[o + 1] = c[1]; a[o + 2] = c[2]; } this.k++; }
  end() { this.m.count = this.k; this.m.instanceMatrix.needsUpdate = this.m.instanceColor.needsUpdate = true; this.m.visible = this.k > 0; }
}
// 夕日を背にしても顔が見えるように、少しだけ明るさを足した布の質感
const fillMat = (shared, fill, rim = 1.4) => { const m = softMat(shared, { rim }), o = m.onBeforeCompile; m.onBeforeCompile = s => { o(s); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight+=diffuseColor.rgb*${fill.toFixed(2)};\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'fill' + fill + rim; return m; };
const look = (fx, fy, fz, o = new Qt(), up = UP) => { const F = new V3(fx, fy, fz).normalize(), X = new V3().crossVectors(up, F).normalize(), Y = new V3().crossVectors(F, X); return o.setFromRotationMatrix(m4.makeBasis(X, Y, F)); };

export class Shows {
  constructor(scene, env) {
    Object.assign(this, env); this.scene = scene; this.i = -1; this.on = 0; this.t = 0; this.auto = 0; const sh = this.shared, F = (f, r) => fillMat(sh, f, r); this.tm = 0;
    // くじら：尾をゆっくり上下にふる
    const wm = F(.34), wo = wm.onBeforeCompile; wm.onBeforeCompile = s => { wo(s); s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n { float k=max(0.,-transformed.z-.2); float ph=uTime*2.6+instanceMatrix[3].x*.05; transformed.y+=sin(ph)*k*k*.09; float fn=max(0.,abs(transformed.x)-1.); transformed.y+=sin(ph*.8+1.)*fn*fn*.9; }'); }; wm.customProgramCacheKey = () => 'whale';
    this.whale = new Pool(scene, whaleGeo(), wm, 3); this.octo = new Pool(scene, octoGeo(), F(.42), 26); this.star = new Pool(scene, starGeo(), F(.85, 1), 18); this.rocket = new Pool(scene, rocketGeo(), F(.4), 10); this.chick = new Pool(scene, chickGeo(), F(.42), 10); this.chick.m.material.side = THREE.DoubleSide;
    this.head = new Pool(scene, dragonHeadGeo(), F(.4), 1); this.tuft = new Pool(scene, tuftGeo(), F(.42), 48); this.leg = new Pool(scene, legGeo(), F(.36), 4);
    this.pearl = new Pool(scene, new THREE.SphereGeometry(.46, 24, 16), new THREE.ShaderMaterial({ vertexShader: 'varying vec3 n; void main(){ n=normalize(mat3(viewMatrix)*mat3(instanceMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 n; void main(){ vec3 m=normalize(n); float l=smoothstep(-.7,.9,m.y*.75-m.x*.3+m.z*.25); vec3 c=mix(vec3(.86,.2,.13),vec3(1.,.44,.12),smoothstep(0.,.45,l)); c=mix(c,vec3(1.12,.68,.3),smoothstep(.4,1.,l)); c+=vec3(.8,.18,.35)*pow(1.-m.z,2.5)*.6; c+=vec3(1.4)*smoothstep(.93,.965,dot(m,normalize(vec3(-.42,.55,.72)))); gl_FragColor=vec4(c,1.); }' }), 12); const lg = new THREE.PlaneGeometry(1, 1); this.link = new Pool(scene, lg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation, side: THREE.DoubleSide, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; void main(){ float y=abs(u.y*2.-1.); float a=pow(1.-y,2.5)*.9; gl_FragColor=vec4(vec3(1.7,1.35,.6)*a,a*.75); }' }), 18, 6);
    this.bub = this.bubbles(scene, 34); this.body = this.dragonBody(scene); this.list = []; this.babies = []; this.hist = []; this.bl = 0; this.flash = []; this.hide = 0; this.clear();
  }
  clear() { this.list = []; this.babies = []; this.meteors?.forEach(m => this.lines.end(m.tr)); this.meteors = []; this.chicks = []; this.pearls = []; this.stars = []; this.hist = []; this.bl = 0; this.flash = []; this.grow = 0; }
  start(i) { this.clear(); this.i = i; this.on = 1; this.t = 0; this.auto = 1.2; this.count = 0; this.done = false; this.boom = 0; if (i === 0) { this.list = [0, 1, 2].map(k => ({ k, s: [5.0, 2.7, 2.3][k], t: -1, d: 1, roll: 0, x: 0, z: 0 })); } if (i === 1) for (let k = 0; k < 16; k++) this.blow(new V3(this.C.p.x + rnd(-13, 13), this.C.p.y + rnd(-21, -10), this.C.p.z + rnd(-5, 4)), rnd(.8, 1.55), k % 2 === 0); }
  end() { if (this.i === 3) this.unveil(); this.on = 0; this.t2 = 0; this.babies.forEach(b => { b.free = true; }); }
  get busy() { return this.on || this.tm > 0; }

  // さわった所に起きること。p は輪の少し手前の点
  tap(p, by) {
    const { fx, sound } = this; this.count++; this.auto = Math.max(this.auto, 1.4); switch (this.i) {
      case 0: { const w = this.list.find(w => w.t >= 0 && w.p && this.project(w.p) && Math.hypot(this.q.x - by.x, (this.q.y - by.y) * 1.3) < 2.4 * w.s * this.q.ppu); this.bloomAt(p); if (w && w.roll <= 0) { w.roll = TAU; this.spout(w); sound.whale(w.k); } else if (this.list.every(w => w.t < 0)) this.leap(); return; }
      case 1: { const b = this.list.filter(b => !b.pop && this.project(b.p) && Math.hypot(this.q.x - by.x, this.q.y - by.y) < Math.max(34 * by.u, b.r * 1.15 * this.q.ppu)).sort((a, c) => c.p.z - a.p.z)[0]; if (b) this.burst(b); else { const n = this.blow(p, rnd(.9, 1.5), Math.random() < .55); n.g = 0; fx.spark(p, 8, 2, .4, [1.4, 1.6, 1.9]); sound.pop(2, .07); } return; }
      case 2: { const s = this.stars.find(s => s.g > .5 && this.project(s.p) && Math.hypot(this.q.x - by.x, this.q.y - by.y) < Math.max(40 * by.u, s.s * this.q.ppu)); if (s) { s.spin = TAU; s.hop = 1; fx.spark(s.p, 16, 4, .7, [2, 1.7, .8]); sound.spark(s.n % 4); } else { fx.spark(p, 6, 1.6, .4, [2, 1.8, 1]); this.wish(p); } return; }
      case 3: { this.drop(p); return; }
      default: { fx.ring(p, 2, [1.6, 1.4, 1]); const c = this.chicks.find(c => this.project(c.p) && Math.hypot(this.q.x - by.x, this.q.y - by.y) < Math.max(44 * by.u, c.s * 1.1 * this.q.ppu)); if (c) { c.hop = 1; c.v.y = 3; sound.piyo(); fx.spark(c.p, 10, 2.4, .5); return; } this.launch(p); }
    }
  }
  project(p) { this.q = this.proj(p); return this.q.d > 1; }
  // 輪が形に変わる瞬間（2回）
  bloom(k) {
    const { fx, C } = this; if (this.i === 0) { this.list.forEach((w, j) => { if (w.t < 0) this.leapOne(w, j * .22, j ? (j % 2 ? 1 : -1) * 34 : 0); else this.spout(w); }); }
    if (this.i === 1) this.list.forEach((b, j) => { if (!b.pop) b.fuse = .05 + j * .06; }); if (this.i === 2) { for (let j = 0; j < 7; j++) this.meteor(j * .16 + rnd(0, .1)); const L = this.stars.filter(s => !s.go); if (!k) { for (let j = L.length; j < 10; j++) { const a = j * 2.4; this.place(new V3(C.p.x + Math.cos(a) * 4, C.p.y + Math.sin(a) * 4, C.p.z + 1.5)); } const A = this.stars.filter(s => !s.go).slice(-10), slot = Array.from({ length: 10 }, (_, j) => { const a = PI / 2 + j / 10 * TAU, f = FORM[2](a); return new V3(C.p.x + f[0] * 5.6, C.p.y - .9 + f[1] * 5.6, C.p.z + 1.5); }); slot.forEach(v => { const s = A.sort((x, y) => x.p.distanceToSquared(v) - y.p.distanceToSquared(v)).shift(); v.s = s; s.goal = v; s.lg = 0; }); slot.forEach((v, j) => { v.s.to = slot[(j + 1) % 10].s; }); } this.stars.forEach(s => { s.spin = TAU; s.hop = 1; fx.spark(s.p, 8, 5, .8, [2, 1.7, .8]); }); }
    if (this.i === 3) { this.pulse(); this.pulse(1.2); this.grow += 3; } if (this.i === 4) for (let j = 0; j < 5; j++) this.launch(new V3(C.p.x + (j - 2) * 5.4, C.p.y + [3, 6.4, 1, 6.4, 3][j] - k, C.p.z - 5), Math.abs(j - 2) * .3 + (j > 2 ? .12 : 0));
  }

  // ---- 0 くじら ----
  leap() { const d = Math.random() < .5 ? 1 : -1; this.list.forEach((w, j) => this.leapOne(w, j * .42, -d * (j * 13), d)); this.sound.whale(0); }
  leapOne(w, delay, x, d = 1) { w.t = -delay; w.wait = delay; w.t = 0; w.x = x; w.d = d; w.roll = 0; w.splash = 0; w.z = -96 - w.k * 9; }
  spout(w) { const p = P3.copy(w.p); p.y += w.s * 1.1; for (let i = 0; i < 26; i++) this.fx.add(p.x, p.y, p.z, rnd(-3, 3) * w.s * .5, rnd(3, 7) * w.s * .8, rnd(-1, 1), w.s * rnd(.4, 1), rnd(.9, 1.7), glow(RAIN[i % 12], 1.5), 1, 1, -w.s * 1.5, 1.1); }
  whales(dt) {
    if (this.on && this.auto <= 0 && this.boom < 1 && this.list.every(w => w.t < 0)) { this.auto = 2.6; this.leap(); } const T = 5.4, H = 57; for (const w of this.list) {
      if (w.wait > 0) { w.wait -= dt; continue; } if (w.t < 0) continue; w.t += dt; const u = w.t / T; if (u >= 1) { w.t = -1; w.p = null; continue; } const x0 = w.x - w.d * 34, x = x0 + w.d * 68 * u, h = (w.k ? 48 : 56), y = H - 12 + (h + 12) * 4 * u * (1 - u), vx = w.d * 68, vy = (h + 12) * 4 * (1 - 2 * u); w.p = (w.p || new V3()).set(this.C.p.x + x, y, this.C.p.z + w.z); if (w.roll > 0) w.roll = Math.max(0, w.roll - dt * 3.4);
      look(vx, vy * .62, 42, q4); if (w.roll) q4.multiply(new Qt().setFromAxisAngle(new V3(0, 0, 1), w.roll)); this.whale.put(w.p, q4, w.s, w.k ? [.92, .9, 1.16] : [.8, .94, 1.16]);
      const st = y > H + 3 ? 1 : 0; if (st !== w.splash) { w.splash = st; const S = this.shared, k = S.uCloudHi.value, q = S.uSunCol.value, c = [k.r * .8 + q.r * .34, k.g * .8 + q.g * .34, k.b * .8 + q.b * .34]; for (let i = 0; i < 22; i++) this.fx.add(w.p.x + rnd(-1, 1) * w.s * 1.6, H + rnd(-1, 2), w.p.z + 7, rnd(-1, 1) * w.s * 2.6, rnd(.3, 1) * w.s * 3.4, 2, w.s * rnd(.9, 2), rnd(1.1, 2.1), c, .75, 0, -w.s * 1.6, 1.1); if (!w.k) this.sound.whoosh(.05); }
      if (st && Math.random() < dt * 14) this.fx.add(w.p.x + rnd(-1, 1) * w.s, w.p.y + rnd(-1, 1) * w.s, w.p.z + w.s, -w.d * 3, 0, 0, w.s * .5, 1.6, [2, 1.6, 1.1], 1, 1, -1.5, .5);
    }
  }

  // ---- 1 シャボン玉 ----
  bubbles(scene, n) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), b = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); g.setAttribute('aP', a.setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aQ', b.setUsage(THREE.DynamicDrawUsage)); g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation, uniforms: this.shared,
      vertexShader: 'attribute vec4 aP; attribute vec2 aQ; varying vec2 u; varying vec2 vQ; uniform float uTime; void main(){ vec4 mv=viewMatrix*vec4(aP.xyz,1.); float w=sin(uTime*2.6+aQ.x*40.)*.035; u=position.xy; vQ=aQ; mv.xy+=position.xy*aP.w*vec2(1.+w,1.-w); gl_Position=projectionMatrix*mv; }',
      fragmentShader: `varying vec2 u,vQ; uniform float uTime; uniform vec3 uTop,uHor,uSunCol;
void main(){ float r=length(u); if(r>1.||vQ.y<.01) discard; float z=sqrt(max(0.,1.-r*r)), f=pow(1.-z,2.2); vec3 n=vec3(u,z);
 float s=n.y*1.6+sin(n.x*3.+uTime*.7+vQ.x*30.)*.35+sin(n.y*4.-uTime*.5+vQ.x*11.)*.3+z*1.1; vec3 c=.55+.45*cos(6.283*(s*.62+vec3(0.,.33,.67)));
 vec3 sky=mix(uHor,uTop,smoothstep(-.6,.8,n.y)); float a=f*.42+.045; vec3 o=(c*1.25+sky*.35)*(f*.95+.09);
 vec2 h=u-vec2(-.38,.46); float k=smoothstep(.17,.1,length(h*vec2(1.,1.5)+vec2(h.y*.6,0.))); vec2 h2=u-vec2(.42,-.5); k+=smoothstep(.12,.04,length(h2*vec2(1.,1.6)-vec2(h2.y*.7,0.)))*.5; o+=(vec3(1.5)+uSunCol*.3)*k*.9; a+=k*.6;
 float e=smoothstep(1.,.965,r)*vQ.y; gl_FragColor=vec4(o*e,a*e); }` }); const M = new THREE.Mesh(g, m); M.frustumCulled = false; M.renderOrder = 6; scene.add(M); return { g, a, b, M, n };
  }
  blow(p, r, baby) { if (this.list.length >= 32) this.list.shift(); const o = { p: p.clone(), r, g: .6, baby: baby ? PASTEL[Math.random() * 8 | 0] : null, seed: Math.random(), v: rnd(.9, 1.7), ph: Math.random() * TAU, z0: p.z }; this.list.push(o); return o; }
  burst(b) {
    b.pop = .001; const { fx } = this; fx.ring(b.p, b.r * 2.6, [1.5, 1.7, 2], .5); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; fx.add(b.p.x + Math.cos(a) * b.r, b.p.y + Math.sin(a) * b.r, b.p.z, Math.cos(a) * 2.6, Math.sin(a) * 2.6, 0, .55, .9, glow(PASTEL[i % 8], 1.7), 1, 1, -1.6, 2); } this.sound.pop(4 + (this.count % 6)); 
    if (b.baby) { const free = this.flock().flying.filter(f => !this.babies.some(o => o.b === f)), f = free.sort((x, y) => x.p.distanceToSquared(b.p) - y.p.distanceToSquared(b.p))[0]; this.babies.push({ p: b.p.clone(), c: b.baby, b: f || null, t: 0, s: b.r * .62, from: b.p.clone(), spin: 0 }); if (f) this.chirp(f, .5); this.sound.baby(this.babies.length); }
  }
  soap(dt) {
    const { C, bub } = this, K = this.kite().p; let k = 0; if (this.on && this.auto <= 0) { this.auto = rnd(.5, .9); if (this.list.length < 24 && this.boom < 1) this.blow(new V3(C.p.x + rnd(-13, 13), C.p.y - rnd(13, 15), C.p.z + rnd(-5, 4)), rnd(.8, 1.6), Math.random() < .5 && this.babies.length < 24); }
    this.list = this.list.filter(b => !(b.pop > .14) && b.p.y < C.p.y + 17); this.list.sort((a, b) => a.p.z - b.p.z); for (const b of this.list) {
      b.g = Math.min(1, b.g + dt * 1.4); if (b.fuse > 0 && (b.fuse -= dt) <= 0) { this.burst(b); } b.p.y += b.v * dt * (this.on ? 1 : 3); b.p.x += Math.sin(this.tm * .9 + b.ph) * .5 * dt; if (this.on && !b.pop && b.g === 1 && K.distanceTo(b.p) < b.r + 1.1) this.burst(b); if (b.pop) b.pop += dt;
      const g = 1 - (1 - b.g) ** 3, r = b.r * (g + (b.pop ? b.pop * 1.6 : 0)), A = b.pop ? sat(1 - b.pop * 7) : 1; bub.a.setXYZW(k, b.p.x, b.p.y, b.p.z, r); bub.b.setXY(k, b.seed, A * this.show); k++; if (b.baby && !b.pop) { look(Math.sin(this.tm * .7 + b.ph) * .5, .1, 1, q4); q4.multiply(new Qt().setFromAxisAngle(new V3(0, 0, 1), Math.sin(this.tm * 1.1 + b.ph) * .35)); P3.copy(b.p); P3.y -= b.r * .2; this.octo.put(P3, q4, r * .62 * this.show, b.baby); }
    } bub.g.instanceCount = k; bub.a.needsUpdate = bub.b.needsUpdate = true; bub.M.visible = k > 0;
    // 外へ出た赤ちゃんは、近くの鳥のせなかに乗る
    for (const o of this.babies) { o.t += dt; const u = smooth(0, 1.1, o.t); if (o.b && !o.free) { P3.set(0, .34 * o.b.size, .05).applyQuaternion(o.b.q).add(o.b.at || o.b.p); P3.y += .16; P3.z += .35; o.p.lerpVectors(o.from, P3, u); o.p.y += Math.sin(u * PI) * 2.2; } else { o.p.y += dt * (1.2 + o.t * .3); } look(Math.sin(o.t * 2) * .25, .05, 1, q4); if (o.t < 1.1) q4.multiply(new Qt().setFromAxisAngle(new V3(0, 0, 1), u * TAU)); const j = 1 + Math.sin(o.t * 7) * .06; this.octo.put(o.p, q4, new V3(1 / j, j, 1 / j).multiplyScalar(mix(o.s, .82, u) * this.show), o.c); }
  }

  // ---- 2 星をつなぐ ----
  wish(p) { this.meteor(0, p.clone()); }
  meteor(delay, to = null) { const big = !!to, z = big ? to.z : this.C.p.z - rnd(16, 40), e = to || new V3(this.C.p.x + rnd(-16, 6) * 1.4, this.C.p.y + rnd(-5, 5), z), L = big ? 15 : rnd(26, 36), s = e.clone().add(new V3(L * .82, L * .57, big ? -3 : 0)); this.meteors.push({ s, e, t: -delay, T: big ? .5 : rnd(1, 1.5), big, tr: null }); }
  place(p) { const c = this.stars.length ? this.stars[this.stars.length - 1].n + 1 : 0; const near = this.stars.filter(s => !s.go).sort((x, y) => x.p.distanceToSquared(p) - y.p.distanceToSquared(p))[0] || null; this.stars.push({ to: near, lg: 0, p: p.clone(), g: .01, n: c, s: rnd(.8, 1.05), spin: 0, hop: 1, ph: Math.random() * TAU }); if (this.stars.filter(s => !s.go).length > 10) this.stars.find(s => !s.go).go = .001; this.fx.spark(p, 18, 5, .7, [2, 1.7, .8]); this.fx.ring(p, 3, [1.8, 1.5, .7]); this.sound.star(c); }
  sky2(dt) {
    const { C } = this; if (this.on && this.auto <= 0) { this.auto = rnd(1.6, 2.4); this.meteor(0); if (this.count === 0 || Math.random() < .5) { const a = this.stars.length * 2.4 + .6; this.wish(new V3(C.p.x + Math.cos(a) * rnd(2, 5.6), C.p.y + Math.sin(a) * rnd(1.8, 5), C.p.z + 1.5)); } }
    this.meteors = this.meteors.filter(m => { m.t += dt; if (m.t < 0) return true; m.tr ||= this.lines.get({ w: m.big ? .26 : .34, c: [2.1, 1.8, 1.25], every: .02, fade: m.big ? 6 : 3 }); const u = Math.min(1, m.t / m.T); P3.lerpVectors(m.s, m.e, m.big ? 1 - (1 - u) ** 1.6 : u); this.lines.push(m.tr, P3.x, P3.y, P3.z, dt); if (Math.random() < dt * 40) this.fx.spark(P3, 1, 1, m.big ? .5 : .9, [2, 1.7, 1], .8); if (u >= 1) { this.lines.end(m.tr); if (m.big && this.on) this.place(m.e); return false; } return true; });
    this.stars = this.stars.filter(s => { s.g = Math.min(1, s.g + dt * 2.6); s.hop = Math.max(0, s.hop - dt * 1.4); s.spin = Math.max(0, s.spin - dt * 8); if (s.go) { s.go += dt; s.p.x -= dt * 26 * s.go; s.p.y -= dt * 18 * s.go; if (Math.random() < dt * 30) this.fx.spark(s.p, 1, 1, .6, [2, 1.7, .8]); if (s.go > 1.6) return false; } if (s.goal) s.p.lerp(s.goal, 1 - Math.exp(-dt * 3.2)); const b = Math.sin(this.tm * 2 + s.ph), g = 1 - (1 - s.g) ** 3, k = s.s * (g + Math.sin(s.g * PI) * .35) * (1 + s.hop * .25 * Math.sin(s.hop * 20) + b * .03); q4.setFromEuler(new THREE.Euler(0, s.spin + Math.sin(this.tm + s.ph) * .25, b * .1)); this.star.put(s.p, q4, k * this.show, [1.12, 1.05, .9]); if (Math.random() < dt * 1.3) this.fx.spark(s.p, 1, 1.4, .5, [2, 1.8, 1.1], 1.2); return true; });
    for (const s of this.stars) { if (!s.to || s.go || s.to.go) continue; s.lg = Math.min(1, s.lg + dt * 1.6); const a = s.p, b = s.to.p, g = smooth(.15, 1, s.lg), d = a.distanceTo(b); P3.lerpVectors(a, b, g * .5); q4.setFromEuler(new THREE.Euler(0, 0, Math.atan2(b.y - a.y, b.x - a.x))); this.link.put(P3, q4, new V3(d * g, .3 * this.show, 1)); }
  }

  // ---- 3 りゅう ----
  dragonBody(scene) {
    const NS = 100, NR = 14, n = (NS + 1) * (NR + 1), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), u = new Float32Array(n * 2), idx = []; for (let j = 0; j <= NS; j++) for (let i = 0; i <= NR; i++) { u[(j * (NR + 1) + i) * 2 + 1] = i / NR; if (j < NS && i < NR) { const a = j * (NR + 1) + i, b = a + NR + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aU', new THREE.BufferAttribute(u, 2).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx); const uF = { value: new THREE.Vector4(-9, -9, -9, -9) }, L = c => `vec3(${c.map(v => v.toFixed(3)).join(',')})`;
    const m = air(new THREE.MeshStandardMaterial({ roughness: .5 }), this.shared, s => { s.uniforms.uF = uF; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aU; varying vec2 vU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvU=aU;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vU; uniform vec4 uF; uniform vec3 uRim;').replace('#include <color_fragment>', `#include <color_fragment>
 vec2 q=vec2(vU.x*2.5,vU.y*14.); float bl=smoothstep(.17,.135,abs(vU.y-.5)); q.y+=.5*mod(floor(q.x),2.); vec2 w=fract(q)-vec2(.5,.5); float d=length(vec2(w.x+.32,w.y)*vec2(.92,1.)); float ed=smoothstep(.42,.62,d);
 vec3 gold=mix(${L(lch(.87, .15, 88))},${L(lch(.74, .17, 58))},ed*.85); float bd=smoothstep(.35,.5,abs(fract(vU.x*1.7)-.5)); vec3 bel=mix(${L(lch(.95, .045, 88))},${L(lch(.88, .08, 62))},bd*.8); diffuseColor.rgb=mix(gold,bel,bl); float fl=0.; for(int i=0;i<4;i++){ float e=vU.x-uF[i]; fl+=exp(-e*e*.5); } vec3 hue=.6+.4*cos(6.283*(vU.x*.16+vec3(0.,.33,.67)));`)
      .replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*(.4+uRim*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.)*1.4)*(1.-min(fl,1.)*.55)+hue*min(fl,1.3)*.85;\n#include <opaque_fragment>'); }); const M = new THREE.Mesh(g, m); M.frustumCulled = false; M.visible = false; scene.add(M); return { M, g, pos, nor, u, NS, NR, uF };
  }
  pulse(d = 0) { this.flash.push(-d * 9 - 1); if (this.flash.length > 4) this.flash.shift(); }
  drop(p) { if (this.pearls.length > 10) this.pearls.shift(); const a = Math.atan2(p.y - this.C.p.y, p.x - this.C.p.x); this.pearls.push({ p: p.clone(), a, g: .01, t: 0 }); this.fx.spark(p, 12, 3, .5, [2, 1.6, .7]); this.fx.ring(p, 2.4, [1.8, 1.4, .6]); this.pulse(); this.sound.star(this.count % 8); }
  veilKite() { this.hide = 1; const K = this.kite(), p = K.p; this.fx.puff(p, 26, 4.5, 2.4, [1.5, 1.15, .75], .6); this.fx.spark(p, 44, 7, 1, [2.2, 1.6, .6]); this.fx.ring(p, 8, [2, 1.5, .6]); K.g.visible = K.tail.mesh.visible = false; this.sound.finale(); this.sound.gong(); }
  unveil() { if (!this.hide) return; this.hide = 0; const K = this.kite(); K.g.visible = K.tail.mesh.visible = true; K.pop = 0; this.fx.puff(K.p, 22, 4, 2, [1.5, 1.2, .85], .55); this.fx.spark(K.p, 34, 6, .9, [2.2, 1.6, .6]); this.sound.pop(5); }
  dragon(dt) {
    const { C, body: B } = this, K = this.kite().p, H = this.hist, S = .24; if (this.on && !this.hide && this.t > 1.5) this.veilKite(); if (!H.length) H.unshift(K.clone()); let gd = 0; while (H[0].distanceTo(K) > S && gd++ < 60) { H.unshift(H[0].clone().addScaledVector(P3.subVectors(K, H[0]).normalize(), S)); if (H.length > 120) H.pop(); }
    if (this.on && this.auto <= 0 && this.boom < 1) { this.auto = 3.2; const a = C.a + 1.5; this.drop(ringAt(C, C.a - a, 0).add(new V3(rnd(-2, 2), rnd(-2, 2), 1))); }
    const want = this.hide && this.on ? 12 + Math.min(9, this.grow) : 0; this.bl = this.on ? damp(this.bl, want, 1.1, dt) : Math.max(0, this.bl - dt * 14); this.flash = this.flash.map(f => f + dt * 13).filter(f => f < 34); [0, 1, 2, 3].forEach(i => B.uF.value.setComponent(i, this.flash[i] ?? -9)); B.M.visible = this.bl > .4; const F = this.F ||= new V3(1, 0, 0), T = P3.subVectors(K, H[Math.min(3, H.length - 1)]); if (T.lengthSq() > .01) { T.normalize(); F.lerp(T, 1 - Math.exp(-dt * 9)).normalize(); }
    if (!B.M.visible) { this.pearls.length = 0; return; } const L = this.bl, at = (s, o) => { const d0 = K.distanceTo(H[0]); if (s < d0) return o.lerpVectors(K, H[0], s / Math.max(d0, 1e-4)); const x = (s - d0) / S, i = Math.min(H.length - 2, Math.floor(x)); return i < 0 ? o.copy(H[0]) : o.lerpVectors(H[i], H[i + 1], Math.min(1, x - i)); };
    const cs = this.cs ||= Array.from({ length: B.NS + 1 }, () => new V3()), fr = this.fr ||= Array.from({ length: B.NS + 1 }, () => ({ T: new V3(), B: new V3(), X: new V3(), r: 0 })), s0 = .5, av = (H.length - 2) * S; for (let j = 0; j <= B.NS; j++) at(Math.min(av, s0 + L * j / B.NS), cs[j]);
    const ref = new V3(0, 1, .4), w = new V3(); for (let j = 0; j <= B.NS; j++) { const f = fr[j]; f.T.subVectors(cs[Math.min(B.NS, j + 1)], cs[Math.max(0, j - 1)]); if (f.T.lengthSq() < 1e-8) f.T.copy(j ? fr[j - 1].T : F).multiplyScalar(j ? 1 : -1); f.T.normalize(); } for (let j = 0; j <= B.NS; j++) { const s = s0 + L * j / B.NS; w.set(-fr[j].T.y, fr[j].T.x, 0); cs[j].addScaledVector(w, .42 * smooth(.8, 5, s) * Math.sin(s * .85 - this.tm * 3.4)); }
    for (let j = 0; j <= B.NS; j++) { const f = fr[j], u = j / B.NS; f.T.subVectors(cs[Math.min(B.NS, j + 1)], cs[Math.max(0, j - 1)]); if (f.T.lengthSq() < 1e-8) f.T.set(-F.x, -F.y, -F.z); f.T.normalize(); f.B.copy(ref).addScaledVector(f.T, -ref.dot(f.T)).normalize(); f.X.crossVectors(f.T, f.B); f.r = (.56 + .12 * smooth(0, .25, u)) * Math.pow(Math.max(0, 1 - u), .62) + .035; for (let i = 0; i <= B.NR; i++) { const a = i / B.NR * TAU, c = Math.cos(a), q = Math.sin(a), o = j * (B.NR + 1) + i, nx = f.B.x * c + f.X.x * q, ny = f.B.y * c + f.X.y * q, nz = f.B.z * c + f.X.z * q; B.nor[o * 3] = nx; B.nor[o * 3 + 1] = ny; B.nor[o * 3 + 2] = nz; B.pos[o * 3] = cs[j].x + nx * f.r; B.pos[o * 3 + 1] = cs[j].y + ny * f.r; B.pos[o * 3 + 2] = cs[j].z + nz * f.r; B.u[o * 2] = s0 + L * u; } }
    for (const n of ['position', 'normal', 'aU']) B.g.attributes[n].needsUpdate = true;
    const g = smooth(.5, 6, L), nT = Math.min(42, Math.floor(L * 2.1)), idx = u => fr[Math.min(B.NS, Math.round(u * B.NS))]; for (let i = 0; i < nT; i++) { const u = (i + .6) / nT, f = idx(u), j = Math.min(B.NS, Math.round(u * B.NS)); P3.copy(cs[j]).addScaledVector(f.B, f.r * .86); look(-f.T.x, -f.T.y, -f.T.z, q4, f.B); this.tuft.put(P3, q4, mix(.95, .5, u) * g * (1 + .08 * Math.sin(this.tm * 6 + i)), RAIN[i % 12]); }
    for (const [d, k] of [[-.7, 1.1], [0, 1.45], [.7, 1.1]]) { const f = fr[B.NS]; look(-f.T.x, -f.T.y, -f.T.z, q4, f.B); q4.multiply(new Qt().setFromAxisAngle(new V3(0, 1, 0), d)); this.tuft.put(cs[B.NS], q4, k * g, [1, .4, .2]); } for (const [u, k] of [[.16, 0], [.5, 1]]) for (const s of [1, -1]) { const f = idx(u), j = Math.round(u * B.NS); P3.copy(cs[j]).addScaledVector(f.X, s * f.r * .72).addScaledVector(f.B, -f.r * .5); look(-f.T.x, -f.T.y, -f.T.z, q4, f.B); q4.multiply(new Qt().setFromAxisAngle(new V3(1, 0, 0), .5 + Math.sin(this.tm * 4 + s + k * 2) * .4)); this.leg.put(P3, q4, 1.5 * g); }
    look(F.x, clamp(F.y, -.65, .02) * .8, F.z + .85, q4); const hop = 1 + .12 * Math.max(0, Math.sin((this.chomp || 0) * PI)); this.chomp = Math.max(0, (this.chomp || 0) - dt * 3); P3.copy(K); P3.y += .1; P3.z += .3; this.head.put(P3, q4, 1.22 * hop * smooth(.4, 2.5, L)); if (Math.random() < dt * 26) { const j = Math.random() * B.NS | 0; this.fx.spark(cs[j], 1, 1.2, .5, [2.1, 1.5, .5], 1.2); }
    this.pearls = this.pearls.filter(o => { o.t += dt; o.g = Math.min(1, o.g + dt * 3); const q = ringAt(C, C.a - o.a, 0); q.z += .6; if (o.t > .4) o.p.lerp(q, 1 - Math.exp(-dt * 2.2)); if (Math.random() < dt * 9) this.fx.spark(o.p, 1, .8, .5, [2.2, 1.8, .9]); if (o.t > .8 && (o.p.distanceTo(K) < 1.9 || o.t > 12)) { this.grow = Math.min(9, this.grow + 1); this.chomp = 1; this.pulse(); this.fx.ring(o.p, 3.4, [2, 1.6, .7]); this.fx.spark(o.p, 20, 4.4, .7, [2.2, 1.7, .7]); this.sound.joined(this.grow + 2); return false; } this.pearl.put(o.p, new Qt(), (1 - (1 - o.g) ** 3) * (1 + .1 * Math.sin(this.tm * 7 + o.a)) * .95, [1, .74, .46]); return true; });
  }

  // ---- 4 花火 ----
  launch(p, delay = 0) { if (this.list.length >= 10) return; this.list.push({ s: new V3(p.x + rnd(-2, 2), this.C.p.y - 13, p.z), e: p.clone(), t: -delay, T: .62, n: this.boom2 = (this.boom2 || 0) + 1, tr: null }); this.sound.hyu(); }
  hana(p, n) {
    const { fx } = this, kind = n % 6, c1 = glow(RAIN[(n * 5) % 12], 1.15), c2 = glow(RAIN[(n * 5 + 4) % 12], 1.15), w = [1.5, 1.35, .75], out = (x, y, z, k, c, s = .7, life = 2.1) => fx.add(p.x, p.y, p.z, x * k, y * k, z * k, s, life * rnd(.85, 1.15), c, 1, 5, -.9, 1.75), S = 8.2, line = (f, m, k, c, s) => { for (let i = 0; i < m; i++) { const q = f(i / m * TAU, i / m); out(q[0], q[1], 0, k, c, s); } };
    if (kind === 0) for (let q = 0; q < 3; q++) for (let i = 0; i < 12 + q * 8; i++) { const a = (i + q * .5) / (12 + q * 8) * TAU; out(Math.cos(a), Math.sin(a), rnd(-.3, .3), S * [.4, .72, 1.05][q], [w, c2, c1][q]); }
    if (kind === 1) { line(FORM[0], 38, S, c1); line(FORM[0], 20, S * .55, w, .5); } if (kind === 2) { line(a => FORM[2](a), 45, S * .9, c1); line(a => [Math.cos(a), Math.sin(a)], 12, S * .3, w); }
    if (kind === 3) { line(a => [Math.cos(a), Math.sin(a)], 34, S, c1); for (const s of [-1, 1]) line(a => [s * .36 + Math.cos(a) * .07, .28 + Math.sin(a) * .13], 5, S, w); line((a, u) => { const b = PI * (1.16 + .68 * u); return [Math.cos(b) * .56, Math.sin(b) * .56 + .05]; }, 13, S, w); }
    if (kind === 4) { line(a => { const r = .72 + .34 * Math.cos(5 * a); return [Math.cos(a) * r, Math.sin(a) * r]; }, 48, S, c1); line(a => [Math.cos(a), Math.sin(a)], 9, S * .22, [2.2, 1.9, .8]); } if (kind === 5) for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt(i / 46); out(Math.cos(a) * r, Math.sin(a) * r + .3, rnd(-.3, .3), S, i % 3 ? [1.4, 1, .3] : c1, .6, 2.8); }
    fx.spark(p, 14, 6, .8, [2, 1.8, 1.3]); fx.puff(p, 3, 1, 3, glow(c1, .7), .3); this.G.flash = Math.min(1, (this.G.flash || 0) + .3); this.sound.hanabi(n); this.flock().flying.forEach(b => { if (b.p.distanceTo(p) < 5) b.happy = .6; });
    if (n % 3 === 0 && this.chicks.length < 8 && this.on) this.chicks.push({ p: p.clone(), v: new V3(rnd(-1, 1), 2.5, 0), g: .01, s: 1.05, ph: Math.random() * TAU, hop: 0 });
  }
  fire(dt) {
    const { C } = this; if (this.on && this.auto <= 0 && this.boom < 1) { this.auto = rnd(1.3, 2); this.launch(new V3(C.p.x + rnd(-6, 6), C.p.y + rnd(-4, 5.5), C.p.z - rnd(1, 5))); }
    this.list = this.list.filter(r => { r.t += dt; if (r.t < 0) return true; const u = Math.min(1, r.t / r.T), e = 1 - (1 - u) ** 1.7; r.tr ||= this.lines.get({ w: .16, c: [2.2, 1.5, .6], every: .02, fade: 5 }); P3.lerpVectors(r.s, r.e, e); P3.x += Math.sin(u * 9) * .18; this.lines.push(r.tr, P3.x, P3.y - .4, P3.z, dt); q4.setFromAxisAngle(new V3(0, 0, 1), -Math.atan2(r.e.x - r.s.x, r.e.y - r.s.y)); this.rocket.put(P3, q4, 1.15); this.fx.spark(P3, 1, 1, .5, [2.2, 1.5, .6], .6); if (u >= 1) { this.lines.end(r.tr); this.hana(r.e, r.n); return false; } return true; });
    this.chicks = this.chicks.filter(c => { c.g = Math.min(1, c.g + dt * 1.8); c.hop = Math.max(0, c.hop - dt); c.v.y += (-1.05 - c.v.y) * (1 - Math.exp(-dt * 1.6)); c.v.x += (Math.sin(this.tm * 1.1 + c.ph) * 1.1 - c.v.x) * (1 - Math.exp(-dt * 2)); c.p.addScaledVector(c.v, dt); const g = 1 - (1 - c.g) ** 3; q4.setFromEuler(new THREE.Euler(0, Math.sin(this.tm * .8 + c.ph) * .4 + c.hop * TAU * (c.hop > 0 ? 1 : 0), c.v.x * .22)); P3.copy(c.p); P3.z += 1.5; this.chick.put(P3, q4, c.s * g * this.show * 1.15); return c.p.y > C.p.y - 15; });
  }

  update(dt) {
    if (!this.busy && !this.list.length) { if (!this.idleDone) { this.idleDone = true; this.show = 0; for (const p of this.pools) { p.begin(); p.end(); } this.bub.M.visible = this.body.M.visible = false; } return; } this.idleDone = false;
    this.t += dt; this.tm = (this.tm || 0) + dt; this.auto -= dt; this.show = damp(this.show ?? 0, this.on, this.on ? 3 : 1.6, dt); for (const p of this.pools) p.begin(); [this.whales, this.soap, this.sky2, this.dragon, this.fire][this.i]?.call(this, dt); for (const p of this.pools) p.end(); if (!this.on && (this.t2 = (this.t2 || 0) + dt) > 4) { this.clear(); this.tm = 0; }
  }
  get pools() { return this._p ||= [this.whale, this.octo, this.star, this.rocket, this.chick, this.head, this.tuft, this.leg, this.pearl, this.link]; }
}
