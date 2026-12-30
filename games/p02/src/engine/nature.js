// 葉・草・花・水。どれも頂点側だけで揺れ、育ち、返事をする
import * as THREE from 'three';
import { U, program, depthMaterial, PROBE_VERT, VERT_STATIC, LSCALE } from './shading.js';
import { L_STATIC } from './render.js';

// ---- 水 -----------------------------------------------------------------------------------------
export function waterMaterial(grow, ripples) {
  return program(VERT_STATIC, /* glsl */`
in vec3 vP, vN, vC, vL3; in vec2 vUv; uniform vec4 uRip[4]; out vec4 outC;
float W(vec2 q, vec2 fl, float t){ return vnoise(vec3(q * 2.1 + fl * .8, t * .45)) * .55 + vnoise(vec3(q * 5.3 + vec2(t * .3, -t * .2) + fl * 1.6, t * .8)) * .25 + vnoise(vec3(q * 11. + fl * 2.6, t * 1.2)) * .10; }
// vUv.x＝水の深さ、vUv.y＝流れの強さ（溝では外へ流れる）
float H(vec2 p){ float t = uTime, f = clamp(vUv.y, 0., 1.); float h = f < .99 ? W(p, vec2(0.), t) : 0.; if (f > .01) h = mix(h, W(p, vec2(-1.6 * t, 0.), t) * 1.3, f); h *= .055;
  for (int i = 0; i < 4; i++) { float a = t - uRip[i].z; if (a < 0. || a > 5.) continue; float d = distance(vP.xz, uRip[i].xy); h += uRip[i].w * .05 * sin((d - a * 1.5) * 11.) * exp(-pow((d - a * 1.5) * 1.7, 2.)) * exp(-a * .8); } return h; }
void main(){ vec2 e = vec2(.035, 0.); float h0 = H(vP.xz); vec3 N = normalize(vec3(h0 - H(vP.xz + e.xy), .035, h0 - H(vP.xz + e.yx))); vec3 V = normalize(uCam - vP); float nv = max(dot(N, V), .02); float f = .02 + .98 * pow(1. - nv, 5.);
  vec3 l = vL3.r * uSky + vL3.g * uBounce * .6 + vL3.b * uLamp; vec3 sun = sunAt(vP, vec3(0., 1., 0.)); vec3 R = reflect(-V, N); R.y = abs(R.y);
  float ca = pow(1. - abs(vnoise(vec3(vP.xz * 2.6, uTime * .5)) * 2. - 1.), 6.) + pow(1. - abs(vnoise(vec3(vP.xz * 3.7 + 7., -uTime * .6)) * 2. - 1.), 6.);
  vec3 body = vC * (l * .62 + sun * .16) + sun * ca * .10 * vec3(.7, 1., .9); vec3 refl = envAt(vP, R, .05) * f + uSunCol * sunAt(vP, vec3(0., 1., 0.)).r / max(uSunCol.r, .01) * min(pow(max(dot(R, uSunDir), 0.), 420.) * 5., 1.6);
  float dp = vUv.x + (vnoise(vec3(vP.xz * 3., uTime * .35)) - .5) * .05 + .012 * sin(uTime * .9 + vP.x * .7), fo = (smoothstep(.060, .020, dp) * smoothstep(-.03, .004, dp) + .45 * smoothstep(.022, .0, abs(dp - .105 - .02 * sin(uTime * .7 + vP.z)))) * (.45 + .55 * vnoise(vec3(vP.xz * 17., uTime * .5))); // 水ぎわの泡
  float a = clamp(.06 + .54 * smoothstep(0., .34, dp) + f * .4, 0., 1.) * smoothstep(-.012, .05, dp); vec3 foam = vec3(.92, .96, .97) * (l * .8 + sun * .5); outC = vec4(mix(body * a + refl * smoothstep(-.01, .03, dp), foam, fo * .8), max(a, fo * .8)); }`, { defines: grow ? { GROW: 1 } : {}, uniforms: { uGrow: grow ?? { value: 1 }, uRip: { value: ripples } }, ...BLEND });
}
const BLEND = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
export { BLEND };
export function fallMaterial(grow) {
  return program(VERT_STATIC, /* glsl */`
in vec3 vP, vN, vC, vL3; in vec2 vUv; out vec4 outC;
void main(){ float d = vUv.y - 9.; float w = vUv.x / (.86 * (1. + .75 * pow(clamp(d / 15., 0., 1.), .74))); float t = uTime; float y = sqrt(max(d, 0.) + .15) * 2.6 - t * 2.4; float n = vnoise(vec3(w * 9., y * 1.3, 1.)) * .5 + vnoise(vec3(w * 23., y * 2.4, 5.)) * .35 + vnoise(vec3(w * 47., y * 4.2, 9.)) * .2;
  float br = smoothstep(.25, 1., d / 13.); float a = smoothstep(.30 + br * .32, .85, n + .35 * (1. - br)) * smoothstep(1., .78, abs(w) + (n - .5) * .3) * smoothstep(1., .45, d / 15.); a = max(a, (1. - smoothstep(0., 1.6, d)) * .6 * smoothstep(1., .9, abs(w)));
  vec3 l = uSky * .75 + uBounce * .1 + uSunCol * .28; vec3 c = mix(vC, vec3(.94, .97, 1.), smoothstep(.2, .8, n) * .75 + .1) * l; outC = vec4(c * a, a); }`, { defines: grow ? { GROW: 1 } : {}, uniforms: { uGrow: grow ?? { value: 1 } }, side: THREE.DoubleSide, ...BLEND });
}
export function moonMaterial(glow) {
  return program(VERT_STATIC, /* glsl */`in vec3 vP, vN, vC, vL3; in vec2 vUv; uniform float uGlow; out vec4 outC;
void main(){ vec3 N = normalize(vN), V = normalize(uCam - vP); float n = vnoise(vP * 7.) * .6 + vnoise(vP * 17.) * .3 + vnoise(vP * 39.) * .15; float cr = smoothstep(.42, .5, vnoise(vP * 11. + 3.)) ; vec3 c = mix(vec3(.80, .66, .40), vec3(1., .90, .66), n) * (.82 + .18 * cr); float nv = max(dot(N, V), 0.);
  outC = fogged(c * (vL3.r * uSky + uLamp * .3) + c * uGlow * (.55 + .9 * nv), vP); }`, { uniforms: { uGlow: glow } });
}

