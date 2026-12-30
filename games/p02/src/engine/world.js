// 焼いた世界（world.bin / world.json）を three.js のメッシュにする
import * as THREE from 'three';
import { U, stdMaterial, lampGlass, windowGlass, depthMaterial, DEPTH_STATIC, program, COMMON, PROBE_VERT, LSCALE } from './shading.js';
import { L_STATIC, L_DYN, L_GLASS } from './render.js';
import * as A from './assets.js';
import { waterMaterial, fallMaterial, moonMaterial, Nature } from './nature.js';

// 素材表：図版・粗さ・凹凸の強さ
export const MATS = {
  ashlar: { t: 'ashlar', bump: 1.2 }, flags: { t: 'flags', rough: .92, bump: 1.1 }, setts: { t: 'setts', bump: 1.0 }, mossstone: { t: 'mossstone' }, cliff: { t: 'cliff', bump: 1.2, two: 1 }, boulder: { t: 'boulder', bump: 1.1 }, plainseed: { t: 'linen', flat: 1, rough: .75, tint: [1.5, 1.45, 1.4] }, meadow: { t: 'meadow' }, woodland: { t: 'woodland' }, sand: { t: 'sand' }, bark: { t: 'bark', bump: 1.2 },
  oak: { t: 'oak', rough: .9 }, walnut: { t: 'walnut', rough: .82 }, rug_a: { t: 'rug_a', sheen: .35 }, rug_b: { t: 'rug_b', sheen: .35 }, dome_night: { t: 'dome_night', metal: 1 }, star_floor: { t: 'star_floor', metal: 1 }, trim: { t: 'trim' }, panel: { t: 'panel' }, net: { t: 'net' }, brass: { t: 'brass', metal: 1, rough: 1 },
  leather: { t: 'leather' }, velvet: { t: 'linen', sheen: 1.1, tint: [1.2, 1.2, 1.2] }, linen: { t: 'linen' }, seed: { t: 'sand', tint: [.95, .82, .62] }, paper: { t: 'paper', flat: 1, rough: 1.15 }, globe: { t: 'globe', flat: 1, rough: .5 }, gold: { t: 'brass', metal: 1, metalK: .82, rough: .85, bump: .35, tint: [1.45, 1.28, .92] }, iron: { t: 'iron', flat: 1, rough: .8 }, copper: { t: 'copper' },
  fern: { t: 'fiber', two: 1, trans: .8, bump: .5, tint: [1.35, 1.35, 1.35] }, cap: { t: 'cap', bump: .8, sheen: .25, tint: [1.25, 1.25, 1.25] }, fiber: { t: 'fiber', bump: .9, sheen: .3, tint: [1.2, 1.2, 1.2] }, coral: { t: 'sand', bump: 1.6, sheen: .6, tint: [1.5, 1.55, 1.75] }, shell: { t: 'sand', bump: .35, rough: .5, sheen: .4, two: 1, tint: [1.45, 1.6, 1.85] },
};
// 敷石の道がある所（1=庭 2=森 3=星）。向きと中心は tools/model の SPOT と同じ
const PATHS = { base: { k: 1, a: 0, d: 0, tint: [1, 1, 1] }, forest: { k: 2, a: Math.PI * 1.5, d: 30, tint: [1, 1, 1] }, star: { k: 3, a: Math.PI, d: 30.5, tint: [.52, .66, 1.05] } };
const CLAMP = new Set(['trim', 'dome_night', 'glass', 'panel', 'net', 'bindings']);

// 図書館の大きな形を、真上から見た 8 方位 × 内外の区画に分ける。画面の外の区画は描かずにすむ
function sectors(g, m) {
  const I = g.index.array, P = g.attributes.position.array, k = m.scale / 32767, B = Array.from({ length: 16 }, () => []), c = m.center;
  for (let i = 0; i < I.length; i += 3) { let x = 0, z = 0; for (let j = 0; j < 3; j++) { x += P[I[i + j] * 4]; z += P[I[i + j] * 4 + 2]; } x = x / 3 * k + c[0]; z = z / 3 * k + c[2]; B[(Math.floor((Math.atan2(x, z) / Math.PI + 1) * 4 + 1e-6) & 7) + (Math.hypot(x, z) > 9.6 ? 8 : 0)].push(I[i], I[i + 1], I[i + 2]); }
  return B.filter((b) => b.length).map((b) => { const h = new THREE.BufferGeometry(); for (const n in g.attributes) h.setAttribute(n, g.attributes[n]); h.setIndex(new THREE.BufferAttribute(new I.constructor(b), 1)); const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const v of b) for (let j = 0; j < 3; j++) { const q = P[v * 4 + j] / 32767; if (q < lo[j]) lo[j] = q; if (q > hi[j]) hi[j] = q; } const q = lo.map((v, j) => (v + hi[j]) / 2); h.boundingSphere = new THREE.Sphere(new THREE.Vector3(...q), Math.hypot(...lo.map((v, j) => (hi[j] - v) / 2)) + 1e-3); return h; });
}

