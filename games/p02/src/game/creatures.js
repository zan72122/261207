// 小鳥・魚・くじら・ふくろう・魔法の本の描画。動きの計算は birds.js / books.js など
import * as THREE from 'three';
import { U, program, depthMaterial } from '../engine/shading.js';
import { L_DYN } from '../engine/render.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const QROT = 'vec3 qr(vec4 q, vec3 v){ return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }\n';
export function geometry(cast, name, inst) { const d = cast.info.geo[name], g = inst ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry(); for (const k in d.attr) { const [[o, n], w] = d.attr[k]; g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(cast.buf, o, n), w)); } g.setIndex(new THREE.BufferAttribute(new Uint16Array(cast.buf, d.idx[0], d.idx[1]), 1)); g.boundingSphere = new THREE.Sphere(V(0, 0, 0), 1e4); return g; }
const DEPTH_MAIN = 'uniform mat4 viewMatrix, projectionMatrix; void main(){ vec3 p, n; xf(p, n); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }';

// ---- 小鳥 ----------------------------------------------------------------------------------------
const PAL = [ // 背, 腹, 風切り, 雨おおい, 頭, ほお
  [.80, .77, .72, .90, .87, .82, .74, .72, .72, .88, .85, .80, .90, .86, .79, .88, .60, .40], [.20, .38, .07, .74, .70, .26, .085, .15, .045, .30, .50, .09, .14, .34, .09, .86, .58, .09],
  [.05, .31, .58, .84, .78, .70, .035, .12, .28, .09, .47, .72, .045, .40, .68, .86, .42, .20], [.045, .055, .25, .80, .56, .17, .028, .03, .115, .09, .09, .40, .06, .06, .32, .94, .66, .17]];