// ---- 葉・草・花 ----------------------------------------------------------------------------------
const rng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
function geo(P, C, I, extra) { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('part', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); if (extra) for (const k in extra) g.setAttribute(k, extra[k]); return g; }

// 小枝：主脈で折れた葉が数枚
function sprig(n, len, wid, seed, up = .5) {
  const r = rng(seed), P = [], C = [], I = []; for (let i = 0; i < n; i++) {
    const a = i * 2.4 + r(), el = up * r() + .1, d = new THREE.Vector3(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)), b = d.clone().multiplyScalar(len * .35 * r()).add(new THREE.Vector3((r() - .5) * len, (r() - .3) * len, (r() - .5) * len)), L = len * (.75 + .5 * r()), s = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 1, 0)).normalize(), u = new THREE.Vector3().crossVectors(s, d), m = b.clone().addScaledVector(d, L * .45), tip = b.clone().addScaledVector(d, L).addScaledVector(u, -L * .16), k = P.length / 3, w = L * wid;
    for (const [p, t] of [[b, 0], [m.clone().addScaledVector(s, w).addScaledVector(u, w * .35), .5], [m.clone().addScaledVector(s, -w).addScaledVector(u, w * .35), .5], [tip, 1]]) { P.push(p.x, p.y, p.z); C.push(u.x, u.y, u.z, t + Math.floor(r() * 8) * 2); } I.push(k, k + 1, k + 3, k, k + 3, k + 2);
  } return geo(P, C, I);
}
const LEAF_XF = /* glsl */`
in vec3 position; in vec4 part; in vec4 iA, iB; uniform float uGrow, uSz; uniform vec4 uShake[3]; uniform mat4 viewMatrix, projectionMatrix; out float vK; out float vT;
vec3 leafP(out vec3 n){ float id = h13(iA.xyz * 7.7); vK = id; vT = mod(part.w, 2.); vec3 up = normalize(iB.xyz), s = normalize(cross(up, vec3(.31, .2, .93))), f = cross(s, up); mat3 M = mat3(s, up, f); float g = smoothstep(id * .72, id * .72 + .28, uGrow); g = g * (1. + .25 * sin(g * 3.14));
  vec3 p = M * position * iA.w * uSz * max(g, .0001); n = normalize(M * part.xyz); float fl = floor(part.w * .5) * .8; p += iA.xyz; float w = uWind * (.5 + .5 * sin(uTime * .37 + iA.x * .3)); p += vec3(sin(uTime * 1.7 + iA.x * 1.3 + fl), .5 * sin(uTime * 2.3 + iA.z * 1.7 + fl), cos(uTime * 1.5 + iA.z * 1.1)) * .022 * w * (1. + vT);
  for (int i = 0; i < 3; i++) { float t = uTime - uShake[i].z; if (t < 0. || t > 3.) continue; float d = distance(iA.xz, uShake[i].xy); p += vec3(sin(t * 19. + iA.y * 2.), .6 * sin(t * 23. + iA.x * 3.), cos(t * 17. + iA.z)) * .07 * exp(-t * 1.8) * smoothstep(uShake[i].w, uShake[i].w * .4, d); } return p; }
`;
const LEAF_FRAG = /* glsl */`
in vec3 vP, vN, vL3; in float vK, vT; uniform vec3 uC0, uC1, uC2; out vec4 outC;
void main(){ vec3 N = normalize(vN); vec3 V = normalize(uCam - vP); if (dot(N, V) < 0.) N = -N; Surf s; s.n = s.ng = normalize(N + vec3(0., .35, 0.)); s.metal = 0.; s.rough = .52; s.sheen = 0.; s.specK = .8; s.trans = 1.; vec3 c = mix(uC0, uC1, fract(vK * 7.)); c = mix(c, uC2, step(.86, fract(vK * 13.)) * .8); s.alb = c * (.72 + .42 * vT); s.l3 = vL3; outC = fogged(lit(s, vP), vP); }`;