export class World {
  constructor(R, sky) { this.R = R; this.sky = sky; this.groups = {}; this.nodes = {}; this.tex = {}; this.grow = {}; this.wake = {}; this.waves = [0, 1, 2, 3].map(() => new THREE.Vector4(0, -99, 0, 99)); this.waveI = 0; this.ripples = [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, -99, 0)); this.moonGlow = { value: .35 }; this.show = {}; }
  async load() {
    const [buf, info, stones] = await Promise.all([A.bin('world.bin'), A.json('world.json'), A.bin('stones.bin')]); this.stones = new THREE.DataTexture(new Uint8Array(stones), 256, 256, THREE.RGFormat); this.stones.wrapS = this.stones.wrapT = THREE.RepeatWrapping; this.stones.unpackAlignment = 1; this.stones.needsUpdate = true; this.buf = buf; this.info = info;
    const need = new Set(info.meshes.map((m) => MATS[m.mat]).filter(Boolean).flatMap((m) => [m.t + '_c', m.flat ? null : m.t + '_n'])); need.add('bindings_c'); need.add('bindings_n'); need.add('leather_c'); need.add('leather_n'); need.add('glass_c'); need.add('linen_n'); need.add('linen_c'); need.add('brass_c'); need.add('brass_n'); need.add('paper_c'); need.delete(null);
    const [light] = await Promise.all([A.texture('light.webp', { repeat: false }), ...[...need].map(async (n) => { this.tex[n] = await A.texture(`tex/${n}.webp`, { srgb: n.endsWith('_c'), repeat: !CLAMP.has(n.slice(0, -2)) || n.startsWith('trim'), aniso: 4 }); })]); this.light = light; this.tex.trim_c.wrapT = this.tex.trim_n.wrapT = THREE.ClampToEdgeWrapping;
    this._probe(); this._meshes(); this._books(); this.nature = new Nature(this); return this;
  }
  arr(T, [o, n]) { return new T(this.buf, o, n); }
  _probe() {
    const { nav, inst } = this.info, n = nav.probe.n, px = new Uint8Array(n * n * 5 * 4); ['grid0', 'grid1', 'grid2', 'grid3', 'gridhi'].forEach((k, l) => { const a = this.arr(Uint8Array, inst['l3_' + k].d); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const s = (i * n + j) * 3, d = ((l * n + j) * n + i) * 4; px[d] = a[s]; px[d + 1] = a[s + 1]; px[d + 2] = a[s + 2]; px[d + 3] = 255; } });
    const t = new THREE.DataTexture(px, n, n * 5); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.uProbe.value = t; U.uProbeK.value.set(nav.half, n, 0, 0); this.probePx = px;
  }
  // 足もとの光（JS 側で使う）
  growU(g) { return (this.grow[g] ??= { value: 1 }); }
  wakeU(g) { return (this.wake[g] ??= { value: 1 }); }
  _meshes() {
    const F = { i2: Int16Array, i1: Int8Array, u1: Uint8Array, u2: Uint16Array, f4: Float32Array, u4: Uint32Array };
    for (const m of this.info.meshes) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.arr(F.i2, m.pos), 4, true)); g.setAttribute('normal', new THREE.BufferAttribute(this.arr(F.i1, m.nrm), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(this.arr(F.f4, m.uv), 2)); g.setAttribute('color', new THREE.BufferAttribute(this.arr(F.u1, m.col), 4, true));
      if (m.light === 'lm') g.setAttribute('luv', new THREE.BufferAttribute(this.arr(F.u2, m.luv), 2, true)); else g.setAttribute('l3', new THREE.BufferAttribute(this.arr(F.u1, m.l3), 4, true)); if (m.anchor) g.setAttribute('anchor', new THREE.BufferAttribute(this.arr(F.f4, m.anchor), 3));
      g.setIndex(new THREE.BufferAttribute(this.arr(m.i32 ? F.u4 : F.u2, m.idx), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.733);
      const node = m.group.startsWith('node:') ? m.group.slice(5) : null, area = node ? null : m.group; let mat;
      const grow = m.anchor && area ? this.growU(area) : null;
      if (m.mat === 'glass') mat = windowGlass(this.tex.glass_c); else if (m.mat === 'lampglass') mat = lampGlass(this.sky.lampOn, grow); else if (m.mat === 'water') mat = waterMaterial(grow, this.ripples); else if (m.mat === 'fall') mat = fallMaterial(grow); else if (m.mat === 'moon') mat = moonMaterial(this.moonGlow);
      else { const d = MATS[m.mat]; if (!d) { console.warn('no material', m.mat); continue; } const q = m.mat === 'mossstone' && PATHS[(area || '').split('.')[0]], y = q && q.k > 1 ? q.a + Math.PI : 0, stones = q && { k: q.k, map: this.stones, moss: this.tex.meadow_c, tint: new THREE.Vector3(...q.tint), path: new THREE.Vector4(Math.cos(-y), Math.sin(-y), Math.sin(q.a) * q.d, Math.cos(q.a) * q.d) }; mat = stdMaterial({ stones, map: this.tex[d.t + '_c'], nrm: d.flat ? null : this.tex[d.t + '_n'], lm: m.light === 'lm', lightmap: this.light, metal: d.metal, metalK: d.metalK, rough: d.rough, bump: d.bump, sheen: d.sheen, tint: d.tint, two: d.two, trans: d.trans, grow: !!grow, growU: grow, wake: area && area !== 'base' && (m.mat === 'meadow' || m.mat === 'mossstone' || m.mat === 'woodland' || m.mat === 'cliff' || m.mat === 'boulder'), wakeU: this.wakeU((area || '').split('.')[0]) }); }
      for (const g2 of area === 'base' && g.index.count > 30000 ? sectors(g, m) : [g]) { const g = g2, o = new THREE.Mesh(g, mat); o.name = m.group + '/' + m.mat; o.position.set(...m.center); o.scale.setScalar(m.scale); o.userData.mat = m.mat;
      if (node) { const h = this.node(node); h.add(o); o.layers.enable(L_DYN); o.userData.depth = depthMaterial(DEPTH_STATIC); this.R.dynamics.push(o); }
      else {
        this.R.scene.add(o); (this.groups[area] ??= []).push(o);
        if (m.mat === 'glass') { o.layers.enable(L_GLASS); o.userData.tint = tintMaterial(this.tex.glass_c); this.R.glass.push(o); }
        else if (m.mat === 'water' || m.mat === 'fall') { o.renderOrder = m.mat === 'fall' ? 62 : 55; } else { o.layers.enable(L_STATIC); o.userData.depth = depthMaterial(DEPTH_STATIC, grow ? { GROW: 1 } : {}, grow ? { uGrow: grow } : {}); this.R.statics.push(o); }
      } }
    }
  }
  node(name) { if (this.nodes[name]) return this.nodes[name]; const i = this.info.nodes[name], g = new THREE.Group(); g.position.set(...i.pos); g.rotation.y = i.yaw; g.userData.yaw = i.yaw; this.R.scene.add(g); return (this.nodes[name] = g); }
  inst(name) { const i = this.info.inst[name]; return i && { a: this.arr(Float32Array, i.d), w: i.w, n: i.d[1] / i.w }; }

  // 棚の本。揺れ（wave）は頂点側で動かす
  _books() {
    const g0 = bookGeometry(), mk = (name, show = { value: 1 }) => {
      const s = this.inst(name), l = this.arr(Uint8Array, this.info.inst['l3_' + name].d), g = new THREE.InstancedBufferGeometry(); for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.setIndex(g0.index);
      const a = new Float32Array(s.n * 4), b = new Float32Array(s.n * 4), c = new Float32Array(s.n * 3), L = new Uint8Array(s.n * 4); for (let i = 0; i < s.n; i++) { const q = i * s.w; a.set([s.a[q], s.a[q + 1], s.a[q + 2], s.a[q + 3]], i * 4); b.set([s.a[q + 4], s.a[q + 5], s.a[q + 6], s.a[q + 7]], i * 4); c.set([s.a[q + 8], s.a[q + 9], s.a[q + 10]], i * 3); L.set([l[i * 3], l[i * 3 + 1], l[i * 3 + 2], 255], i * 4); }
      g.setAttribute('iA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(b, 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(c, 3)); g.setAttribute('iL', new THREE.InstancedBufferAttribute(L, 4, true)); g.instanceCount = s.n;
      const m = new THREE.Mesh(g, bookMaterial(this.tex, this.waves, show)); m.frustumCulled = false; m.name = name; this.R.scene.add(m); m.layers.enable(L_STATIC); m.userData.depth = depthMaterial(BOOK_XF + 'uniform mat4 viewMatrix, projectionMatrix; void main(){ vec3 p, n; book(p, n); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }', {}, { uWave: { value: this.waves }, uShow: show }); this.R.statics.push(m); return m;
    };
    this.books = mk('books'); this.loose = mk('loose_books'); if (this.info.inst.books_forest) mk('books_forest', this.growU('forest.2')); if (this.info.inst.books_sea) mk('books_sea', this.growU('sea.2'));
  }
  wave(x, y, z) { const w = this.waves[this.waveI++ % 4]; w.set(x, y, z, U.uTime.value); }
}

