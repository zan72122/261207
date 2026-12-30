// 島の世界: 段階ごとの光と色、掘ると本当にへこむ地形、足あと、海、草花、空。
import * as THREE from 'three';
import { islandCells } from './board.js';
import { ok, clamp, lerp, smooth, noise2, fbm, rand, noiseTexture, Geo, uber, clock, ball, TAU, mixc } from './kit.js';

export const CW = 1.5, CH = 1.42;
export const cellPos = (st, q) => ({ x: (q.c - (st.cols - 1) / 2) * CW, z: (q.r - (st.rows - 1) / 2) * CH });

// 朝 → 昼 → 夕 → 夜。段階が進むと一日が進む。
export const THEMES = [
  { name: 'morning', sun: ok(0.97, 0.05, 85), sunI: 3.3, sunDir: [-5.5, 8.5, 4.6], hemiS: ok(0.86, 0.07, 235), hemiG: ok(0.8, 0.07, 75), hemiI: 0.75, envI: 0.5, exposure: 0.98,
    skyT: ok(0.62, 0.15, 244), skyH: ok(0.9, 0.075, 218), skyG: ok(0.75, 0.06, 190), cloud: ok(0.985, 0.035, 60),
    shallow: ok(0.87, 0.1, 186), mid: ok(0.73, 0.125, 205), deep: ok(0.5, 0.115, 238), foam: ok(0.99, 0.012, 200),
    sandA: ok(0.905, 0.075, 82), sandB: ok(0.84, 0.098, 72), wet: ok(0.67, 0.068, 68), dirt: ok(0.62, 0.075, 62), grassA: ok(0.76, 0.16, 128), grassB: ok(0.64, 0.14, 138), grass: 0.25, tuft: [ok(0.8, 0.17, 122), ok(0.7, 0.16, 135)], flowers: [ok(0.75, 0.17, 15), ok(0.93, 0.13, 95), ok(0.97, 0.02, 90)], glow: 0.6, stars: 0 },
  { name: 'noon', sun: ok(0.985, 0.03, 95), sunI: 3.4, sunDir: [-4.2, 10, 3.4], hemiS: ok(0.84, 0.09, 240), hemiG: ok(0.75, 0.1, 125), hemiI: 0.75, envI: 0.5, exposure: 0.95,
    skyT: ok(0.6, 0.16, 246), skyH: ok(0.9, 0.05, 220), skyG: ok(0.7, 0.09, 160), cloud: ok(1, 0.008, 220),
    shallow: ok(0.86, 0.12, 178), mid: ok(0.7, 0.14, 200), deep: ok(0.48, 0.13, 245), foam: ok(0.99, 0.01, 200),
    sandA: ok(0.9, 0.08, 86), sandB: ok(0.83, 0.1, 76), wet: ok(0.66, 0.07, 72), dirt: ok(0.5, 0.075, 52), grassA: ok(0.77, 0.185, 130), grassB: ok(0.63, 0.165, 141), grass: 0.95, tuft: [ok(0.82, 0.19, 124), ok(0.68, 0.17, 138)], flowers: [ok(0.72, 0.19, 0), ok(0.9, 0.16, 92), ok(0.7, 0.15, 300)], glow: 0.6, stars: 0 },
  { name: 'sunset', sun: ok(0.89, 0.095, 70), sunI: 3.7, sunDir: [-8.4, 5.4, 1.6], hemiS: ok(0.68, 0.1, 300), hemiG: ok(0.66, 0.08, 50), hemiI: 1.0, envI: 0.62, exposure: 1.0,
    skyT: ok(0.45, 0.13, 292), skyH: ok(0.84, 0.15, 58), skyG: ok(0.55, 0.12, 330), cloud: ok(0.83, 0.13, 30),
    shallow: ok(0.8, 0.095, 40), mid: ok(0.62, 0.12, 350), deep: ok(0.39, 0.12, 293), foam: ok(0.95, 0.055, 60),
    sandA: ok(0.89, 0.05, 80), sandB: ok(0.81, 0.07, 64), wet: ok(0.6, 0.075, 45), dirt: ok(0.45, 0.075, 40), grassA: ok(0.72, 0.13, 95), grassB: ok(0.6, 0.12, 80), grass: 0.42, tuft: [ok(0.8, 0.14, 88), ok(0.66, 0.13, 70)], flowers: [ok(0.7, 0.2, 30), ok(0.88, 0.15, 80), ok(0.65, 0.17, 340)], glow: 1.1, stars: 0.25 },
  { name: 'night', sun: ok(0.86, 0.055, 245), sunI: 2.1, sunDir: [-5, 8.6, 5.2], hemiS: ok(0.66, 0.1, 268), hemiG: ok(0.52, 0.085, 215), hemiI: 1.35, envI: 0.75, exposure: 1.16,
    skyT: ok(0.24, 0.09, 275), skyH: ok(0.48, 0.12, 255), skyG: ok(0.3, 0.08, 240), cloud: ok(0.5, 0.09, 280),
    shallow: ok(0.68, 0.13, 195), mid: ok(0.44, 0.115, 232), deep: ok(0.26, 0.09, 268), foam: ok(0.86, 0.13, 195),
    sandA: ok(0.76, 0.03, 285), sandB: ok(0.67, 0.045, 282), wet: ok(0.47, 0.06, 268), dirt: ok(0.34, 0.06, 300), grassA: ok(0.6, 0.12, 175), grassB: ok(0.48, 0.11, 200), grass: 0.9, tuft: [ok(0.68, 0.135, 170), ok(0.5, 0.12, 195)], flowers: [ok(0.85, 0.13, 200), ok(0.8, 0.15, 320), ok(0.9, 0.1, 110)], glow: 3.2, stars: 1 },
];