export class Nature {
  constructor(W) {
    this.W = W; this.shakes = [0, 1, 2].map(() => new THREE.Vector4(0, 0, -99, 1)); this.si = 0; this.hallGrow = { value: 1 }; this.bloom = Array.from({ length: 11 }, () => new THREE.Vector2(-99, 0)); // x=咲き始めた時刻 y=1 なら開いている
    const big = sprig(7, .15, .30, 3, .9), small = sprig(6, .12, .30, 8, .9), cy = sprig(7, .15, .11, 5, 1.4);
    this.leaves('tree_leaves', big, 1.25, this.hallGrow, [[.050, .115, .020], [.095, .190, .030], [.22, .20, .04]]); this.leaves('leaves_forest', small, 1.35, W.growU('forest.2'), [[.040, .100, .018], [.085, .165, .028], [.16, .17, .035]]); this.leaves('leaves_star', cy, 1.5, W.growU('star.2'), [[.020, .055, .040], [.040, .085, .058], [.05, .10, .09]]);
    this.grass(); this.flowers();
  }
  shake(x, z, r = 3) { this.shakes[this.si++ % 3].set(x, z, U.uTime.value, r); }
  leaves(name, base, sz, grow, col) {
    const s = this.W.inst(name); if (!s) return; const g = new THREE.InstancedBufferGeometry(); for (const k in base.attributes) g.setAttribute(k, base.attributes[k]); g.setIndex(base.index); const a = new Float32Array(s.n * 4), b = new Float32Array(s.n * 4); for (let i = 0; i < s.n; i++) { const q = i * 7; a.set([s.a[q], s.a[q + 1], s.a[q + 2], s.a[q + 6]], i * 4); b.set([s.a[q + 3], s.a[q + 4], s.a[q + 5], 0], i * 4); }
    g.setAttribute('iA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(b, 4)); g.instanceCount = s.n; const uniforms = { uGrow: grow, uSz: { value: sz }, uShake: { value: this.shakes }, uC0: { value: new THREE.Vector3(...col[0]) }, uC1: { value: new THREE.Vector3(...col[1]) }, uC2: { value: new THREE.Vector3(...col[2]) } };
    const m = new THREE.Mesh(g, program(LEAF_XF + `out vec3 vP, vN, vL3; void main(){ vec3 n; vP = leafP(n); vN = n; vL3 = probe(iA.xyz, normalize(iB.xyz)) * (.62 + .38 * fract(vK * 5.)); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`, LEAF_FRAG, { probe: true, uniforms, side: THREE.DoubleSide }));
    g.computeBoundingSphere = () => {}; { const b = new THREE.Box3(); const t = new THREE.Vector3(); for (let i = 0; i < s.n; i++) b.expandByPoint(t.set(s.a[i * 7], s.a[i * 7 + 1], s.a[i * 7 + 2])); g.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += .5; } m.name = name; m.layers.enable(L_STATIC); m.userData.depth = depthMaterial(LEAF_XF + 'void main(){ vec3 n; vec3 p = leafP(n); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }', {}, uniforms); this.W.R.scene.add(m); this.W.R.statics.push(m); (this.leafMeshes ??= {})[name] = m;
  }
  grass() {
    const r = rng(5), P = [], C = [], I = []; for (let i = 0; i < 9; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * .11, x = Math.cos(a) * d, z = Math.sin(a) * d, H = .09 + r() * .12, le = r() * .08 + .02, b = r() * 6.28, w = .0062, sx = Math.cos(b) * w, sz = Math.sin(b) * w, lx = -Math.sin(b) * le, lz = Math.cos(b) * le, k = P.length / 3; const put = (px, py, pz, t) => { P.push(px, py, pz); C.push(-Math.sin(b), .7, Math.cos(b), t); }; put(x - sx, 0, z - sz, 0); put(x + sx, 0, z + sz, 0); put(x - sx * .8 + lx * .35, H * .55, z - sz * .8 + lz * .35, .55); put(x + sx * .8 + lx * .35, H * .55, z + sz * .8 + lz * .35, .55); put(x + lx, H, z + lz, 1); I.push(k, k + 1, k + 3, k, k + 3, k + 2, k + 2, k + 3, k + 4); }
    const base = geo(P, C, I); for (const [name, area, grow] of [['grass_base', null, { value: 1 }], ['grass_forest', 'forest', this.W.growU('forest.1')], ['grass_sea', 'sea', this.W.growU('sea.2')], ['grass_star', 'star', this.W.growU('star.1')]]) {
      const s = this.W.inst(name); if (!s) continue; const g = new THREE.InstancedBufferGeometry(); for (const k in base.attributes) g.setAttribute(k, base.attributes[k]); g.setIndex(base.index); const a = new Float32Array(s.n * 4), b = new Float32Array(s.n * 2), or = Uint32Array.from({ length: s.n }, (_, i) => i), rs = rng(11), ct = new THREE.Vector3(); for (let i = s.n - 1; i > 0; i--) { const j = rs() * (i + 1) | 0, q = or[i]; or[i] = or[j]; or[j] = q; } /* 遠くではまばらに描けるように、順番を混ぜておく */ for (let i = 0; i < s.n; i++) { const o = or[i] * 6; a.set([s.a[o], s.a[o + 1], s.a[o + 2], s.a[o + 3]], i * 4); b.set([s.a[o + 4], s.a[o + 5]], i * 2); ct.x += s.a[o] / s.n; ct.y += s.a[o + 1] / s.n; ct.z += s.a[o + 2] / s.n; } g.setAttribute('iA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(b, 2)); g.instanceCount = s.n; g.boundingSphere = new THREE.Sphere(area ? ct : new THREE.Vector3(), area ? 11 : 26); (this.lods ??= []).push({ g, n: s.n, c: g.boundingSphere.center, r: area ? 9 : 19 });
      const m = new THREE.Mesh(g, program(/* glsl */`in vec3 position; in vec4 part, iA; in vec2 iB; uniform float uGrow; uniform vec4 uFoot; uniform mat4 viewMatrix, projectionMatrix; out vec3 vP, vN, vL3, vC; out float vT;
void main(){ float c = cos(iB.x), s = sin(iB.x); mat2 M = mat2(c, s, -s, c); vec3 p = position * iA.w * vec3(1., 1.15, 1.); p.xz = M * p.xz; vec3 n = part.xyz; n.xz = M * n.xz; float id = h13(iA.xyz * 3.1); p *= smoothstep(id * .6, id * .6 + .4, uGrow); vT = part.w; float w = sin(uTime * 1.6 + iA.x * .9 + iA.z * .5) * .5 + sin(uTime * 2.9 + iA.x * 2.) * .2; p.xz += vec2(1., .5) * w * .05 * vT * vT * uWind * 2.; vec3 q = iA.xyz + p; vec2 f = q.xz - uFoot.xz; float d = length(f); q.xz += normalize(f + 1e-4) * smoothstep(.55, .1, d) * .16 * vT * step(abs(uFoot.y - iA.y), .8); q.y -= smoothstep(.5, .1, d) * .06 * vT;
  vP = q; vN = normalize(mix(vec3(0., 1., 0.), n, .45)); vL3 = probe(iA.xyz + vec3(0., .1, 0.), vec3(0., 1., 0.)) * mix(.42, 1.05, vT); vec3 a = iB.y < .5 ? mix(vec3(.030, .068, .012), vec3(.135, .235, .040), vT) : iB.y < 1.5 ? mix(vec3(.018, .045, .045), vec3(.085, .165, .150), vT) : mix(vec3(.14, .13, .05), vec3(.36, .34, .15), vT); vC = a * (.75 + .5 * id); gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.); }`, /* glsl */`in vec3 vP, vN, vL3, vC; in float vT; out vec4 outC; void main(){ Surf s; s.n = s.ng = normalize(vN); s.metal = 0.; s.rough = .62; s.sheen = 0.; s.specK = .5; s.trans = .55 * vT; s.alb = vC; s.l3 = vL3; outC = fogged(lit(s, vP), vP); }`, { probe: true, side: THREE.DoubleSide, uniforms: { uGrow: grow, uFoot: (this.foot ??= { value: new THREE.Vector4(0, -99, 0, 0) }) } })); m.name = name; this.W.R.scene.add(m);
    }
  }
  lod(p) { for (const l of this.lods ?? []) { const d = Math.hypot(p.x - l.c.x, p.y - l.c.y, p.z - l.c.z) - l.r; l.g.instanceCount = l.n * [1, .62, .36][this.W.R.level] * Math.min(1, Math.max(.16, 1 - (d - 3) / 20)) | 0; } }
  flowers() {
    // part: 0 茎 1 葉 2 花びら 3 芯
    const P = [], C = [], I = [], n = 9; const tri = (...v) => I.push(...v); for (let i = 0; i <= 4; i++) { const t = i / 4; for (const s of [-1, 1]) { P.push(s * .5, t, 0); C.push(0, 0, t, s); } if (i < 4) { const k = i * 2; tri(k, k + 1, k + 3, k, k + 3, k + 2); } }
    for (let j = 0; j < 2; j++) { const k = P.length / 3; for (const [u, v] of [[0, 0], [.5, 1], [.5, -1], [1, 0]]) { P.push(v, u, 0); C.push(1, j * 2.6 + .4, u, v); } tri(k, k + 1, k + 3, k, k + 3, k + 2); }
    for (let j = 0; j < n; j++) { const k = P.length / 3; const pr = [[0, .22], [.4, .85], [.75, 1], [.93, .62], [1, 0]]; for (const [u, w] of pr) for (const s of w ? [-1, 0, 1] : [0]) { P.push(s * w, u, 0); C.push(2, j / n * 6.28318, u, s); } for (let q = 0; q < 3; q++) for (let e = 0; e < 2; e++) { const a = k + q * 3 + e; tri(a, a + 1, a + 4, a, a + 4, a + 3); } tri(k + 9, k + 10, k + 12, k + 10, k + 11, k + 12); }
    { const k = P.length / 3; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; P.push(Math.cos(a), 0, Math.sin(a)); C.push(3, 0, 0, 0); } P.push(0, .55, 0); C.push(3, 0, 1, 0); for (let i = 0; i < 8; i++) tri(k + i, k + 8, k + (i + 1) % 8); }
    const s = this.W.inst('flowers'); if (!s) return; const g = geo(P, C, I), a = new Float32Array(s.n * 4), b = new Float32Array(s.n * 4); this.beds = {}; for (let i = 0; i < s.n; i++) { const q = i * 8; a.set([s.a[q], s.a[q + 1], s.a[q + 2], s.a[q + 3]], i * 4); b.set([s.a[q + 4], s.a[q + 5], s.a[q + 6], s.a[q + 7]], i * 4); const bd = (this.beds[s.a[q + 5]] ??= []); bd.push([s.a[q], s.a[q + 1], s.a[q + 2]]); } g.setAttribute('iA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(b, 4)); g.instanceCount = s.n;
    const pal = [[.86, .80, .70, .55, .30, .42], [.74, .16, .10, .80, .42, .10], [.40, .22, .62, .72, .52, .82], [.86, .54, .12, .90, .78, .36], [.34, .46, .90, .70, .82, 1.0], [.62, .42, .86, .86, .74, .96], [.80, .82, .92, .60, .66, .90], [.90, .46, .50, .96, .80, .74], [.88, .80, .64, .92, .62, .30], [.52, .42, .80, .82, .74, .92], [.92, .74, .30, .96, .90, .66]]; const cA = pal.map((p) => new THREE.Vector3(p[0], p[1], p[2])), cB = pal.map((p) => new THREE.Vector3(p[3], p[4], p[5]));
    const m = new THREE.Mesh(g, program(/* glsl */`in vec3 position; in vec4 part, iA, iB; uniform vec2 uBloom[11]; uniform vec3 uPA[11], uPB[11]; uniform float uGF, uGS; uniform mat4 viewMatrix, projectionMatrix; out vec3 vP, vN, vL3, vC; out float vG;
void main(){ int bed = int(iB.y + .5); float t = uTime - uBloom[bed].x - iB.z * .055; float o = uBloom[bed].y * (t < 0. ? 0. : 1. - exp(-t * 2.2) * cos(t * 5.)); float sc = 1.55 * iA.w * (bed < 4 ? smoothstep(iB.w * .5, iB.w * .5 + .5, uGF) : bed < 7 ? smoothstep(iB.w * .5, iB.w * .5 + .5, uGS) : 1.); float H = .15 + .09 * iB.w; float c = cos(iB.x), s = sin(iB.x); vec3 lean = vec3(sin(iB.x * 3.) * .05, H, cos(iB.x * 5.) * .05); float w = (sin(uTime * 1.4 + iA.x * 2.) + .4 * sin(uTime * 2.7 + iA.z * 3.)) * .016 * uWind * 2.; lean.xz += w; vec3 p, n; vG = 0.; float kind = part.x;
  vec3 R = normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0]));
  if (kind < .5) { float u = part.z; p = lean * vec3(u * u, u, u * u) + R * part.w * .0035; n = normalize(uCam - iA.xyz); vC = mix(vec3(.03, .07, .015), vec3(.10, .20, .04), u); }
  else if (kind < 1.5) { float a = part.y + iB.x; vec3 d = vec3(cos(a), .75, sin(a)), sd = vec3(-sin(a), 0., cos(a)); p = d * part.z * .13 * vec3(1., 1. - part.z * .5, 1.) + sd * part.w * .018 + vec3(0., .015, 0.); n = normalize(vec3(-d.x * .5, 1., -d.z * .5)); vC = vec3(.07, .16, .03); }
  else { vec3 ax = normalize(lean + vec3(0., .1, 0.)); if (kind < 2.5) { float a = part.y, u = part.z; float op = mix(.22, 1.42, o) + .10 * mod(part.y * 1.4324, 2.); float bend = mix(-.5, .55, o); float th = op + bend * u; float L = .082 * mix(.62, 1., o); float r = sin(op) * L * u + (sin(th) - sin(op)) * L * u * .5, y = cos(op) * L * u + (cos(th) - cos(op)) * L * u * .5; float wd = .026 * mix(.55, 1., o) * position.x; vec3 d = vec3(cos(a), 0., sin(a)), sd = vec3(-sin(a), 0., cos(a)); p = d * (r + .007) + vec3(0., y - abs(part.w) * -.006, 0.) + sd * wd; n = normalize(-d * cos(th) + vec3(0., sin(th), 0.) + sd * part.w * .35); vC = mix(uPB[bed], uPA[bed], smoothstep(.1, .75, u)) * (.86 + .14 * abs(part.w)); vG = o * .10; }
    else { p = position * vec3(.016, .016, .016) * mix(.7, 1., o) + vec3(0., .004, 0.); n = normalize(position + vec3(0., .4, 0.)); vC = vec3(.72, .42, .07); vG = o * .25; } p += lean; }
  p *= sc; p.xz = mat2(c, s, -s, c) * p.xz; n.xz = mat2(c, s, -s, c) * n.xz; vP = iA.xyz + p; vN = n; vL3 = probe(iA.xyz + vec3(0., .2, 0.), vec3(0., 1., 0.)) * mix(.5, 1., clamp(p.y * 5., 0., 1.)); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`, /* glsl */`in vec3 vP, vN, vL3, vC; in float vG; out vec4 outC; void main(){ vec3 N = normalize(vN), V = normalize(uCam - vP); if (dot(N, V) < 0.) N = -N; Surf s; s.n = s.ng = N; s.metal = 0.; s.rough = .6; s.sheen = .3; s.specK = .6; s.trans = .7; s.alb = vC * vC; s.l3 = vL3; outC = fogged(lit(s, vP) + vC * vC * vG * .5, vP); }`, { probe: true, side: THREE.DoubleSide, uniforms: { uBloom: { value: this.bloom }, uPA: { value: cA }, uPB: { value: cB }, uGF: this.W.growU('forest.3'), uGS: this.W.growU('star.2') } })); m.frustumCulled = false; this.W.R.scene.add(m);
  }
}