const BEAK = [.70, .34, .18, .62, .42, .16, .13, .11, .11, .80, .52, .12];
const BIRD_XF = QROT + /* glsl */`
in vec3 pf, nf, pp, np; in vec4 info, iA, iQ, iB, iC;
vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
void xf(out vec3 w, out vec3 n){ vec3 a = pf, na = nf; float kd = info.x, pc = smoothstep(0., 1., iB.w); float s = sign(info.y), u = abs(info.y);
  if (u > 0.) { float ph = iB.y, am = iB.z; vec3 pv = vec3(s * .022, .012, .0); a -= pv; float up = cos(ph); a.x *= 1. - .30 * am * max(up, 0.) * u; a.z -= .035 * am * max(up, 0.) * u; float t1 = .13 + am * (.18 + .92 * sin(ph)), t2 = am * .85 * sin(ph - 1.15) * smoothstep(.38, 1., u); float wr = s * .078; if (u > .38) { a.xy = vec2(wr, 0.) + rot(a.xy - vec2(wr, 0.), s * t2); na.xy = rot(na.xy, s * t2); } a.xy = rot(a.xy, s * t1); na.xy = rot(na.xy, s * t1); a += pv; }
  if (kd > 5.9) { a.x *= 1. + iC.z * .5; }
  vec3 p = mix(a, pp, pc); n = normalize(mix(na, np, pc)); 
  float hw = (kd < .5 ? smoothstep(.52, .70, info.z) : (kd > 1.5 && kd < 3.5) ? 1. : 0.); if (hw > 0.) { vec3 c = mix(vec3(0., .010, .050), vec3(0., .098, .015), pc); p -= c; float y = iC.x * hw; p.xz = vec2(cos(y) * p.x + sin(y) * p.z, -sin(y) * p.x + cos(y) * p.z); n.xz = vec2(cos(y) * n.x + sin(y) * n.z, -sin(y) * n.x + cos(y) * n.z); float h = iC.w * hw * .7; p.xy = rot(p.xy, h); p += c; }
  if (kd < 3.6 || kd > 4.5) { float b = iC.y * pc; vec3 c = vec3(0., .036, .0); p -= c; p.yz = rot(p.yz, -b); n.yz = rot(n.yz, -b); p += c; }
  w = iA.xyz + qr(iQ, p * iA.w); n = qr(iQ, n); }
`;
const BIRD_VS = BIRD_XF + /* glsl */`uniform mat4 viewMatrix, projectionMatrix; out vec3 vP, vN, vL3, vO; out vec4 vI; flat out int vSp; flat out float vSd;
void main(){ xf(vP, vN); vI = info; vO = mix(pf, pp, iB.w); vSp = int(iB.x); vSd = fract(iB.x) * 1.0; vL3 = probe(vP, vN); if (vP.y < 4.) vL3 *= mix(.55, 1., smoothstep(-.6, .5, vN.y)); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`;
const BIRD_FS = /* glsl */`in vec3 vP, vN, vL3, vO; in vec4 vI; flat in int vSp; flat in float vSd; uniform vec3 uPal[24], uBeak[4]; out vec4 outC;
void main(){ vec3 N = normalize(vN), V = normalize(uCam - vP); if (dot(N, V) < 0.) N = -N; Surf s; s.n = s.ng = N; s.metal = 0.; s.rough = .62; s.trans = 0.; s.sheen = .55; s.specK = .7; s.l3 = vL3; float kd = vI.x; vec3 c; int b = vSp * 6; float far = smoothstep(7., 3., distance(vP, uCam));
  if (kd < .5) { float t = vI.z, d = vI.w; float n = far * (vnoise(vO * 420.) - .5) * .35; float bl = smoothstep(-.12, .22, d + n * .6 - .10 + .25 * smoothstep(.55, .75, t)); c = mix(uPal[b + 1], uPal[b], bl); float hd = smoothstep(.60, .68, t + n * .05); c = mix(c, uPal[b + 4], hd * smoothstep(-.35, .05, d + n)); float ck = smoothstep(.62, .70, t) * smoothstep(.98, .86, t) * smoothstep(-.75, -.45, d) * smoothstep(.12, -.12, d + n * .5); c = mix(c, uPal[b + 5], ck * (vSp == 0 ? .35 : .92)); if (vSp >= 2) c = mix(c, uPal[b + 5], smoothstep(.40, .50, t) * smoothstep(.62, .54, t) * smoothstep(.1, -.3, d) * .75); float sc = sin(vO.z * 900. + sin(vO.x * 700.) * 1.5) * sin(vO.x * 520.); c *= 1. + .10 * sc * far; s.n = normalize(N + far * .22 * (vec3(vnoise(vO * 500.), vnoise(vO * 500. + 7.), vnoise(vO * 500. + 13.)) - .5)); }
  else if (kd < 1.5) { float r = abs(vI.w); c = mix(uPal[b + 2], uPal[b + 3], .25 + .45 * smoothstep(.55, .95, r) * step(0., vI.w)); c *= .82 + .18 * smoothstep(.0, .12, r); if (vSp == 1) c = mix(c, vec3(.80, .66, .10), smoothstep(.30, .42, vI.z) * smoothstep(.62, .52, vI.z) * .85); if (vSp == 3) c = mix(c, vec3(.85, .60, .16), smoothstep(.86, .98, vI.z)); if (vSp == 0) c *= .94 + .06 * r; c *= 1. + .12 * sin(vI.z * 260. + r * 40.) * far; }
  else if (kd < 2.5) { c = uBeak[vSp] * (.75 + .25 * vI.w); s.rough = .3; s.sheen = 0.; }
  else if (kd < 3.5) { c = vec3(.012, .010, .012); s.rough = .08; s.sheen = 0.; }
  else if (kd < 4.5) { c = vec3(.42, .22, .14); s.rough = .5; s.sheen = 0.; }
  else if (kd < 5.8) { float r = abs(vI.w); c = mix(uPal[b + 3], uPal[b], .30 + .3 * smoothstep(.5, 1., r)); if (vSp == 3) c = mix(c, vec3(.90, .66, .20), smoothstep(.80, .95, vI.z) * .8); if (vSp == 1) c = mix(c, vec3(.62, .66, .14), smoothstep(.8, .96, vI.z) * .6); c *= .86 + .14 * r; }
  else { c = mix(uPal[b + 2], uPal[b], .35 + .35 * abs(vI.w)); if (vSp == 2) c = mix(c, vec3(.75, .85, .9), smoothstep(.85, .97, vI.z) * .7); }
  c *= .92 + .16 * fract(vSd * 57.); s.alb = c; s.trans = kd > .5 && kd < 2. ? .45 : 0.; vec3 L = lit(s, vP); if (kd > 2.5 && kd < 3.5) { vec3 up = vec3(0., 1., 0.); float g = pow(max(dot(N, normalize(V + up * .8)), 0.), 60.); L += g * (vL3.r * uSky + vL3.b * uLamp) * 1.2; } outC = fogged(L, vP); }`;