// 岸からの内向きの距離。角の丸い島に、入り江のような揺らぎを足す。
export function layout(st) {
  const a = st.cols / 2 * CW + 0.72, b = st.rows / 2 * CH + 0.66;
  return { a, b, spit: { x: 0.794 * a + 0.92, z: 0.794 * b + 0.95, r: 1.42 }, ship: { x: a * 0.32 + 0.2, z: -b - 1.5 }, pier: { x: a * 0.32 - 0.55, z: -b - 0.05 }, bottle: { x: -a * 0.25, z: b + 0.55 } };
}
function makeEdge(st, seed) {
  const { a, b, spit } = layout(st), ox = seed % 97, oz = seed % 53;
  const f = (x, z) => Math.pow(Math.pow(Math.abs(x / a), 3) + Math.pow(Math.abs(z / b), 3), 1 / 3);
  return (x, z) => {
    const v = f(x, z), e = 0.02, gx = (f(x + e, z) - f(x - e, z)) / (2 * e), gz = (f(x, z + e) - f(x, z - e)) / (2 * e);
    let d = v < 0.3 ? Math.min(a, b) * (1 - v) : (1 - v) / Math.max(Math.hypot(gx, gz), 0.12);
    d += (noise2(x * 0.62 + ox, z * 0.62 + oz) - 0.42) * 0.75;
    const s = spit.r - Math.hypot((x - spit.x) * 0.92, z - spit.z) + (noise2(x * 1.1 + 9, z * 1.1) - 0.5) * 0.3, k = 0.7, h = clamp(0.5 + 0.5 * (s - d) / k);
    return lerp(d, s, h) + k * h * (1 - h);
  };
}