const tintMaterial = (map) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { ...U, uMap: { value: map } }, vertexShader: 'precision highp float; in vec3 position; in vec2 uv; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; out vec2 vUv; out float vZ; void main(){ vUv = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); vZ = gl_Position.z * .5 + .5; }', fragmentShader: 'precision highp float; in vec2 vUv; in float vZ; uniform sampler2D uMap; out vec4 o; void main(){ vec3 c = textureLod(uMap, vec2(vUv.x, 1. - vUv.y), 1.).rgb; o = vec4(c * c * .6 + c * .5, vZ); }' });

// 閉じた本：x=厚み, y=高さ, z=奥行（+z が背）。part 0=背 1=表紙 2=頁
export function bookGeometry() {
  const P = [], N = [], T = [], I = []; const quad = (a, b, c, d, n, part, uv = [[0, 0], [1, 0], [1, 1], [0, 1]]) => { const k = P.length / 3; [a, b, c, d].forEach((p, i) => { P.push(...p); N.push(...(Array.isArray(n[0]) ? n[i] : n)); T.push(uv[i][0], uv[i][1], part); }); I.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  const s = 5, zb = .43; for (let i = 0; i < s; i++) { const a = (i / s - .5) * Math.PI, b = ((i + 1) / s - .5) * Math.PI, f = (t) => [Math.sin(t) * .5, zb + Math.cos(t) * .07], n = (t) => [Math.sin(t), 0, Math.cos(t) * .8 + .2]; const [x0, z0] = f(a), [x1, z1] = f(b); quad([x0, -.5, z0], [x1, -.5, z1], [x1, .5, z1], [x0, .5, z0], [n(a), n(b), n(b), n(a)], 0, [[i / s, 0], [(i + 1) / s, 0], [(i + 1) / s, 1], [i / s, 1]]); }
  quad([.5, -.5, zb], [.5, -.5, -.5], [.5, .5, -.5], [.5, .5, zb], [1, 0, 0], 1); quad([-.5, -.5, -.5], [-.5, -.5, zb], [-.5, .5, zb], [-.5, .5, -.5], [-1, 0, 0], 1);
  // 天：表紙の厚みと、くぼんだ頁
  quad([-.5, .5, zb], [.5, .5, zb], [.5, .5, -.5], [-.5, .5, -.5], [0, 1, 0], 2, [[0, 1], [1, 1], [1, 0], [0, 0]]); quad([.5, -.5, zb], [-.5, -.5, zb], [-.5, -.5, -.5], [.5, -.5, -.5], [0, -1, 0], 2, [[0, 1], [1, 1], [1, 0], [0, 0]]); quad([.5, -.5, -.5], [-.5, -.5, -.5], [-.5, .5, -.5], [.5, .5, -.5], [0, 0, -1], 2);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uvp', new THREE.Float32BufferAttribute(T, 3)); g.setIndex(I); return g;
}
const BOOK_XF = /* glsl */`
in vec3 position, normal, uvp; in vec4 iA, iB; in vec3 iC; uniform vec4 uWave[4]; uniform float uShow;
vec3 yaw(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); }
void book(out vec3 w, out vec3 n){
  vec3 p = position * iB.yzw * smoothstep(.6, 1., uShow); n = normal; float ro = iB.x, pop = 0.;
  for (int i = 0; i < 4; i++) { float t = uTime - uWave[i].w; if (t < 0. || t > 5.) continue; float d = distance(iA.xyz, uWave[i].xyz); float q = t * 2.6 - d; if (q > 0. && q < 3.) { float e = exp(-q * 2.2) * smoothstep(3.6, .4, d); ro += sin(q * 17.) * .085 * e * step(abs(iB.x), .8); pop += sin(min(q * 2.4, 3.14)) * .055 * smoothstep(3.6, .2, d); } }
  float c = cos(ro), s = sin(ro); float base = abs(iB.x) > .8 ? 0. : -iB.z * .5; p.y -= base; p.xy = vec2(c * p.x + s * p.y, -s * p.x + c * p.y); p.y += base; n.xy = vec2(c * n.x + s * n.y, -s * n.x + c * n.y); p.z += pop;
  w = yaw(p, iA.w) + iA.xyz; n = yaw(n, iA.w); }
`;
function bookMaterial(tex, waves, show) {
  const vs = BOOK_XF + /* glsl */`in vec4 iL; uniform mat4 viewMatrix, projectionMatrix; out vec3 vP, vN, vL3, vT; flat out float vBind; out float vAO; flat out vec2 vSz;
void main(){ book(vP, vN); vL3 = iL.rgb * iL.rgb * ${LSCALE}; vT = uvp; vBind = iC.x; vSz = iB.yz; vAO = uvp.z < .5 ? .72 + .28 * smoothstep(0., .25, uvp.y) : (uvp.z < 1.5 ? mix(.25, 1., smoothstep(.55, 1., uvp.x < .5 ? 1. - uvp.x : uvp.x)) : .8); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`;
  return program(vs, BOOK_FRAG, { uniforms: { uWave: { value: waves }, uShow: show, uMap: { value: tex.bindings_c }, uNrm: { value: tex.bindings_n } } });
}
export const BOOK_FRAG = /* glsl */`
in vec3 vP, vN, vL3, vT; flat in float vBind; in float vAO; flat in vec2 vSz; uniform sampler2D uMap, uNrm; out vec4 outC;
mat3 frame(vec3 N, vec3 p, vec2 uv){ vec3 a = dFdx(p), b = dFdy(p); vec2 c = dFdx(uv), d = dFdy(uv); vec3 b2 = cross(b, N), a2 = cross(N, a); vec3 T = b2 * c.x + a2 * d.x, B = b2 * c.y + a2 * d.y; float m = 1. / sqrt(max(max(dot(T, T), dot(B, B)), 1e-12)); return mat3(T * m, B * m, N); }
void main(){ vec3 N = normalize(vN); Surf s; s.ng = N; s.n = N; s.metal = 0.; s.trans = 0.; s.sheen = 0.; s.specK = 1.; s.l3 = vL3 * vAO;
  vec2 uv = vT.z < .5 ? vec2((vBind + clamp(vT.x, .015, .985)) / 16., .5 + vT.y * .5) : vec2((mod(vBind, 8.) + clamp(vT.x, .008, .992)) / 8., vT.y * .5); vec2 dx = dFdx(uv), dy = dFdy(uv);
  if (vT.z < 1.5) { vec2 q = vec2(uv.x, 1. - uv.y); vec2 g1 = vec2(dx.x, -dx.y), g2 = vec2(dy.x, -dy.y); s.alb = textureGrad(uMap, q, g1, g2).rgb; vec3 t = textureGrad(uNrm, q, g1, g2).rgb; s.metal = smoothstep(.49, .515, t.b); s.rough = clamp(t.b > .5 ? (t.b - .5) * 2. : t.b * 2., .12, 1.); s.n = normalize(frame(N, vP, uv) * vec3((t.rg * 2. - 1.) * .9, 1.)); }
  else { float e = min(vT.x, 1. - vT.x) * vSz.x; float cover = 1. - smoothstep(.0022, .0030, e); float ln = .86 + .14 * sin(vT.x * vSz.x * 5200.) * smoothstep(.0009, .0002, fwidth(vT.x * vSz.x)); s.alb = mix(vec3(.62, .51, .36) * ln, textureLod(uMap, vec2((mod(vBind, 8.) + .5) / 8., .94), 4.).rgb, cover); s.rough = .85; s.l3 *= mix(.72, 1., cover); }
  outC = fogged(lit(s, vP), vP); }`;
export { BOOK_XF, COMMON, PROBE_VERT, program, L_DYN };