export class BirdMesh {
  constructor(R, cast, cap, near = 72) {
    this.R = R; this.cap = cap; this.near = near; const v3s = (a) => { const r = []; for (let i = 0; i < a.length; i += 3) r.push(V(a[i], a[i + 1], a[i + 2])); return r; }; const uniforms = { uPal: { value: v3s(PAL.flat()) }, uBeak: { value: v3s(BEAK) } };
    this.lod = [['bird0', near], ['bird1', cap]].map(([n, c]) => { const g = geometry(cast, n, true), at = {}; for (const k of ['iA', 'iQ', 'iB', 'iC']) { const b = new THREE.InstancedBufferAttribute(new Float32Array(c * 4), 4); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); at[k] = b; } g.instanceCount = 0; const m = new THREE.Mesh(g, program(BIRD_VS, BIRD_FS, { probe: true, uniforms, side: THREE.DoubleSide })); m.name = n; m.frustumCulled = false; m.layers.enable(L_DYN); m.userData.depth = depthMaterial(BIRD_XF + DEPTH_MAIN); R.scene.add(m); R.dynamics.push(m); return { g, at, m, c, n: 0 }; });
    this.d = new Float32Array(cap); this.ord = new Uint16Array(cap);
  }
  // S: {n, a(pos,scale), q, b, c} 4 本の Float32Array(4n)。カメラに近い順に細かい形で描く
  draw(S, cam) {
    const { d, near } = this, n = S.n, cx = cam.x, cy = cam.y, cz = cam.z; for (let i = 0; i < n; i++) { const k = i * 4, x = S.a[k] - cx, y = S.a[k + 1] - cy, z = S.a[k + 2] - cz; d[i] = x * x + y * y + z * z; }
    // 近い near 羽の境目の距離を、段ごとの数え上げで決める
    const H = (this.h ??= new Uint16Array(64)); H.fill(0); for (let i = 0; i < n; i++) H[Math.min(63, Math.sqrt(d[i]) * 4 | 0)]++; let lim = 0, s = 0; while (lim < 56 && s + H[lim] <= near) s += H[lim++]; const L2 = (lim / 4) ** 2; const [A, B] = this.lod; let i0 = 0, i1 = 0;
    for (let i = 0; i < n; i++) { const hi = d[i] < L2 && i0 < near, L = hi ? A : B, j = (hi ? i0++ : i1++) * 4, k = i * 4; for (let e = 0; e < 4; e++) { L.at.iA.array[j + e] = S.a[k + e]; L.at.iQ.array[j + e] = S.q[k + e]; L.at.iB.array[j + e] = S.b[k + e]; L.at.iC.array[j + e] = S.c[k + e]; } }
    for (const [L, c] of [[A, i0], [B, i1]]) { L.g.instanceCount = c; L.m.visible = c > 0; for (const k in L.at) { L.at[k].clearUpdateRanges(); L.at[k].addUpdateRange(0, c * 4); L.at[k].needsUpdate = true; } } this.nearN = i0;
  }
}

// ---- 魚 -------------------------------------------------------------------------------------------
const FISH_XF = QROT + /* glsl */`in vec3 pos, nrm, info; in vec4 iA, iQ, iB; void xf(out vec3 w, out vec3 n){ vec3 p = pos; n = nrm; float k = (.5 - p.z); float a = iB.y; float s = sin(a - k * 3.4) * .11 * k * k * (.6 + iB.z), ds = cos(a - k * 3.4) * .35 * k; if (info.x > 1.5 && info.x < 2.5) { p.y += sin(a * .7 + sign(p.x)) * .05 * info.y; } p.x += s; n = normalize(n + vec3(0., 0., ds * n.x)); w = iA.xyz + qr(iQ, p * iA.w); n = qr(iQ, n); }\n`;
export class FishMesh {
  constructor(R, cast, cap) {
    const g = geometry(cast, 'fish', true); this.at = {}; for (const k of ['iA', 'iQ', 'iB']) { const b = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); this.at[k] = b; } g.instanceCount = 0; this.g = g;
    this.mesh = new THREE.Mesh(g, program(FISH_XF + `uniform mat4 viewMatrix, projectionMatrix; out vec3 vP, vN, vL3, vI, vO; flat out int vSp; void main(){ xf(vP, vN); vI = info; vO = pos; vSp = int(iB.x); vL3 = max(probe(vP, vN), vec3(.45, .15, 0.)); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`, /* glsl */`in vec3 vP, vN, vL3, vI, vO; flat in int vSp; out vec4 outC;
void main(){ vec3 N = normalize(vN), V = normalize(uCam - vP); if (dot(N, V) < 0.) N = -N; Surf s; s.n = s.ng = N; s.metal = 0.; s.rough = .28; s.trans = vI.x > .5 && vI.x < 2.5 ? .9 : 0.; s.sheen = 0.; s.specK = 2.2; s.l3 = vL3; vec3 a = vSp == 0 ? vec3(.92, .34, .05) : vSp == 1 ? vec3(.95, .70, .10) : vSp == 2 ? vec3(.85, .13, .20) : vec3(.10, .42, .78); vec3 b = vSp == 1 ? vec3(.10, .30, .62) : vec3(.93, .88, .80); vec3 c;
  if (vI.x < .5) { float t = vI.y, d = vI.z; float band = vSp == 0 ? smoothstep(.02, .0, abs(t - .72) - .035) + smoothstep(.02, 0., abs(t - .42) - .045) : vSp == 1 ? smoothstep(.45, .75, d) : vSp == 3 ? smoothstep(.05, .0, abs(d - .1) - .10) : 0.; c = mix(a, b, clamp(band, 0., 1.)); c = mix(c, vec3(.95, .90, .80), smoothstep(-.35, -.95, d) * .8); vec2 q = vec2(vO.z * 34., vO.y * 34.); q.y += step(1., mod(q.x, 2.)) * .5; vec2 f = fract(q) - .5; float sc = smoothstep(.55, .35, length(f + vec2(.2, 0.))); float fd = smoothstep(4., 1.5, distance(vP, uCam)); c *= mix(1., .80 + .28 * sc, fd); s.metal = .18; }
  else if (vI.x < 2.5) { c = mix(a, b, .35 * vI.y) * (.85 + .15 * sin(vI.z * 60.)); }
  else { float r = length(vec2(vO.y - .035, vO.z - .378)); c = r < .017 ? vec3(.01) : vec3(.90, .80, .50); s.rough = .1; }
  s.alb = c; vec3 L = lit(s, vP); float ca = pow(1. - abs(vnoise(vec3(vP.xz * 5. + vP.y * 2., uTime * .9)) * 2. - 1.), 5.); L += c * uSunCol * ca * .10 * smoothstep(-.2, .6, N.y); outC = fogged(L, vP); }`, { probe: true, side: THREE.DoubleSide })); this.mesh.frustumCulled = false; this.mesh.layers.enable(L_DYN); this.mesh.userData.depth = depthMaterial(FISH_XF + DEPTH_MAIN); R.scene.add(this.mesh); R.dynamics.push(this.mesh);
  }
  commit(n) { this.g.instanceCount = n; this.mesh.visible = n > 0; for (const k in this.at) { this.at[k].clearUpdateRanges(); this.at[k].addUpdateRange(0, n * 4); this.at[k].needsUpdate = true; } }
}

