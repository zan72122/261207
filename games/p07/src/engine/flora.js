// 草・麦・花・木。近いものほど細かく、遠いものは少ない面で描く
import * as T from 'three';
import { mat, cast, U, rng, clamp } from './common.js';
import { geom, deq } from './assets.js';
import { villageMat } from './village.js';
import { GRASS } from './terrain.js';

const LEAF_V = /* glsl */`
in vec4 aP, aN, aC; in vec2 aW; in mat4 instanceMatrix; in vec4 iA; out vec3 vW, vN, vC; out vec2 vK; out vec4 vI; uniform float uSw;
void main(){ mat4 M = modelMatrix * instanceMatrix; vec4 w = M * vec4(aP.xyz, 1.); vN = normalize(mat3(M) * aN.xyz); vec3 o = instanceMatrix[3].xyz; float ph = h12(o.xz) + aW.y;
  #ifdef CROP
  float h = aW.x; vec2 d = w.xz - uMe.xy; float r = length(d); float k = (1. - smoothstep(.12, uMe.w, r)) * h; w.xz += d / max(r, .05) * k * .34; w.y -= k * .16; // 姫をよける
  w.xyz = mix(vec3(o.x, w.y, o.z), w.xyz, 1.); float c = iA.w; w.xyz = o + (w.xyz - o) * vec3(1. - c * .6, 1. - c, 1. - c * .6) * step(1.5, distance(o.xz, uCam.xz) + max(0., uCam.y - o.y - 2.)); // 目のすぐ前の茎は出さない
  #endif
  w.xyz += jig(w.xyz) + wind(vec3(o.x, w.y, o.z), aW.x * uSw, ph); vW = w.xyz; vC = aC.rgb * aC.rgb * iA.rgb; vK = vec2(aW.x, lampAt(w.xz)); vI = iA; gl_Position = projectionMatrix * viewMatrix * w; }`;
const LEAF_F = /* glsl */`
in vec3 vW, vN, vC; in vec2 vK; in vec4 vI; uniform float uTr;
void main(){
  #ifdef DEPTH
  oC = vec4(1.); return;
  #endif
  vec3 V = normalize(uCam - vW), N = normalize(vN); if (!gl_FrontFacing) N = mix(-N, N, .5); N = normalize(N + vec3(0., .15, 0.)); vec3 al = vC;
  if (uSee.w > 0.){ vec3 a = uSee.xyz - uCam; float L = length(a); vec3 d = a / L; float t = dot(vW - uCam, d); if (t < L - .5 && t > 0.){ float r = length(vW - uCam - d * t) / (t * .30 + .2); float k = uSee.w * (1. - smoothstep(.5, 1., r)); if (fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715)))) < k * .94) discard; } }
  #ifdef CROP
  float ao = .30 + .70 * smoothstep(0., .75, vK.x);
  #else
  float ao = .62 + .38 * smoothstep(0., .8, vK.x);
  #ifdef TREE
  float dd = distance(uCam, vW), nr = 1. - smoothstep(16., 34., dd); if (nr > 0.){ vec3 g = vW * 8.5; float a1 = vn(g.xy + g.z * .8), a2 = vn(g.zy * 1.9 + g.x * 1.3); N = normalize(N + (vec3(a1, a2, a1 * .5 + a2 * .5) - .5) * 1.1 * nr); al *= mix(1., .58 + .46 * a1 + .42 * a2, nr); }
  #endif
  #endif
  float sh = shadow(vW, vec3(0., 1., 0.) * .5); vec3 c = lit(al, N, vW, vec3(ao, .07 * ao, vK.y * .10), sh, .35, uTr * ao); float nv = max(dot(N, V), 0.); c += uSunC * sh * ggx(N, V, uSun, .5) * .10 * ao; oC = vec4(fogged(c, vW), 1.); }`;
const MD = {};
function leafMat(d, sw, tr) { const k = JSON.stringify([d, sw, tr]); return MD[k] ||= mat({ v: LEAF_V, f: LEAF_F, d, side: T.DoubleSide, u: { uSw: { value: sw }, uTr: { value: tr } } }); }