export class Terrain {
  constructor(st, theme, seed, landmarks, spots) {
    const L = layout(st), step = 0.078, M = 2.6;
    this.x0 = -L.a - M; this.z0 = -L.b - M; this.w = L.a * 2 + M * 2 + 2.2; this.d = L.b * 2 + M * 2;
    this.nx = Math.ceil(this.w / step) + 1; this.nz = Math.ceil(this.d / step) + 1; this.sx = this.w / (this.nx - 1); this.sz = this.d / (this.nz - 1);
    const N = this.nx * this.nz; this.h = new Float32Array(N); this.edge = makeEdge(st, seed); this.theme = theme;
    this.pos = new Float32Array(N * 3); this.nor = new Float32Array(N * 3); this.splat = new Float32Array(N * 4); this.lit = new Float32Array(N * 3);
    const bump = (x, z) => fbm(x * 0.42 + 31, z * 0.42 + 7, 3) - 0.5;
    for (let j = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++) {
      const x = this.x0 + i * this.sx, z = this.z0 + j * this.sz, q = j * this.nx + i, d = this.edge(x, z);
      let h = d > 0 ? 0.47 * (1 - Math.exp(-d / 0.62)) + bump(x, z) * 0.3 * smooth(0.4, 1.8, d) : Math.max(d * 0.5 - d * d * 0.03, -1.7);
      const onSpit = Math.hypot(x - L.spit.x, z - L.spit.z) < 1.7;
      let g = smooth(0.95, 1.75, d + (fbm(x * 0.9 + 3, z * 0.9 + 5, 3) - 0.5) * 1.5) * theme.grass;
      if (theme.grass < 0.6) g = Math.max(0, g - smooth(0.42, 0.62, fbm(x * 0.5 + 50, z * 0.5 + 20, 2)) * 0.6) * 1.6;
      if (onSpit) g = 0;
      let ao = 1;
      for (const m of landmarks) { const r = Math.hypot(x - m.x, z - m.z); ao -= 0.24 * (1 - smooth(0.12, 0.72, r)); h = lerp(h, m.y0 ?? h, 0); }
      for (const s of spots) { const r = Math.hypot(x - s.x, (z - s.z) * 1.05), n = noise2(x * 4, z * 4) * 0.14; g *= smooth(0.5, 0.74, r + n - 0.07); h += 0.2 * Math.pow(1 - smooth(0.05, 0.58, r + n * 0.4), 1.1) - 0.02 * (1 - smooth(0.5, 0.75, Math.abs(r - 0.62) * 4)); }
      this.h[q] = h; this.splat[q * 4] = clamp(g); this.splat[q * 4 + 1] = d; this.splat[q * 4 + 2] = 0; this.splat[q * 4 + 3] = clamp(ao, 0.45, 1);
    }
    for (const s of spots) this.paintMound(s, 0.5);
    this.base = this.h.slice();
    for (let j = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++) { const q = j * this.nx + i; this.pos[q * 3] = this.x0 + i * this.sx; this.pos[q * 3 + 2] = this.z0 + j * this.sz; }
    this.refresh(0, 0, this.nx - 1, this.nz - 1);
    const g = this.geo = new THREE.BufferGeometry(), dyn = (a, n) => { const t = new THREE.BufferAttribute(a, n); t.setUsage(THREE.DynamicDrawUsage); return t; };
    g.setAttribute('position', dyn(this.pos, 3)); g.setAttribute('normal', dyn(this.nor, 3)); g.setAttribute('aSplat', dyn(this.splat, 4)); g.setAttribute('aLit', new THREE.BufferAttribute(this.lit, 3));
    const idx = new Uint32Array((this.nx - 1) * (this.nz - 1) * 6); let k = 0;
    for (let j = 0; j < this.nz - 1; j++) for (let i = 0; i < this.nx - 1; i++) { const a = j * this.nx + i, b = a + 1, c = a + this.nx, d = c + 1; if (Math.max(this.h[a], this.h[b], this.h[c], this.h[d]) < -1.55) continue; idx[k++] = a; idx[k++] = c; idx[k++] = b; idx[k++] = b; idx[k++] = c; idx[k++] = d; }
    g.setIndex(new THREE.BufferAttribute(idx.slice(0, k), 1)); g.computeBoundingSphere();
    // 海の深さを知らせる絵(波打ちぎわの泡と、穴に入る水の判定に使う)
    this.hw = 160; this.hd = Math.round(160 * this.d / this.w); this.htex = new THREE.DataTexture(new Uint16Array(this.hw * this.hd), this.hw, this.hd, THREE.RedFormat, THREE.HalfFloatType);
    this.htex.magFilter = this.htex.minFilter = THREE.LinearFilter; this.writeDepth();
    this.tracks = new Tracks(this);
    this.mesh = new THREE.Mesh(g, this.material()); this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
  }
  idx(x, z) { return [clamp((x - this.x0) / this.sx, 0, this.nx - 1.001), clamp((z - this.z0) / this.sz, 0, this.nz - 1.001)]; }
  heightAt(x, z) { const [u, v] = this.idx(x, z), i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * this.nx + i, h = this.h; return lerp(lerp(h[q], h[q + 1], a), lerp(h[q + this.nx], h[q + this.nx + 1], a), b); }
  splatAt(x, z, k) { const [u, v] = this.idx(x, z); return this.splat[(Math.round(v) * this.nx + Math.round(u)) * 4 + k]; }
  paintMound(s, a) { this.each(s.x, s.z, 0.8, (q, r) => { this.splat[q * 4 + 2] = Math.max(this.splat[q * 4 + 2], a * (1 - smooth(0.3, 0.68, r))); }); }
  // 光る目印のまわりへ、ほのかな色を焼き込む
  light(x, z, R, c, k) { this.each(x, z, R, (q, r) => { const t = Math.pow(1 - r / R, 2) * k; this.lit[q * 3] += c.r * t; this.lit[q * 3 + 1] += c.g * t; this.lit[q * 3 + 2] += c.b * t; }); }
  each(x, z, R, f) {
    const [u, v] = this.idx(x, z), ri = Math.ceil(R / this.sx), rj = Math.ceil(R / this.sz), i0 = Math.max(0, Math.floor(u) - ri), i1 = Math.min(this.nx - 1, Math.ceil(u) + ri), j0 = Math.max(0, Math.floor(v) - rj), j1 = Math.min(this.nz - 1, Math.ceil(v) + rj);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const px = this.x0 + i * this.sx, pz = this.z0 + j * this.sz, r = Math.hypot(px - x, pz - z); if (r <= R) f(j * this.nx + i, r, px, pz); }
    return [i0, j0, i1, j1];
  }
  // 掘る: 中をへこませ、ふちに砂を盛る。1回ごとに少しずれるので手で掘ったような形になる。
  dig(x, z, R, depth, rim = 0.3) {
    const box = this.each(x, z, R * 1.75, (q, r, px, pz) => {
      const w = r * (1 + (noise2(px * 5, pz * 5) - 0.5) * 0.3), t = w / R;
      const floor = Math.max(this.base[q] - 0.62, Math.min(this.base[q], 0.07)); /* 海より深くは掘らない(穴の底に波が出てしまう) */
      this.h[q] = Math.max(floor, this.h[q] - depth * (1 - smooth(0.25, 1.02, t))) + depth * rim * Math.exp(-Math.pow((t - 1.2) / 0.22, 2)) * (0.7 + 0.6 * noise2(px * 7, pz * 7));
      const k = q * 4; this.splat[k + 3] = Math.min(this.splat[k + 3], 1 - 0.5 * clamp((this.base[q] - this.h[q]) / 0.55)); this.splat[k] *= smooth(0.95, 1.45, t); this.splat[k + 2] = Math.max(this.splat[k + 2], 1 - smooth(0.9, 1.4, t));
    });
    this.refresh(...box); this.push(box); this.writeDepth(); return box;
  }
  refresh(i0, j0, i1, j1) {
    i0 = Math.max(0, i0 - 1); j0 = Math.max(0, j0 - 1); i1 = Math.min(this.nx - 1, i1 + 1); j1 = Math.min(this.nz - 1, j1 + 1);
    const { h, nx, nz } = this;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const q = j * nx + i, l = h[j * nx + Math.max(0, i - 1)], r = h[j * nx + Math.min(nx - 1, i + 1)], u = h[Math.max(0, j - 1) * nx + i], d = h[Math.min(nz - 1, j + 1) * nx + i];
      const a = (l - r) / (2 * this.sx), b = (u - d) / (2 * this.sz), n = 1 / Math.sqrt(a * a + b * b + 1);
      this.pos[q * 3 + 1] = h[q]; this.nor[q * 3] = a * n; this.nor[q * 3 + 1] = n; this.nor[q * 3 + 2] = b * n;
    }
  }
  push([, j0, , j1]) {
    j0 = Math.max(0, j0 - 1); j1 = Math.min(this.nz - 1, j1 + 1);
    for (const [k, n] of [['position', 3], ['normal', 3], ['aSplat', 4]]) { const a = this.geo.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(j0 * this.nx * n, (j1 - j0 + 1) * this.nx * n); a.needsUpdate = true; }
  }
  writeDepth() {
    const D = this.htex.image.data;
    for (let j = 0; j < this.hd; j++) for (let i = 0; i < this.hw; i++) D[j * this.hw + i] = THREE.DataUtils.toHalfFloat(this.heightAt(this.x0 + (i + 0.5) / this.hw * this.w, this.z0 + (j + 0.5) / this.hd * this.d));
    this.htex.needsUpdate = true;
  }
  material() {
    const t = this.theme, m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uNoise: { value: noiseTexture() }, uSandA: { value: t.sandA }, uSandB: { value: t.sandB }, uWet: { value: t.wet }, uDirt: { value: t.dirt }, uGrA: { value: t.grassA }, uGrB: { value: t.grassB }, uTrack: { value: this.tracks.rt.texture }, uRect: { value: new THREE.Vector4(this.x0, this.z0, this.w, this.d) }, uT: clock, uNight: { value: t.stars } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aSplat; attribute vec3 aLit; varying vec4 vS; varying vec3 vL, vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = aSplat; vL = aLit; vW = (modelMatrix * vec4(position, 1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vS; varying vec3 vL, vW; uniform sampler2D uNoise, uTrack; uniform vec3 uSandA, uSandB, uWet, uDirt, uGrA, uGrB; uniform vec4 uRect; uniform float uT, uNight; float gMask, wetK; vec2 tGrad;`)
        .replace('#include <color_fragment>', `
vec2 p = vW.xz; vec4 n1 = texture2D(uNoise, p * .11), n2 = texture2D(uNoise, p * .43 + .3), n3 = texture2D(uNoise, p * 1.7), n4 = texture2D(uNoise, p * 5.3);
vec2 tuv = (p - uRect.xy) / uRect.zw, px = vec2(1. / 1024., 1. / 1024.); float tr = texture2D(uTrack, tuv).r;
tGrad = vec2(texture2D(uTrack, tuv + vec2(px.x, 0.)).r - tr, texture2D(uTrack, tuv + vec2(0., px.y)).r - tr);
gMask = smoothstep(.42, .58, vS.x + (n2.r - .5) * .55 + (n3.g - .5) * .3);
float ripple = sin(p.x * 5. + p.y * 9. + n1.r * 16. + n2.r * 5.) * .5 + .5;
vec3 sand = mix(uSandA, uSandB, smoothstep(.3, .75, n1.r * .55 + n2.r * .45) * .8 + ripple * .16);
sand *= 1. + (n4.g - .5) * .26 + (n3.g - .5) * .14; sand += smoothstep(.83, .9, n4.g) * .22 * uSandA;
vec3 grass = mix(uGrB, uGrA, smoothstep(.25, .75, n2.r * .6 + n3.g * .5)); grass *= .9 + (n4.g - .5) * .5 + (n1.r - .5) * .35;
float dig = smoothstep(.1, .95, vS.z + (n3.r - .5) * .3);
float line = sin(uT * .55 + n1.r * 9.) * .035; wetK = 1. - smoothstep(.02, .15, vW.y + (n2.r - .5) * .07 + line);
vec3 col = mix(sand, uDirt * (1. + (n4.g - .5) * .5 + (n3.g - .5) * .4), dig * .85);
col = mix(col, uWet * (1. + (n4.g - .5) * .16), wetK * .85); col = mix(col, grass, gMask * (1. - wetK));
col = mix(col, col * vec3(.62, .58, .66), clamp(tr, 0., 1.) * .75 * (1. - gMask * .6));
diffuseColor.rgb = col * mix(vec3(.2, .16, .32), vec3(1.), vS.w);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(.95, .82, gMask), .32, wetK * (1. - smoothstep(-.02, -.12, vW.y)));')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec2 b = (n4.ba - .5) * mix(1.1, 1.7, gMask) * (1. - wetK * .8) + (n3.ba - .5) * .9 * (1. - wetK * .6); b += vec2(5., 9.) * cos(p.x * 5. + p.y * 9. + n1.r * 16. + n2.r * 5.) * .012 * (1. - gMask) * (1. - dig) * (1. - wetK); b -= tGrad * 2.2 * (1. - gMask * .7);
normal = normalize(normal + mat3(viewMatrix) * vec3(-b.x, 0., -b.y)); }`)
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vL * diffuseColor.rgb * (1.2 + uNight);');
    };
    return m;
  }
}

// 足あとを描きためる絵。消さないので、歩いた分だけ島に残る。
class Tracks {
  constructor(T) {
    this.T = T; this.rt = new THREE.WebGLRenderTarget(1024, 1024, { type: THREE.UnsignedByteType, format: THREE.RGBAFormat, depthBuffer: false });
    this.cam = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1); this.scene = new THREE.Scene(); this.q = []; this.cleared = false;
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const dot = (x, y, rx, ry, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(rx, ry); const r = g.createRadialGradient(0, 0, 0.55, 0, 0, 1); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); };
    dot(32, 42, 17, 13); dot(14, 26, 7.5, 10, -0.5); dot(25, 14, 7.5, 10.5, -0.15); dot(39, 14, 7.5, 10.5, 0.15); dot(50, 26, 7.5, 10, 0.5);
    this.tex = new THREE.CanvasTexture(c);
    this.im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthTest: false, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, toneMapped: false }), 16);
    this.im.frustumCulled = false; this.scene.add(this.im);
  }
  stamp(x, z, a, s) { this.q.push([x, z, a, s]); }
  flush(r) {
    if (this.cleared && !this.q.length) return;
    const T = this.T, old = r.getRenderTarget(), ac = r.autoClear, cc = r.getClearColor(new THREE.Color()), ca = r.getClearAlpha(), n = Math.min(16, this.q.length), m = new THREE.Matrix4(), R = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const [x, z, a, s] = this.q.shift(), u = (x - T.x0) / T.w, v = (z - T.z0) / T.d; m.makeScale(s / T.w, s / T.d, 1).multiply(R.makeRotationZ(a)); m.setPosition(u, v, 0); this.im.setMatrixAt(i, m); }
    this.im.count = n; this.im.instanceMatrix.needsUpdate = true;
    r.setRenderTarget(this.rt); r.autoClear = false; if (!this.cleared) { r.setClearColor(0, 0); r.clear(); this.cleared = true; }
    if (n) r.render(this.scene, this.cam); r.setRenderTarget(old); r.autoClear = ac; r.setClearColor(cc, ca);
  }
  dispose() { this.rt.dispose(); this.tex.dispose(); }
}

// ---- 海 -----------------------------------------------------------------
export function makeWater(T, theme) {
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uNoise: { value: noiseTexture() }, uH: { value: T.htex }, uRect: { value: new THREE.Vector4(T.x0, T.z0, T.w, T.d) }, uT: clock, uSh: { value: theme.shallow }, uMid: { value: theme.mid }, uDeep: { value: theme.deep }, uFoam: { value: theme.foam }, uSky: { value: theme.skyH }, uTop: { value: theme.skyT }, uSun: { value: theme.sun }, uL: { value: new THREE.Vector3(...theme.sunDir).normalize() }, uNight: { value: theme.stars }, uShip: { value: new THREE.Vector4(0, 0, 0, 0) }, uCalm: { value: 1 } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
varying vec3 vW; uniform sampler2D uNoise, uH; uniform vec4 uRect, uShip; uniform float uT, uNight, uCalm; uniform vec3 uSh, uMid, uDeep, uFoam, uSky, uTop, uSun, uL;
void main(){
  vec2 p = vW.xz, uv = (p - uRect.xy) / uRect.zw; vec2 q = max(abs(uv - .5) - .5, 0.) * uRect.zw; float out_ = length(q);
  float h = texture2D(uH, clamp(uv, .004, .996)).r; float depth = max(0., -h + out_ * .5);
  vec4 a = texture2D(uNoise, p * .06 + vec2(uT * .006, uT * .004)), b = texture2D(uNoise, p * .17 - vec2(uT * .013, -uT * .009)), c = texture2D(uNoise, p * .45 + vec2(-uT * .02, uT * .017));
  vec2 nn = (b.ba - .5) * 1.5 + (c.ba - .5) * .9; float dist = length(cameraPosition - vW); nn *= mix(1., .1, smoothstep(14., 70., dist)) * mix(1., .62, uNight) * uCalm;
  vec3 N = normalize(vec3(nn.x, 1., nn.y)), V = normalize(cameraPosition - vW);
  float k = 1. - exp(-depth * 2.1), k2 = 1. - exp(-max(depth - .55, 0.) * 1.05);
  vec3 col = mix(mix(uSh, uMid, k), uDeep, k2); col *= .92 + (a.r - .5) * .4;
  // 浅瀬にゆれる光の網
  float w1 = texture2D(uNoise, p * .33 + vec2(uT * .021, 0.)).r, w2 = texture2D(uNoise, p * .29 - vec2(0., uT * .018) + .4).r;
  float net = pow(1. - abs(w1 - w2) * 3.4, 6.); net = max(net, 0.) * (1. - smoothstep(.15, 1.25, depth)) * smoothstep(.02, .2, depth); col += uSh * net * mix(.34, .3, uNight);
  float fr = .03 + .97 * pow(1. - max(dot(N, V), 0.), 5.); col = mix(col, mix(uTop, uSky, .55), clamp(fr * 1.1, 0., .85));
  vec3 H = normalize(uL + V); float sp = pow(max(dot(N, H), 0.), 260.) * 1.9 + pow(max(dot(N, H), 0.), 40.) * .1; sp *= smoothstep(.5, .62, a.g + (b.r - .5) * .6); col += uSun * sp * mix(1., .55, uNight);
  // 寄せる波: 岸へ向かって3本、呼吸するように
  float edge = depth + (b.r - .5) * .1 + (c.g - .5) * .05; float ph = uT * .34 + a.r * 2.4; float foam = 0.;
  for (int i = 0; i < 3; i++) { float f = fract(ph + float(i) / 3.); float d0 = mix(.62, -.02, f), wd = mix(.012, .05, f); foam += smoothstep(wd, wd * .3, abs(edge - d0)) * smoothstep(0., .35, f) * smoothstep(.42, .6, c.g + f * .28) * mix(.35, .95, f); }
  foam += smoothstep(.055, .012, edge) * .9; foam += smoothstep(.66, .74, c.g * .5 + b.r * .5) * smoothstep(1.6, .5, depth) * .16;
  vec2 sd = p - uShip.xy; sd *= vec2(.6, 1.42); float sr = length(sd); foam += uShip.z * smoothstep(.16, .02, abs(sr - 1.12 - (c.g - .5) * .3 - .06 * sin(uT * 1.6))) * .8 * smoothstep(.3, .6, c.g + .1);
  foam = clamp(foam, 0., 1.); col = mix(col, uFoam * mix(1., 1.25, uNight), foam);
  float al = max(smoothstep(.0, .5, depth) * .62 + .3, foam); al = mix(al, 1., smoothstep(.45, 1.4, depth)); al *= smoothstep(-.03, .015, -h + out_);
  col = mix(col, mix(uMid, uSky, .35), smoothstep(22., 60., dist) * .55); col = mix(col, uSky, smoothstep(45., 150., dist));
  gl_FragColor = vec4(col, al);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  const g = new THREE.PlaneGeometry(420, 420); g.rotateX(-Math.PI / 2);
  const w = new THREE.Mesh(g, m); w.renderOrder = 2; return w;
}

// ---- 空 -----------------------------------------------------------------
export function makeSky(theme) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { uNoise: { value: noiseTexture() }, uT: clock, uTop: { value: theme.skyT }, uH: { value: theme.skyH }, uG: { value: theme.skyG }, uC: { value: theme.cloud }, uSun: { value: theme.sun }, uL: { value: new THREE.Vector3(...theme.sunDir).normalize() }, uStars: { value: theme.stars }, uEnv: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * viewMatrix * vec4(position * 180. + cameraPosition, 1.); gl_Position = p.xyww; }',
    fragmentShader: `
varying vec3 vD; uniform sampler2D uNoise; uniform float uT, uStars, uEnv; uniform vec3 uTop, uH, uG, uC, uSun, uL;
void main(){ vec3 d = normalize(vD); float y = d.y; vec3 c = mix(uH, uTop, pow(clamp(y, 0., 1.), .55)); c = mix(c, uG, smoothstep(0., -.18, y));
  float s = max(dot(d, uL), 0.); c += uSun * (pow(s, 900.) * 9. + pow(s, 24.) * .22);
  if (y > .01) { vec2 q = d.xz / (y + .22); float n = texture2D(uNoise, q * .16 + uT * .0012).r * .65 + texture2D(uNoise, q * .47 + uT * .002).r * .35; c = mix(c, uC, smoothstep(.44, .62, n) * smoothstep(.0, .1, y) * .8);
    vec4 st = texture2D(uNoise, d.xz / (y + .6) * 1.9); c += uStars * smoothstep(.86, .93, st.g) * smoothstep(.05, .3, y) * vec3(.9, .95, 1.2) * (1. - smoothstep(.45, .65, n)); }
  c += uEnv * (smoothstep(.55, .95, d.y) * uH * .7);
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), m); s.frustumCulled = false; s.renderOrder = -10; return s;
}
// おしまいの空にかかる虹
export function makeRainbow() {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: [25, 55, 95, 145, 235, 275, 315].map((h) => ok(0.78, 0.16, h)) }, a: { value: 0 } }, vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 p; uniform vec3 c[7]; uniform float a; void main(){ float k = (20. - length(p)) / 3.6 * 7.; vec3 o = c[0]; for (int i = 1; i < 7; i++) o = mix(o, c[i], smoothstep(float(i) - .28, float(i) + .28, k)); float e = smoothstep(0., .7, k) * smoothstep(7., 6.3, k); float an = atan(p.y, p.x) / 3.14159; gl_FragColor = vec4(o, e * .62 * smoothstep(.29, .52, p.y / 20.) * smoothstep(an - .08, an, a * 1.1));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const r = new THREE.Mesh(new THREE.RingGeometry(16.3, 20.1, 90, 1, 0, Math.PI), m); r.renderOrder = -5; return r;
}
export function makeEnv(renderer, theme) {
  const sc = new THREE.Scene(), sky = makeSky(theme); sky.material.uniforms.uEnv.value = 1; sky.material.toneMapped = false; sc.add(sky);
  const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromScene(sc, 0.02); pm.dispose(); sky.geometry.dispose(); sky.material.dispose(); return rt;
}