// ---- くじら -----------------------------------------------------------------------------------------
const WHALE_XF = /* glsl */`in vec3 pos, nrm, info; uniform mat4 modelMatrix; uniform vec4 uSw; void xf(out vec3 w, out vec3 n){ vec3 p = pos; n = nrm; float k = (3.4 - p.z) / 6.6; float a = uSw.x; float am = uSw.y * (.05 + k * k * .62); float y = sin(a - k * 2.6) * am, dy = cos(a - k * 2.6) * uSw.y * .55 * k; if (info.x > .5 && info.x < 1.5 && abs(p.x) > .5) { float q = info.y; p.y += sin(a * .5 + .6) * .55 * q * q; p.z -= (.5 + .5 * sin(a * .5)) * .30 * q; n = normalize(n + vec3(sign(p.x) * -.3 * q * sin(a * .5 + .6), 0., 0.)); } if (info.x > 1.5 && info.x < 2.5) { p.y += sin(a - 3.2) * .22 * info.y * uSw.y * 2.; } p.y += y; n = normalize(n + vec3(0., 0., dy * n.y)); w = (modelMatrix * vec4(p, 1.)).xyz; n = normalize(mat3(modelMatrix) * n); }\n`;
export class Whale {
  constructor(R, cast) {
    this.sw = { value: new THREE.Vector4(0, .5, 0, 0) }; const m = this.mesh = new THREE.Mesh(geometry(cast, 'whale'), program(WHALE_XF + `uniform mat4 viewMatrix, projectionMatrix; out vec3 vP, vN, vI, vO; void main(){ xf(vP, vN); vI = info; vO = pos; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`, /* glsl */`in vec3 vP, vN, vI, vO; uniform vec4 uSw; out vec4 outC;
void main(){ vec3 N = normalize(vN); Surf s; s.ng = N; s.metal = 0.; s.trans = 0.; s.sheen = .25; s.specK = 1.4; s.l3 = vec3(.70 + .30 * N.y, .34 - .10 * N.y, 0.); float n = vnoise(vO * 2.2) * .6 + vnoise(vO * 6.) * .3 + vnoise(vO * 19.) * .2; vec3 top = mix(vec3(.050, .115, .200), vec3(.085, .185, .290), n), bel = mix(vec3(.62, .66, .68), vec3(.80, .80, .76), n); vec3 c; float groove = 0.;
  if (vI.x < .5) { float d = vI.z, t = vI.y; float edge = d + (n - .5) * .5 + .18 - .25 * smoothstep(.45, .8, t); float b = smoothstep(.05, -.18, edge); c = mix(top, bel, b); float an = atan(vO.x, -vO.y) * 21.; groove = b * smoothstep(.03, .09, t) * smoothstep(.56, .46, t); c *= 1. - groove * .30 * smoothstep(.55, 1., sin(an)); vec3 T = normalize(cross(N, vec3(0., 0., 1.))); N = normalize(N + T * cos(an) * .28 * groove);
    float jaw = smoothstep(.022, .004, abs(vO.y - (-.10 - .16 * smoothstep(3.3, 2.0, vO.z)))) * step(2.15, vO.z); c *= 1. - .6 * jaw; float sp = smoothstep(.70, .78, vnoise(vO * 5.5 + 9.)) * smoothstep(.0, .5, d); c += sp * vec3(.10, .14, .16); }
  else if (vI.x < 2.5) { float b = smoothstep(.1, -.3, vI.z + (n - .5) * .7); c = mix(top, bel, b * .85); c = mix(c, bel, smoothstep(.62, .95, vI.y + (n - .5) * .5) * .4); }
  else { c = vec3(.015, .012, .014); s.rough = .08; }
  s.n = normalize(N + (vec3(vnoise(vO * 14.), vnoise(vO * 14. + 5.), vnoise(vO * 14. + 11.)) - .5) * .10); s.alb = c; s.rough = vI.x > 2.5 ? .06 : .36 + .15 * n; vec3 L = lit(s, vP); float ca = pow(1. - abs(vnoise(vec3(vP.xz * .9 + vP.y * .3, uTime * .45)) * 2. - 1.), 5.) + pow(1. - abs(vnoise(vec3(vP.xz * 1.5 + 5., -uTime * .5)) * 2. - 1.), 6.); L += c * (uSunCol * .32 + uSky * .4) * ca * smoothstep(-.3, .7, N.y); if (vI.x > 2.5) { vec3 V = normalize(uCam - vP); L += pow(max(dot(N, normalize(V + vec3(0., .9, 0.))), 0.), 50.) * uSky; } outC = fogged(L, vP); }`, { uniforms: { uSw: this.sw } })); m.frustumCulled = true; m.geometry.boundingSphere = new THREE.Sphere(V(0, 0, 0), 5); m.layers.enable(L_DYN); m.userData.depth = depthMaterial(WHALE_XF + DEPTH_MAIN, {}, { uSw: this.sw }); R.scene.add(m); R.dynamics.push(m); m.visible = false;
  }
}