// 散らして置く物。{x,y,z,r,s,k(種類),c(色),d(消え具合)} を、離れ具合で二段の細かさに振り分ける
export class Scatter {
  constructor(W, scene, kinds, items, o) {
    this.items = items; this.o = o; this.k = kinds.map((n, i) => { const cap = items.filter(q => q.k === i).length || 1; return ['', '_1'].map((s, l) => { const d = W.flora[n + s], g = geom(W, d, 'flora'); return this.inst(g, leafMat({ ...(o.def || {}), ...(o.trunk ? { TREE: 1 } : {}) }, o.sway, o.tr), deq(d), cap, scene, o.cast ? leafMat({ ...(o.def || {}), DEPTH: 1 }, o.sway, o.tr) : null, o, l); }).concat(o.trunk ? [this.inst(geom(W, W.trunk[n]), villageMat({ INST: 1 }), deq(W.trunk[n]), cap, scene, villageMat({ INST: 1, DEPTH: 1 }), { wide: true }, 0)] : []); });
    this.M = new T.Matrix4(); this.R = new T.Matrix4(); this.last = new T.Vector3(1e9, 0, 0); this.dirty = true; this.V = new T.Vector3(); for (const q of items) { q.m = new T.Matrix4().makeRotationY(q.r).scale(this.V.set(q.s, q.s * (q.h || 1), q.s)).setPosition(q.x, q.y, q.z); }
  }
  inst(g, m, q, cap, scene, dm, o, l) { const a = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4); g.setAttribute('iA', a); const i = new T.InstancedMesh(g, m, cap); i.frustumCulled = false; i.count = 0; i.renderOrder = 10; scene.add(i); if (dm) cast(i, dm, true, o.wide !== false); return { i, a, q, n: 0 }; }
  update(cam, fr, q = 1) {
    const o = this.o; if (!this.dirty && !o.cull && this.last.distanceToSquared(cam) < 1) return; this.last.copy(cam); this.dirty = false; for (const k of this.k) for (const e of k) e.n = 0;
    const n2 = (o.near * q) ** 2, f2 = o.far ? (o.far * q) ** 2 : 1e12, P = fr?.planes, put = (e, it, dd) => { this.M.multiplyMatrices(it.m, e.q); this.M.toArray(e.i.instanceMatrix.array, e.n * 16); const a = e.a.array, b = e.n * 4; a[b] = it.c[0]; a[b + 1] = it.c[1]; a[b + 2] = it.c[2]; a[b + 3] = dd; e.n++; };
    for (const it of this.items) {
      if (it.off || it.d >= 1) continue; const dx = it.x - cam.x, dz = it.z - cam.z, r = dx * dx + dz * dz; if (r > f2) continue;
      if (o.cull && P) { let ok = true; for (let i = 0; i < 6 && ok; i++) { const p = P[i]; if (p.normal.x * it.x + p.normal.y * (it.y + .5) + p.normal.z * it.z + p.constant < -o.cull) ok = false; } if (!ok) continue; }
      if (o.thin && r > n2 * 3.2 && it.u > o.thin) continue; const e = this.k[it.k]; put(e[r < n2 ? 0 : 1], it, it.d || 0); if (e[2]) put(e[2], it, 0);
    }
    for (const k of this.k) for (const e of k) { e.i.count = e.n; e.i.visible = e.n > 0; e.i.instanceMatrix.needsUpdate = e.a.needsUpdate = true; }
  }
}

const GV = /* glsl */`
in vec4 aO; in vec2 aV; in vec4 iC; uniform sampler2D uG0, uG1, uG2, uHm; uniform vec4 uGr; out vec3 vW, vN, vC; out vec3 vB; out float vY;
${GRASS}
float hgt(vec2 p){ return texture(uHm, ((p / 144. + .5) * 288. + .5) / 289.).r; }
void main(){
  float q = iC.z; vec2 l = aO.xy; float c = q < 1.5 ? (q < .5 ? 1. : 0.) : (q < 2.5 ? -1. : 0.), s = q < 1.5 ? (q < .5 ? 0. : 1.) : (q < 2.5 ? 0. : -1.); l = mat2(c, s, -s, c) * l; vec2 p = iC.xy + l * uGr.x; vec2 uv = p / 144. + .5; vec2 r = aO.zw, r2 = h22(p * 7.13);
  vec3 g0 = texture(uG0, uv).rgb; vec2 g2 = texture(uG2, uv).rg; float me = 1. - max(max(g0.r * 1.15, g0.g * 1.25), max(g0.b * 1.3, g2.r * 1.2)); me = smoothstep(.30, .85, me + (r2.x - .5) * .3); float dist = distance(p, uCam.xz);
  float fade = smoothstep(uGr.z, uGr.z * .78, dist) * (uGr.y > 0. ? smoothstep(uGr.y * .86, uGr.y * 1.0, dist) : 1.); float cl = vn(p * .8), tl = vn(p * .19 + 4.); float H = (.10 + .13 * r.x * r.x + .11 * cl * tl) * (.65 + .7 * tl) * me * fade;
  if (H < .018){ gl_Position = vec4(2., 2., 2., 1.); return; }
  float y = hgt(p); float an = r.y * 6.283, h = aV.y; vec2 d = vec2(cos(an), sin(an)), side = vec2(-d.y, d.x); float w = uGr.w * (.7 + .6 * r2.y) * (1. - h * h * .92); float lean = (.25 + .5 * r2.x) * H;
  vec3 b = vec3(p.x, y - .01, p.y); vec3 o = b + vec3(side.x, 0., side.y) * aV.x * w + vec3(d.x, 0., d.y) * lean * h * h + vec3(0., H * h * (1. - .18 * h), 0.); vec2 e = p - uMe.xy; float R = length(e), k = (1. - smoothstep(.10, uMe.w, R)) * h; o.xz += e / max(R, .04) * k * H * .9; o.y -= k * H * .72;
  o += wind(b, H * h * h * 1.9, r.x); vW = o; vN = normalize(vec3(side.x * aV.x * .55 + d.x * -.35, 1., side.y * aV.x * .55 + d.y * -.35)); vec3 g1 = texture(uG1, uv).rgb; float L = lampAt(p); vB = vec3(g1.r * mix(.50, 1.05, h), g1.g * g1.g * .5, g1.b * g1.b * 6. * L); vec3 t = grassTone(p, g2.g); vC = t * mix(.50, 1.62, h) * (.82 + .36 * r2.y); vC = mix(vC, vC * vec3(1.35, 1.12, .62), step(.86, r2.x) * h); vY = h; gl_Position = projectionMatrix * viewMatrix * vec4(o, 1.); }`;