// ---- 草花と小物。1種類1回の描画でまとめて置く ---------------------------------------
export const dogPos = { value: new THREE.Vector3(99, 0, 99) };
function plantMat() {
  const m = uber({ grain: 0.4, side: THREE.DoubleSide }), old = m.onBeforeCompile;
  m.onBeforeCompile = (s) => {
    old(s); s.uniforms.uDog = dogPos; s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); // 葉の裏も表と同じ明るさにする
    s.vertexShader = s.vertexShader.replace('uniform float uT;', 'uniform float uT; uniform vec3 uDog;').replace('#include <project_vertex>', `
#ifdef USE_INSTANCING
{ vec3 w = instanceMatrix[3].xyz; float k = max(position.y, 0.); float g = sin(uT * 1.7 + w.x * .9 + w.z * .6) * .5 + sin(uT * 3.1 + w.x * 2.3) * .2; transformed.x += g * k * k * 2.2; vec2 d = w.xz - uDog.xz; float r = length(d); transformed.xz += (d / (r + .01)) * k * 1.3 * smoothstep(.62, .15, r); transformed.y -= k * .4 * smoothstep(.5, .1, r); }
#endif
#include <project_vertex>`);
  };
  m.customProgramCacheKey = () => 'plant'; return m;
}
const WHITE = new THREE.Color(1, 1, 1);
function tuftGeo() {
  const g = new Geo(), r = rand(5);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU + r(), h = 0.15 + r() * 0.13, w = 0.02 + r() * 0.008, lean = 0.05 + r() * 0.09, b = new THREE.BufferGeometry(), p = [], n = [], c = Math.cos(a), s = Math.sin(a), rows = 3;
    for (let j = 0; j <= rows; j++) { const t = j / rows, ww = w * (1 - t * t * 0.96), o = lean * t * t + 0.025; for (const e of [-1, 1]) { p.push(c * o - s * ww * e, h * t, s * o + c * ww * e); n.push(c * 0.25, 1, s * 0.25); } }
    const ix = []; for (let j = 0; j < rows; j++) { const k = j * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); b.setIndex(ix);
    g.add(b, { c: (q) => WHITE.clone().multiplyScalar(lerp(0.66, 1.1, q.y / 0.26)), m: [0.75, 0, 0] });
  }
  return g.build();
}
function flowerGeo() {
  const g = new Geo(), st = ok(0.6, 0.13, 135);
  g.add(new THREE.CylinderGeometry(0.008, 0.012, 0.2, 5), { at: [0, 0.1, 0], c: st });
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.add(ball(0.042, 8, 6), { at: [Math.cos(a) * 0.046, 0.205, Math.sin(a) * 0.046], s: [1, 0.42, 1], c: WHITE, m: [0.7, 0, 0.08] }); }
  g.add(ball(0.03, 8, 6), { at: [0, 0.222, 0], s: [1, 0.7, 1], c: ok(0.86, 0.16, 85), m: [0.7, 0, 0.05] });
  return g.build();
}
const pebbleGeo = () => new Geo().add(new THREE.IcosahedronGeometry(0.06, 1), { s: [1, 0.6, 0.85], c: WHITE, m: [0.7, 0, 0] }).build();