// ---- ふくろう ----------------------------------------------------------------------------------------
export class Owl {
  constructor(R, cast) {
    this.u = { uBlink: { value: 0 }, uLook: { value: new THREE.Vector2() } }; const XF = 'in vec3 pos, nrm, info; uniform mat4 modelMatrix; void xf(out vec3 w, out vec3 n){ w = (modelMatrix * vec4(pos, 1.)).xyz; n = normalize(mat3(modelMatrix) * nrm); }\n'; this.group = new THREE.Group(); this.head = new THREE.Group(); this.head.position.set(0, .285, 0);
    const mk = (name) => { const m = new THREE.Mesh(geometry(cast, name), program(XF + 'uniform mat4 viewMatrix, projectionMatrix; out vec3 vP, vN, vL3, vI, vO; void main(){ xf(vP, vN); vI = info; vO = pos; vL3 = probe(vP, vN); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }', /* glsl */`in vec3 vP, vN, vL3, vI, vO; uniform float uBlink; uniform vec2 uLook; out vec4 outC;
float scale(vec2 p, out vec2 c, out float id){ vec2 i = floor(p); float o = 0.; float best = -1e3; c = vec2(0.); id = 0.; for (int y = 0; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = i + vec2(x, y); vec2 ct = g + vec2(.5 + .5 * mod(g.y, 2.), 0.); vec2 d = p - ct; float r = length(d * vec2(1., .72)); if (d.y > -1.2 && r < .72 && -g.y > best) { best = -g.y; c = d; o = r / .72; id = h11(g.x * 7.3 + g.y * 13.1); } } return o; }
void main(){ vec3 N = normalize(vN), V = normalize(uCam - vP); Surf s; s.ng = s.n = N; s.metal = 0.; s.trans = 0.; s.sheen = .5; s.specK = .5; s.rough = .75; s.l3 = vL3; float kd = vI.x; vec3 br = vec3(.235, .120, .050), dk = vec3(.085, .042, .020), cr = vec3(.78, .62, .42); vec3 c; 
  if (kd < .5) { float a = atan(vO.x, vO.z); vec2 cc; float id; float r = scale(vec2(a * 12. + vnoise(vO * 60.) * .5, -vO.y * 78.), cc, id); float fr = smoothstep(1.25, .45, abs(a)); c = mix(br, cr, fr * .9); c *= .80 + .28 * smoothstep(1., .45, r); float bar = smoothstep(.24, .05, abs(cc.x) + max(cc.y, 0.) * .3) * smoothstep(-.9, .1, cc.y) * step(.45, fract(id * 7.)); c = mix(c, dk, bar * .7); c *= .86 + .28 * id; N = normalize(N + vec3(0., 1., 0.) * (r - .5) * .35); }
  else if (kd < 1.5) { vec2 cc; float id; vec2 q = vec2(vI.z * 3.2, vI.y * 13.); float r = scale(q, cc, id); c = mix(br, dk, .35 + .3 * vI.y); c *= .60 + .55 * smoothstep(1., .5, r); c = mix(c, cr, smoothstep(.62, .80, r) * .35 + smoothstep(.55, .75, vnoise(vec3(q * 2.2, 3.))) * .30); N = normalize(N + vec3(0., 1., 0.) * (r - .5) * .4); }
  else if (kd < 2.5) { float r = vI.y; float rays = vnoise(vec3(atan(vO.y - .046, abs(vO.x) - .036) * 14., r * 3., 1.)); c = mix(cr * 1.08, br * 1.5, smoothstep(.35, .85, r) * (.35 + .5 * rays)); c = mix(c, dk, smoothstep(.84, .93, r)); c = mix(c, dk, smoothstep(.55, .38, r) * .5); s.sheen = .8; }
  else if (kd < 3.5) { vec2 u = vI.yz - uLook; float r = length(u); c = mix(vec3(.95, .50, .04), vec3(.80, .26, .01), smoothstep(.35, .85, r)); c = mix(vec3(.008), c, smoothstep(.40, .46, r)); c = mix(c, vec3(.02), smoothstep(.86, .95, r)); s.rough = .06; s.sheen = 0.; float lid = vI.z - (1. - uBlink * 2.2); if (lid > 0. && uBlink > .01) { c = br * 1.3; s.rough = .7; } }
  else { c = mix(vec3(.10, .07, .05), vec3(.30, .20, .10), vI.y); s.rough = .35; s.sheen = 0.; }
  s.n = N; s.alb = c; vec3 L = lit(s, vP); if (kd > 2.5 && kd < 3.5 && uBlink < .4) { vec2 k = vI.yz - vec2(-.28, .34); L += smoothstep(.20, .10, length(k)) * (vL3.r * uSky + vL3.b * uLamp + .05) * 1.5; } outC = fogged(L, vP); }`, { probe: true, uniforms: this.u })); m.frustumCulled = false; m.layers.enable(L_DYN); m.userData.depth = depthMaterial(XF + DEPTH_MAIN); R.dynamics.push(m); return m; };
    this.group.add(mk('owlBody'), this.head); this.head.add(mk('owlHead')); R.scene.add(this.group); this.t = 0; this.bl = 3; this.hoot = 0;
  }
  update(dt, look) {
    this.t += dt; const h = this.head, p = look ? V(look.x, look.y, look.z).sub(this.group.position).applyAxisAngle(V(0, 1, 0), -this.group.rotation.y) : V(0, 0, 1); let y = Math.atan2(p.x, p.z); this.want ??= 0; if (Math.abs(y - this.want) > .30 || Math.random() < dt * .15) this.want = Math.max(-2.3, Math.min(2.3, y)); this.y = this.y ?? 0; const e = this.want - this.y; this.y += Math.sign(e) * Math.min(Math.abs(e), dt * (1.2 + Math.abs(e) * 4.)); this.hoot = Math.max(0, this.hoot - dt); const k = this.hoot > 0 ? Math.sin(Math.min(1, (1.6 - this.hoot) / 1.6) * Math.PI) : 0; h.rotation.set(-.05 - Math.max(-.3, Math.min(.35, (p.y - .3) / 4)), this.y, .5 * k * Math.sin(this.hoot * 5), 'YXZ'); h.position.y = .285 + k * .02 * Math.abs(Math.sin(this.hoot * 9)); this.bl -= dt; this.u.uBlink.value = this.bl < .3 ? Math.sin(Math.max(0, 1 - this.bl / .3) * Math.PI) : 0; if (this.bl < 0) this.bl = 2.5 + Math.random() * 4;
  }
}