const GF = /* glsl */`in vec3 vW, vN, vC, vB; in float vY; void main(){ vec3 N = normalize(vN), V = normalize(uCam - vW); float sh = shadow(vW, vec3(0., .6, 0.)); vec3 c = lit(vC, N, vW, vB, sh, .3, 0.); float th = pow(max(dot(-V, uSun), 0.), 3.); c += vC * uSunC * sh * vY * (.25 + 1.1 * th); c += uSunC * sh * ggx(N, V, uSun, .42) * .05 * vY; oC = vec4(fogged(c, vW), 1.); }`;
export class Grass {
  constructor(scene, G0, o = {}) { // G0(x,z) = 草の生える割合（升を間引くのに使う）
    const R = rng(4); this.S = 3; this.H = 72; const n = Math.ceil(2 * this.H / this.S); this.n = n; this.ok = new Uint8Array(n * n); this.y = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let m = 0; for (let a = 0; a < 9; a++) m = Math.max(m, G0(-this.H + (i + (a % 3) * .5) * this.S, -this.H + (j + (a / 3 | 0) * .5) * this.S)); this.ok[j * n + i] = m > .2 ? 1 : 0; }
    const mk = (N, seg, w, r0, r1, cap) => { const V = [], O = [], I = []; for (let b = 0; b < N; b++) { const x = R(), z = R(), u = R(), v = R(), k = V.length / 2; for (let s = 0; s < seg; s++) for (const e of [-1, 1]) { V.push(e, s / seg); O.push(x - .5, z - .5, u, v); } V.push(0, 1); O.push(x - .5, z - .5, u, v); for (let s = 0; s < seg - 1; s++) { const a = k + s * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2); } I.push(k + seg * 2 - 2, k + seg * 2 - 1, k + seg * 2); }
      const g = new T.InstancedBufferGeometry(); g.setAttribute('aV', new T.BufferAttribute(new Float32Array(V), 2)); g.setAttribute('aO', new T.BufferAttribute(new Float32Array(O), 4)); const c = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4); g.setAttribute('iC', c); g.setIndex(I); g.instanceCount = 0; const m = new T.Mesh(g, mat({ v: GV, f: GF, side: T.DoubleSide, u: { uGr: { value: new T.Vector4(this.S, r0, r1, w) } } })); m.frustumCulled = false; m.renderOrder = 8; scene.add(m); return { m, g, c, r0, r1, cap, w }; };
    this.L = [mk(o.n0 || 900, 2, .0062, 0, 15, 90), mk(o.n1 || 330, 1, .0135, 15, 36, 260)];
  }
  update(cam, fr, gy, q = 1) { const S = this.S, n = this.n, H = this.H; for (const L of this.L) { const r1 = L.r1 * q, r0 = L.r0 * q; L.m.material.uniforms.uGr.value.set(S, r0, r1, L.w); let c = 0; const a = L.c.array, i0 = Math.max(0, Math.floor((cam.x - r1 + H) / S)), i1 = Math.min(n - 1, Math.floor((cam.x + r1 + H) / S)), j0 = Math.max(0, Math.floor((cam.z - r1 + H) / S)), j1 = Math.min(n - 1, Math.floor((cam.z + r1 + H) / S)); const sp = this.sp ||= new T.Sphere(); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { if (!this.ok[j * n + i]) continue; const x = (i + .5) * S - H, z = (j + .5) * S - H, d = Math.hypot(x - cam.x, z - cam.z); if (d > r1 + 2.2 || d < r0 - 2.4) continue; sp.center.set(x, gy(x, z), z); sp.radius = 2.4; if (!fr.intersectsSphere(sp) || c >= L.cap) continue; a.set([x, z, (i * 7 + j * 13) & 3, 0], c * 4); c++; } L.g.instanceCount = c; L.m.visible = c > 0; L.c.needsUpdate = true; } }
}
export const readImage = async u => { const b = await createImageBitmap(await (await fetch(u)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); const d = x.getImageData(0, 0, b.width, b.height).data; return { w: b.width, h: b.height, d, at(px, pz, k) { const i = Math.max(0, Math.min(b.width - 1, Math.floor((px / 144 + .5) * b.width))), j = Math.max(0, Math.min(b.height - 1, Math.floor((pz / 144 + .5) * b.height))); return d[(j * b.width + i) * 4 + k] / 255; } }; };