const GAP = { frog: 0.3, geyser: 0.3, crystal: 0.16, lighthouse: 0.2, statue: 0.1, boat: 0.3 }; // 草が突き抜けないよう、足元の広い目印のまわりを空ける
export class Flora {
  constructor(T, st, theme, landmarks, spots, seed) {
    this.group = new THREE.Group(); this.sets = []; const r = rand(seed + 9), L = layout(st), mat = plantMat(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    const free = (x, z, lm, sp) => landmarks.every((m) => Math.hypot(m.x - x, m.z - z) > lm + (GAP[m.type] || 0)) && spots.every((m) => Math.hypot(m.x - x, m.z - z) > sp);
    const scatter = (geo, n, material, pick, scale, color, shadow) => {
      const list = [];
      for (let k = 0; k < n * 14 && list.length < n; k++) { const x = lerp(T.x0 + 1, T.x0 + T.w - 1, r()), z = lerp(T.z0 + 1, T.z0 + T.d - 1, r()); if (pick(x, z)) list.push({ x, z, s: scale(), a: r() * TAU, c: color(x, z) }); }
      const im = new THREE.InstancedMesh(geo, material, Math.max(1, list.length)); im.count = list.length; im.receiveShadow = true; im.castShadow = !!shadow; im.frustumCulled = false;
      list.forEach((p, i) => { M.compose(new THREE.Vector3(p.x, T.heightAt(p.x, p.z) - 0.012, p.z), Q.setFromAxisAngle(up, p.a), new THREE.Vector3(p.s, p.s, p.s)); im.setMatrixAt(i, M); im.setColorAt(i, p.c); });
      this.group.add(im); this.sets.push({ im, list });
    };
    const area = L.a * L.b * 4, g0 = theme.grass, [ta, tb] = theme.tuft;
    const grassy = (x, z) => T.splatAt(x, z, 0) > 0.5;
    scatter(tuftGeo(), Math.round(area * (g0 > 0.6 ? 8.5 : 4)), mat, (x, z) => grassy(x, z) && free(x, z, 0.42, 0.62), () => 0.65 + r() * 0.75, (x, z) => mixc(tb, ta, noise2(x * 1.3, z * 1.3) * 1.3 - 0.15 + (r() - 0.5) * 0.3));
    scatter(flowerGeo(), Math.round(area * (g0 > 0.6 ? 0.85 : 0.35)), mat, (x, z) => grassy(x, z) && free(x, z, 0.6, 0.72) && noise2(x * 0.8 + 40, z * 0.8) > 0.42, () => 0.8 + r() * 0.65, () => theme.flowers[(r() * theme.flowers.length) | 0]);
    const stone = [mixc(theme.sandB, ok(0.75, 0.03, 250), 0.6), mixc(theme.sandB, ok(0.62, 0.05, 40), 0.6), ok(0.9, 0.03, 80)].map((c) => (theme.stars > 0.5 ? c.multiplyScalar(0.55) : c));
    scatter(pebbleGeo(), Math.round(area * 0.7), uber(), (x, z) => { const d = T.edge(x, z); return d > -0.3 && d < 1.3 && free(x, z, 0.5, 0.72); }, () => 0.35 + r() * r() * 1.5, () => stone[(r() * 3) | 0], true);
  }
  // 掘った所の草花は抜ける
  clear(x, z, R) { const M = new THREE.Matrix4().makeScale(0, 0, 0); for (const { im, list } of this.sets) { let hit = false; list.forEach((p, i) => { if (!p.gone && Math.hypot(p.x - x, p.z - z) < R) { p.gone = true; im.setMatrixAt(i, M); hit = true; } }); if (hit) im.instanceMatrix.needsUpdate = true; } }
}
export { islandCells, clamp };