// ---- 魔法の本 ---------------------------------------------------------------------------------------
// iA = 位置, 開き 0..1   iQ = 向き   iB = 幅, 高さ, 厚み, 装丁の番号   iC = 光, 反り, 種, 世界の番号
const MBOOK_XF = QROT + /* glsl */`in vec4 bk, iA, iQ, iB, iC; in vec3 e; void xf(out vec3 w, out vec3 n){ float s = bk.x, u = bk.y, v = bk.z, ly = bk.w, T = iB.z; vec3 p; float ph0 = iA.w * 1.5708;
  if (ly < -.5) { float k = s * .5; float b = cos(ph0); p = vec3(k * T * 1.02, -.010 * T - (1. - s * s) * .35 * T * b, v * iB.y * .5); n = normalize(vec3(s * b * .8, -1., 0.)); }
  else { float ph = ph0 + iC.y * u; vec2 d = vec2(s * sin(ph), cos(ph)), ni = vec2(-s * cos(ph), sin(ph)); float ov = ly < .2 ? 1. : .955; float pg = smoothstep(.13, 1., ly); float h = ly < .2 ? ly * .5 * T : (.06 + pg * .44) * T; float bulge = pg * T * .30 * sin(min(u * 2.6, 3.14159)) * smoothstep(.2, 1., iA.w); float gut = pg * smoothstep(.16, 0., u) * smoothstep(.15, 1., iA.w); h = h * (1. - gut * .75) + bulge; float x0 = s * T * .5 * (1. - gut); vec2 q = vec2(x0, 0.) + d * (u * iB.x * ov) + ni * h; p = vec3(q, v * iB.y * .5 * (ly < .2 ? 1. : .965));
    if (e.x < .5) n = vec3(-ni, 0.); else if (e.x < 2.5) { n = vec3(ni, 0.); if (e.x > 1.5) n = normalize(n - vec3(d, 0.) * (cos(min(u * 2.6, 3.14159)) * .5 - gut * -1.4 * 0. + gut * 1.2) * smoothstep(.2, 1., iA.w)); } else n = vec3(d, 0.); if (abs(e.y) > .5) n = vec3(0., 0., e.y); if (e.z > .5) n = vec3(d, 0.); }
  w = iA.xyz + qr(iQ, p); n = qr(iQ, n); }
`;
export class BookMesh {
  constructor(R, cast, tex, geo, cap, shadow = true) {
    const g = geometry(cast, geo, true); this.at = {}; this.cap = cap; for (const k of ['iA', 'iQ', 'iB', 'iC']) { const b = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); this.at[k] = b; } g.instanceCount = 0; this.g = g;
    const m = this.mesh = new THREE.Mesh(g, program(MBOOK_XF + `uniform mat4 viewMatrix, projectionMatrix; out vec3 vP, vN, vL3; out vec4 vB, vC; out float vE; flat out float vBind; out vec2 vSz; void main(){ xf(vP, vN); vB = bk; vE = e.x; vC = iC; vBind = iB.w; vSz = iB.xy; vL3 = probe(vP, vN); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`, /* glsl */`in vec3 vP, vN, vL3; in vec4 vB, vC; in float vE; flat in float vBind; in vec2 vSz; uniform sampler2D uMap, uNrm, uArt, uPaper; out vec4 outC;
mat3 frame(vec3 N, vec3 p, vec2 uv){ vec3 a = dFdx(p), b = dFdy(p); vec2 c = dFdx(uv), d = dFdy(uv); vec3 b2 = cross(b, N), a2 = cross(N, a); vec3 T = b2 * c.x + a2 * d.x, B = b2 * c.y + a2 * d.y; float m = 1. / sqrt(max(max(dot(T, T), dot(B, B)), 1e-12)); return mat3(T * m, B * m, N); }
void main(){ vec3 N = normalize(vN); Surf s; s.n = s.ng = N; s.metal = 0.; s.trans = 0.; s.sheen = 0.; s.specK = 1.; s.l3 = vL3; s.rough = .8; float gl = vC.x; vec3 em = vec3(0.); vec3 gold = vec3(1., .62, .22); float puls = .75 + .25 * sin(uTime * 2.6 + vC.z * 6.28);
  if (vE < .5 || vE > 3.5) { vec2 uv; if (vE > 3.5) uv = vec2((vBind + clamp(vB.x * .5 + .5, .02, .98)) / 16., .5 + (.5 - vB.z * .5) * .5); else { float x = vB.x > 0. ? vB.y : 1. - vB.y; uv = vec2((mod(vBind, 8.) + clamp(x, .008, .992)) / 8., (.5 - vB.z * .5) * .5); } vec2 dx = dFdx(vec2(vB.y, vB.z)) * vec2(.125, .25), dy = dFdy(vec2(vB.y, vB.z)) * vec2(.125, .25); vec2 q = vec2(uv.x, 1. - uv.y); s.alb = textureGrad(uMap, q, dx, dy).rgb * 1.25; vec3 t = textureGrad(uNrm, q, dx, dy).rgb; s.metal = smoothstep(.49, .515, t.b) * .85; s.rough = clamp(t.b > .5 ? (t.b - .5) * 2. : t.b * 2., .12, 1.); s.n = normalize(frame(N, vP, uv) * vec3((t.rg * 2. - 1.) * .9, 1.)); em = s.alb * s.metal * gl * gold * 1.6 * puls; }
  else if (vE < 1.5) { s.alb = vec3(.40, .20, .13); }
  else if (vE < 2.5) { float x = vB.x > 0. ? vB.y : 1. - vB.y; vec2 uv = vec2(x, vB.z * .5 + .5); vec3 pap = texture(uPaper, vec2(uv.x * .18 + .02, uv.y * .1 + .02)).rgb * 1.10; s.alb = pap; vec2 m = abs(uv - .5); float bx = max(m.x * vSz.x, m.y * vSz.y); float edge = max(m.x - .40, m.y - .43);
    if (vB.x > 0.) { vec2 a = (uv - vec2(.10, .07)) / vec2(.80, .86); if (all(greaterThan(a, vec2(0.))) && all(lessThan(a, vec2(1.)))) { vec3 art = texture(uArt, vec2((vC.w + mix(.03, .97, a.x)) / 4., a.y)).rgb; s.alb = mix(pap, art * 1.1 * (pap + .25), .88); em += art * gl * .30; } float fr = smoothstep(.012, .006, abs(max(m.x - .40, m.y - .43) * 1. - .012)); s.alb = mix(s.alb, vec3(.55, .32, .10), fr); }
    else { float l = uv.y * 17.; float ln = smoothstep(.16, .10, abs(fract(l) - .5)) * step(.10, uv.x) * step(uv.x, .90 - .35 * step(.86, h11(floor(l) + vC.z * 31.))) * step(1.5, l) * step(l, 15.5); float wd = smoothstep(.12, .3, fract(uv.x * 9. + h11(floor(l)) * 5.) * smoothstep(1., .85, fract(uv.x * 9. + h11(floor(l)) * 5.)) * 2.); vec2 cp = (uv - vec2(.20, .17)) / vec2(.10, .075); float cap = step(max(abs(cp.x), abs(cp.y)), 1.); s.alb = mix(pap, vec3(.16, .09, .05), ln * wd * .75 * (1. - cap)); s.alb = mix(s.alb, vec3(.62, .10, .08), cap * .9); s.alb = mix(s.alb, vec3(.9, .65, .2), cap * smoothstep(.8, .6, length(cp)) ); }
    s.l3 *= mix(.45, 1., smoothstep(0., .22, vB.y)); s.trans = .25; em += gold * gl * (exp(-vB.y * 6.) * 1.5 + .16) * puls; }
  else { float ln = sin(vB.w * 90.) * .10; s.alb = vec3(.66, .55, .39) * (.92 + ln); s.l3 *= .85; em += gold * gl * (1.4 + sin(vB.w * 60. + uTime * 3.) * .5) * puls; }
  outC = fogged(lit(s, vP) + em, vP); }`, { probe: true, side: THREE.DoubleSide, uniforms: { uMap: { value: tex.bindings_c }, uNrm: { value: tex.bindings_n }, uArt: { value: tex.glass_c }, uPaper: { value: tex.paper_c } } })); m.frustumCulled = false; m.name = geo; R.scene.add(m); if (shadow) { m.layers.enable(L_DYN); m.userData.depth = depthMaterial(MBOOK_XF + DEPTH_MAIN); R.dynamics.push(m); }
  }
  put(i, p, open, q, w, h, t, bind, glow, curl, seed, art) { const { iA, iQ, iB, iC } = this.at, k = i * 4; iA.array[k] = p.x; iA.array[k + 1] = p.y; iA.array[k + 2] = p.z; iA.array[k + 3] = open; iQ.array[k] = q.x; iQ.array[k + 1] = q.y; iQ.array[k + 2] = q.z; iQ.array[k + 3] = q.w; iB.array[k] = w; iB.array[k + 1] = h; iB.array[k + 2] = t; iB.array[k + 3] = bind; iC.array[k] = glow; iC.array[k + 1] = curl; iC.array[k + 2] = seed; iC.array[k + 3] = art; }
  commit(n) { this.g.instanceCount = n; this.mesh.visible = n > 0; for (const k in this.at) { this.at[k].clearUpdateRanges(); this.at[k].addUpdateRange(0, n * 4); this.at[k].needsUpdate = true; } }
}
void U;
