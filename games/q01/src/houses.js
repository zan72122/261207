// 11軒の家。丸みのある部材を組み、屋根ごとに「積もって・滑り落ちる雪」を持つ
import * as THREE from 'three';
import { Builder, G, T } from './kit.js';
import { patch, U, mats } from './look.js';
import { oklch, shade, mixc, clamp, lerp, smooth, rng, noise2, noise3, TAU, V } from './util.js';

const C = oklch;
export const HUE = { // 封筒・屋根・ドアの色（色と顔の二重手がかり）
  rabbit: C(0.68, 0.170, 14), bear: C(0.79, 0.150, 78), cat: C(0.64, 0.105, 190),
  penguin: C(0.58, 0.145, 255), pig: C(0.72, 0.140, 350), fox: C(0.69, 0.170, 48), mouse: C(0.57, 0.195, 26),
  owl: C(0.54, 0.160, 300), deer: C(0.57, 0.120, 150), squirrel: C(0.61, 0.120, 58), sheep: C(0.79, 0.075, 310),
};
const WOOD = C(0.50, 0.065, 55), WOODD = C(0.38, 0.055, 45), WOODL = C(0.68, 0.075, 68), CREAM = C(0.93, 0.030, 82), STONE = C(0.66, 0.020, 285), BRICK = C(0.55, 0.105, 38), GOLD = C(0.79, 0.135, 82);

const e = 0.004;
function frame(S, u, v, wrap) {
  const p = S(u, v), a = S(wrap ? u + e : Math.min(1, u + e), v), b = S(wrap ? u - e : Math.max(0, u - e), v), c = S(u, Math.min(1.1, v + e)), d = S(u, Math.max(v < 0.01 ? 0 : 0, v - e));
  const t = a.clone().sub(b); if (t.lengthSq() < 1e-10) t.set(1, 0, 0); t.normalize();
  const dn = c.sub(d).normalize(); const n = new THREE.Vector3().crossVectors(dn, t).normalize(); return { p, t, d: dn, n };
}
export const gable = (s, L, half, yR, rise, flare = 0.32, sag = 0.05) => (u, v) => V(s * v * half, yR - rise * (v + flare * v * (1 - v)) - sag * (1 - (2 * u - 1) ** 2) * (1 - v), s > 0 ? lerp(L / 2, -L / 2, u) : lerp(-L / 2, L / 2, u));
export const revolve = (r, y, sx = 1) => (u, v) => { const a = u * TAU; return V(Math.sin(a) * r(v) * sx, y(v), Math.cos(a) * r(v)); };

function slab(S, nu, nv, th, wrap) {
  const P = [], I = [], up = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const f = frame(S, i / nu, j / nv, wrap); if (wrap && j === 0) f.n.set(0, 1, 0); P.push(f.p.x, f.p.y, f.p.z); up.push(f.p.clone().addScaledVector(f.n, -th)); }
  const n = P.length / 3; for (const q of up) P.push(q.x, q.y, q.z);
  const id = (i, j) => j * (nu + 1) + i;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = id(i, j), b = id(i + 1, j), c = id(i, j + 1), d = id(i + 1, j + 1); I.push(a, c, b, b, c, d, a + n, b + n, c + n, b + n, d + n, c + n); }
  const edge = (a, b) => I.push(a, b, a + n, b, b + n, a + n);
  for (let i = 0; i < nu; i++) { edge(id(i + 1, 0), id(i, 0)); edge(id(i, nv), id(i + 1, nv)); }
  if (!wrap) for (let j = 0; j < nv; j++) { edge(id(0, j), id(0, j + 1)); edge(id(nu, j + 1), id(nu, j)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const ng = g.toNonIndexed(); ng.computeVertexNormals(); return ng;
}
let shingleG; // 裏面を省いた屋根板（丸い先端＋面取り）
function shingle() {
  if (shingleG) return shingleG; const O = [[-.5, .5], [-.5, -.18], [-.30, -.42], [0, -.50], [.30, -.42], [.5, -.18], [.5, .5]], P = [], N = [], I = [], n = O.length, k = .84;
  for (const [x, y] of O) { P.push(x * k, y * k + .02, .5); N.push(0, 0, 1); } for (const [x, y] of O) { P.push(x, y, -.1); const l = Math.hypot(x, y + .1); N.push(x / l * .85, (y + .1) / l * .85, .53); }
  for (let i = 1; i < n - 1; i++) I.push(0, i, i + 1); for (let i = 0; i < n; i++) { const j = (i + 1) % n; I.push(i, i + n, j, j, i + n, j + n); }
  shingleG = new THREE.BufferGeometry(); shingleG.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); shingleG.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); shingleG.setIndex(I); return shingleG;
}
function shingles(B, S, col, { w = 0.27, h = 0.36, rows = 7, th = 0.05, seed = 1, vary = 0.13, wrap = false, v0 = 0.02, v1 = 1.0, rough = 0.72, cut = null } = {}) {
  const r = rng(seed), m = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3();
  for (let j = rows - 1; j >= 0; j--) {
    const v = lerp(v0, v1, (j + 0.62) / rows); let len = 0, prev = S(0, v); for (let i = 1; i <= 24; i++) { const q = S(i / 24, v); len += q.distanceTo(prev); prev = q; }
    const n = Math.max(wrap ? 5 : 2, Math.round(len / w)), off = j % 2 ? 0.5 : 0;
    for (let i = 0; i < n + (wrap ? 0 : off ? 1 : 0); i++) {
      let u = (i + (wrap ? off : off ? 0 : 0.5)) / n; const edge = !wrap && off && (i === 0 || i === n); u = clamp(u, 0, 1); if (edge) u = i === 0 ? 0.25 / n : 1 - 0.25 / n;
      const f = frame(S, u, v); if (cut && Math.abs(f.p.x) < cut[0] && f.p.z > cut[1] && f.p.y < cut[2]) continue; const ww = len / n * (edge ? 0.5 : 1) * 0.97;
      f.n.addScaledVector(f.d, 0.14).normalize(); Y.copy(f.d).negate().addScaledVector(f.n, f.d.dot(f.n)).normalize(); X.crossVectors(Y, f.n).normalize();
      m.makeBasis(X.clone().multiplyScalar(ww), Y.clone().multiplyScalar(h * r.range(0.94, 1.06)), f.n.clone().multiplyScalar(th)); m.setPosition(f.p.clone().addScaledVector(f.n, th * 0.55 + r() * 0.012));
      B.add(shingle(), shade(col, 1 + r.range(-vary, vary)), m.clone(), { rough });
    }
  }
}

// 屋根雪：aN 方向に uDepth だけ厚くなり、uSlide で軒へ滑り落ちる
export function snowCap(list, { nu = 26, nv = 14, thick = 0.42, drip = 0.06, seed = 0, wrap = false, clear = null } = {}) {
  const P = [], D = [], Dn = [], Vv = [], Ev = [], Ex = [], I = [], ref = []; let base = 0;
  for (const S of list) {
    const eave = S(0.5, 1), top = S(0.5, 0), slope = eave.distanceTo(top);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const cu = wrap ? i / nu : 0.5 - 0.5 * Math.cos(Math.PI * (i / nu)) * (1 - 0.35 * Math.sin(Math.PI * i / nu) ** 2);
      const cv = Math.pow(j / nv, 0.8), sc = wrap ? cu * TAU : cu * 6, wav = noise2(Math.cos(sc) * 2.4 + seed + (wrap ? 0 : cu * 7), Math.sin(sc) * 2.4 + 3);
      const vm = 1.0 + drip * (0.2 + 1.2 * wav), v = cv * vm, uu = wrap ? cu : lerp(-0.012, 1.012, cu), f = frame(S, clamp(uu), Math.min(v, 1), wrap); if (wrap && j === 0) f.n.set(0, 1, 0);
      const p = f.p.clone(); if (v > 1) p.addScaledVector(f.d, (v - 1) * slope); if (!wrap) p.addScaledVector(f.t, (uu - clamp(uu)) * 6);
      const eu = wrap ? 1 : Math.pow(1 - Math.pow(Math.abs(2 * cu - 1), 9), 0.45), ev = Math.pow(Math.max(0, 1 - Math.pow(cv, 10)), 0.42);
      const lump = 0.80 + 0.42 * noise3(p.x * 1.25 + seed, p.y * 1.25, p.z * 1.25) + 0.10 * noise3(p.x * 3.7, p.y * 3.7 + seed, p.z * 3.7);
      const cl = clear ? 0.02 + 0.98 * smooth(clear[3] * 0.72, clear[3] * 1.35, Math.hypot(p.x - clear[0], (p.y - clear[1]) * 1.1, p.z - clear[2])) : 1; // clear=顔の額縁のまわりだけ雪を薄くする
      const t = thick * eu * ev * lump * cl * (0.82 + 0.28 * cv), dir = f.n.clone().multiplyScalar(0.75).add(V(0, 0.42, 0)).multiplyScalar(t);
      P.push(p.x, p.y - 0.02, p.z); D.push(dir.x, dir.y, dir.z); Dn.push(f.d.x, f.d.y, f.d.z); Vv.push(Math.max(0, 1 - v) * slope); { const e = v < 1 ? frame(S, clamp(uu), 1, wrap) : null, q = e ? e.p : p, ed = e ? e.d : f.d; Ev.push(q.x, q.y, q.z); Ex.push(ed.x, ed.y, ed.z); } ref.push(p.x + dir.x * 0.6, p.y + dir.y * 0.6, p.z + dir.z * 0.6);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; I.push(a, c, b, b, c, d); }
    base += (nu + 1) * (nv + 1);
  }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(ref, 3)); rg.setIndex(I); rg.computeVertexNormals();
  if (wrap) { const n = rg.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z); n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', rg.attributes.normal);
  g.setAttribute('aN', new THREE.Float32BufferAttribute(D, 3)); g.setAttribute('aDown', new THREE.Float32BufferAttribute(Dn, 3)); g.setAttribute('aRun', new THREE.Float32BufferAttribute(Vv, 1)); g.setAttribute('aEave', new THREE.Float32BufferAttribute(Ev, 3)); g.setAttribute('aOut', new THREE.Float32BufferAttribute(Ex, 3)); g.setIndex(I);
  g.computeBoundingSphere(); g.boundingSphere.radius += 1.2;
  const uniforms = { uClr: { value: new THREE.Vector4(...(clear || [0, 0, 0, 0])) }, uDepth: { value: 0.4 }, uSlide: { value: 0 }, uWig: { value: 0 } };
  const mesh = new THREE.Mesh(g, snowMaterial(uniforms)); mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.u = uniforms;
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial(); mesh.customDepthMaterial.onBeforeCompile = sh => { Object.assign(sh.uniforms, uniforms); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + CAPV).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + CAPB); };
  return mesh;
}
const CAPV = `attribute vec3 aN, aDown, aEave, aOut; attribute float aRun; uniform float uDepth, uSlide, uWig; varying vec4 vCap; varying vec3 vCq;`;
const CAPB = `{ float over = max(0.0, uSlide - aRun), k = clamp(uSlide / max(aRun, 0.02), 0.0, 1.0); if (uSlide > 0.0) { vec3 c1 = position + aDown * aRun * 0.45; transformed = mix(mix(position, c1, k), mix(c1, aEave, k), k); transformed += aOut * 0.62 * (1.0 - exp(-over * 1.5)) - vec3(0.0, 1.0, 0.0) * over * over * 1.15; } vCap = vec4(position, over); transformed += aN * (uDepth + 0.16 * (1.0 - smoothstep(0.0, 0.45, uDepth))) * (1.0 - smoothstep(0.0, 1.7, over) * 0.8) + aDown * uWig * 0.05; vCq = transformed; }`;
export function snowMaterial(uniforms = {}, cap = true) {
  return patch(new THREE.MeshStandardMaterial({ color: C(0.945, 0.016, 255), roughness: 0.93, side: cap ? THREE.DoubleSide : THREE.FrontSide }), {
    key: cap ? 'cap' : 'snow', dust: 0, rim: 1.2, uniforms, vertPars: cap ? CAPV : '', vert: cap ? CAPB : '',
    // 薄いあいだは、まだらに積もる（穴から屋根の色が見える）
    frag: (cap ? `if (uClr.w > 0.0 && distance(vCq, uClr.xyz) < uClr.w * 0.66 + 0.10) discard; // 顔の額縁の前は、雪がよけて流れる
    { float th = smoothstep(0.02, 0.34, uDepth); vec2 cu = vec2(vCap.x + vCap.y * 0.55, vCap.z - vCap.y * 0.45); float qh = texture2D(uNoise, cu * 0.17 + 0.13).r * 0.80 + texture2D(uNoise, cu * 0.38).r * 0.20;
      float lim = th * 0.80 + 0.16; if (qh > lim || th <= 0.0) discard; float rimS = smoothstep(0.0, 0.075, lim - qh); diffuseColor.rgb *= mix(vec3(0.62, 0.72, 0.95), vec3(1.0), rimS); // 薄いあいだは島のように積もる
      if (uSlide > 0.0) { float br = texture2D(uNoise, vec2(cu.x * 0.42 + cu.y * 0.31, cu.y * 0.42)).r; float tr = texture2D(uNoise, cu * 0.23 + 0.41).r * 0.7 + texture2D(uNoise, cu * 0.71 + 0.2).r * 0.3; if (br < smoothstep(0.02, 0.95, vCap.w) * 0.92 || tr < smoothstep(0.55, 2.1, uSlide) * 0.85) discard; } } // 軒を出た雪は、ちぎれて落ちる\n` : '') + SNOWF, fragPars: cap ? 'uniform float uDepth, uSlide; uniform vec4 uClr; varying vec4 vCap; varying vec3 vCq;' : '',
  });
}
export const SNOWF = `
  { vec4 q1 = texture2D(uNoise, vWPos.xz * 0.35 + vWPos.y * 0.21); diffuseColor.rgb *= 0.955 + 0.07 * q1.r + 0.03 * q1.g; 
    float under = clamp(-normalize(vWNrm).y, 0.0, 1.0); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.58,0.68,0.90), under * 0.5);
    totalEmissiveRadiance += diffuseColor.rgb * uAmb * 0.05;
    vec3 cs = vWPos * 14.0; vec4 q = texture2D(uNoise, (floor(cs.xz) + floor(cs.y) * 7.0 + 0.5) / 256.0); vec3 vd = normalize(cameraPosition - vWPos);
    float tw = pow(max(0.0, sin(q.b * 6.283 + uTime * (0.25 + q.g * 0.5) + dot(vd.xz, vec2(37.0, 53.0)))), 26.0); totalEmissiveRadiance += vec3(tw * q.a) * smoothstep(0.46, 0.08, length(fract(cs) - 0.5)) * (uSunCol * 0.4 + uAmb * 0.6) * uGlit; }`;

// --- 窓 ---------------------------------------------------------------------
let roomTex;
function rooms() {
  if (roomTex) return roomTex; const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  for (let i = 0; i < 2; i++) {
    x.save(); x.translate(i * 256, 0); x.beginPath(); x.rect(0, 0, 256, 256); x.clip();
    const g = x.createRadialGradient(128, 120, 10, 128, 130, 190); g.addColorStop(0, '#fff3cf'); g.addColorStop(0.35, '#ffd98f'); g.addColorStop(0.75, '#f3a354'); g.addColorStop(1, '#c86f3c'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    x.globalAlpha = 0.16; x.fillStyle = '#a5522a'; for (let k = 0; k < 9; k++) x.fillRect(k * 30 + 6, 0, 10, 256); x.globalAlpha = 1;
    x.fillStyle = 'rgba(140,70,40,.55)'; if (i) { x.fillRect(0, 196, 256, 60); x.beginPath(); x.ellipse(128, 190, 40, 9, 0, 0, 7); x.fill(); x.fillRect(120, 140, 16, 50); x.beginPath(); x.moveTo(90, 146); x.lineTo(166, 146); x.lineTo(148, 96); x.lineTo(108, 96); x.fill(); x.fillStyle = '#fffbe6'; x.beginPath(); x.ellipse(128, 150, 34, 9, 0, 0, 7); x.fill(); }
    else { x.fillRect(0, 205, 256, 50); x.beginPath(); x.ellipse(84, 170, 20, 34, 0.2, 0, 7); x.ellipse(112, 156, 16, 38, -0.1, 0, 7); x.ellipse(138, 172, 20, 32, -0.4, 0, 7); x.fill(); x.fillRect(90, 186, 44, 26); }
    for (const s of [0, 1]) { x.save(); if (s) { x.translate(256, 0); x.scale(-1, 1); } const q = x.createLinearGradient(0, 0, 92, 0); q.addColorStop(0, '#ffe9c4'); q.addColorStop(0.3, '#f7c78c'); q.addColorStop(0.5, '#ffeccb'); q.addColorStop(0.75, '#eeb679'); q.addColorStop(1, '#ffe5bd'); x.fillStyle = q; x.beginPath(); x.moveTo(0, 0); x.lineTo(112, 0); x.bezierCurveTo(104, 90, 62, 140, 40, 168); x.bezierCurveTo(46, 210, 50, 232, 54, 256); x.lineTo(0, 256); x.fill(); x.restore(); }
    x.restore();
  }
  roomTex = new THREE.CanvasTexture(c); roomTex.colorSpace = THREE.SRGBColorSpace; roomTex.anisotropy = 4; return roomTex;
}
export function glassMaterial() {
  const uniforms = { ...U, uRoom: { value: rooms() }, uLit: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms, vertexShader: `varying vec2 vUv; varying vec3 vW, vN; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec2 vUv; varying vec3 vW, vN; uniform sampler2D uRoom; uniform float uLit, uGlow, uFogD; uniform vec3 uSkyTop, uSkyMid, uSkyLow, uFogCol, uAmb;
    void main(){ vec3 vd = normalize(cameraPosition - vW); vec3 n = normalize(vN); vec2 q = vUv; q.y = clamp(q.y - vd.y * 0.10, 0.02, 0.98); vec3 room = texture2D(uRoom, q).rgb;
      vec3 r = reflect(-vd, n); vec3 sky = mix(uSkyLow, uSkyMid, clamp(r.y * 1.5 + 0.35, 0., 1.)); vec2 f = fract(vUv * vec2(2.,1.));
      vec3 cold = mix(vec3(0.050,0.075,0.150), vec3(0.11,0.16,0.27), f.y) + room * uAmb * 0.10; cold = mix(cold, sky, 0.20 + 0.22 * smoothstep(0.05, 0.0, abs(f.x + f.y * 0.7 - 0.95) - 0.10) + 0.10 * smoothstep(0.03, 0.0, abs(f.x + f.y * 0.7 - 1.25)));
      vec3 warm = room * room * (0.85 + uGlow * 1.15) + vec3(1.0,0.60,0.25) * 0.10 * uGlow; warm += sky * 0.05;
      vec3 c = mix(cold, warm, uLit); float d = length(cameraPosition - vW); float fg = 1. - exp(-pow(d * uFogD, 1.6)); c = mix(c, uFogCol, fg * (1. - uLit * 0.55)); gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  return m;
}
class Glass { // 窓ガラスをまとめる
  constructor() { this.P = []; this.N = []; this.UV = []; this.glows = []; }
  add(shape, m, v = 0) { const g = new THREE.ShapeGeometry(shape, 10).toNonIndexed(), p = g.attributes.position; let a = [1e9, 1e9], b = [-1e9, -1e9]; for (let i = 0; i < p.count; i++) { a[0] = Math.min(a[0], p.getX(i)); a[1] = Math.min(a[1], p.getY(i)); b[0] = Math.max(b[0], p.getX(i)); b[1] = Math.max(b[1], p.getY(i)); }
    const q = V(0, 0, 0), n = V(0, 0, 1).transformDirection(m); for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i); this.UV.push(((q.x - a[0]) / (b[0] - a[0]) + v) / 2, (q.y - a[1]) / (b[1] - a[1])); q.applyMatrix4(m); this.P.push(q.x, q.y, q.z); this.N.push(n.x, n.y, n.z); }
    this.glows.push({ p: V(0, 0, 0.1).applyMatrix4(m), s: (b[0] - a[0] + b[1] - a[1]) / 2 }); }
  build() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.UV, 2)); return new THREE.Mesh(g, glassMaterial()); }
}
const arch = (w, h) => { const s = new THREE.Shape(), r = w / 2; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI); s.lineTo(-r, 0); return s; };
const circ = r => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, TAU); return s; };
const rect = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); return s; };
const ring = (o, i) => { o.holes.push(i); return o; };

function windowAt(B, W, x, y, z, ry, { w = 0.52, h = 0.66, round = false, trim = CREAM, shutter = null, box = true, v = 0, seed = 1 } = {}) {
  B.push(T(x, y, z, 0, ry, 0)); const m = B.stack.at(-1).clone();
  if (round) { const r = w / 2; W.add(circ(r), m.clone().multiply(T(0, 0, 0.035)), v); B.add(G.ext(ring(circ(r + 0.085), circ(r - 0.005)), 0.08, 0.018, 1, 20), trim, T(0, 0, 0.055)); B.add(G.rbox(0.045, r * 2, 0.045, 0.015, 1), trim, T(0, 0, 0.055)); B.add(G.rbox(r * 2, 0.045, 0.045, 0.015, 1), trim, T(0, 0, 0.055)); }
  else {
    W.add(arch(w, h), m.clone().multiply(T(0, 0, 0.035)), v); const o = arch(w + 0.16, h + 0.08), i = arch(w - 0.01, h); o.holes.push(i); B.add(G.ext(o, 0.08, 0.018, 1, 12), trim, T(0, 0, 0.055));
    B.add(G.rbox(0.045, h, 0.045, 0.015, 1), trim, T(0, h / 2, 0.055)); B.add(G.rbox(w, 0.045, 0.045, 0.015, 1), trim, T(0, h * 0.52, 0.055)); B.add(G.rbox(w + 0.28, 0.075, 0.20, 0.03), trim, T(0, -0.035, 0.09));
    if (shutter) for (const s of [-1, 1]) { B.add(G.rbox(w * 0.44, h * 0.94, 0.06, 0.03), shutter, T(s * (w / 2 + 0.09 + w * 0.23), h * 0.47, 0.045, 0, s * -0.12, 0), { rough: 0.6 }); for (let k = 0; k < 4; k++) B.add(G.rbox(w * 0.30, 0.04, 0.05, 0.015, 1), shade(shutter, 0.80), T(s * (w / 2 + 0.09 + w * 0.23), h * (0.20 + k * 0.18), 0.066, 0, s * -0.12, 0)); }
    if (box) { const r = rng(seed * 31 + 7); B.add(G.rbox(w + 0.12, 0.15, 0.17, 0.04), shutter ? shade(shutter, 0.92) : WOOD, T(0, -0.13, 0.15)); for (let k = 0; k < 7; k++) { const px = lerp(-w / 2, w / 2, (k + 0.5) / 7); B.add(G.sph(0.062, 8, 6), C(0.50, 0.085, 150), T(px, -0.045 + r() * 0.03, 0.16 + r.range(-0.03, 0.03))); if (k % 2) B.add(G.sph(0.030, 8, 6), C(0.58, 0.20, 25), T(px + 0.02, 0.02, 0.20), { rough: 0.35, dust: 0 }); } }
  }
  B.pop();
}
function door(H, B, W, x, y, z, { w = 0.80, h = 1.22, col = WOOD, trim = CREAM, steps = true, porch = false } = {}) {
  B.push(T(x, y, z)); const m = B.stack.at(-1).clone();
  const o = arch(w + 0.24, h + 0.12); o.holes.push(arch(w, h)); B.add(G.ext(o, 0.16, 0.025, 2, 14), trim, T(0, 0, 0.05));
  B.add(new THREE.ShapeGeometry(arch(w, h), 12), C(0.30, 0.07, 45), T(0, 0, -0.33), { ao: false, dust: 0 });
  for (const s of [-1, 1]) B.add(G.rbox(0.05, h - w / 2, 0.36, 0.01, 1), C(0.45, 0.07, 50), T(s * (w / 2 + 0.02), (h - w / 2) / 2, -0.15), { dust: 0 });
  if (steps) { B.add(G.rbox(w + 0.62, 0.13, 0.52, 0.05), shade(STONE, 1.05), T(0, 0.0, 0.34), { vary: 0.08 }); B.add(G.rbox(w + 0.95, 0.10, 0.44, 0.05), STONE, T(0, -0.055, 0.66), { vary: 0.08 }); B.add(G.rbox(w * 0.80, 0.022, 0.32, 0.01, 1), shade(col, 0.85), T(0, 0.072, 0.36), { dust: 0 }); }
  B.pop();
  const L = new Builder(), hh = h - 0.02; L.push(T(w / 2 - 0.01, 0, 0)); const N = 5;
  for (let i = 0; i < N; i++) { const pw = (w - 0.02) / N, px = -w / 2 + 0.01 + pw * (i + 0.5), top = h - w / 2 + Math.sqrt(Math.max(0, (w / 2) ** 2 - px * px)) - 0.02, sh = new THREE.Shape(); const tl = h - w / 2 + Math.sqrt(Math.max(0, (w / 2) ** 2 - (px - pw * .47) ** 2)) - 0.02, tr = h - w / 2 + Math.sqrt(Math.max(0, (w / 2) ** 2 - (px + pw * .47) ** 2)) - 0.02; sh.moveTo(-pw * 0.47, 0.01); sh.lineTo(pw * 0.47, 0.01); sh.lineTo(pw * 0.47, Math.max(0.3, tr)); sh.quadraticCurveTo(0, Math.max(top, tl, tr) + 0.012, -pw * 0.47, Math.max(0.3, tl)); L.add(G.ext(sh, 0.06, 0.012, 1, 4), shade(col, 1 + (i % 2 ? 0.07 : -0.05)), T(px, 0, 0), { rough: 0.6 }); }
  for (const yy of [0.24, hh * 0.66]) L.add(G.rbox(w * 0.86, 0.07, 0.03, 0.012, 1), C(0.42, 0.03, 280), T(0, yy, 0.052), { rough: 0.45, metal: 0.6 });
  L.add(G.tor(0.11, 0.028, 8, 20), GOLD, T(0, hh * 0.72, 0.058), { rough: 0.3, metal: 0.7 }); L.add(G.cyl(0.10, 0.10, 0.02, 20), C(0.90, 0.09, 88), T(0, hh * 0.72, 0.05, Math.PI / 2), { rough: 0.3 });
  L.add(G.sph(0.045, 12, 8), GOLD, T(-w * 0.33, hh * 0.46, 0.085), { rough: 0.25, metal: 0.8 }); L.pop();
  const leaf = new THREE.Mesh(L.build({ ao: 0.5, aoRange: 0.15, grid: 0.05, ground: false }), H.mat); leaf.castShadow = leaf.receiveShadow = true;
  const piv = new THREE.Group(); piv.applyMatrix4(m); piv.translateX(-w / 2 + 0.01); piv.translateZ(0.03); piv.add(leaf); H.group.add(piv); H.door = piv; H.doorLocal = V(0, 0, 0.0).applyMatrix4(m); H.doorH = h;
  // 開いたドアの奥の明かり
  const inner = new Glass(); inner.add(arch(w, h), T(0, 0, -0.30), 1); const im = inner.build(); im.applyMatrix4(m); H.group.add(im); H.inner = im;
}
const ropeLights = [];
function hood(B, y, z, l, col) { // 顔の額縁の出窓にかける小さな屋根
  for (const s of [-1, 1]) { B.add(G.rbox(0.66, 0.085, l, 0.03), col, T(s * 0.265, y + 0.135, z, 0, 0, -s * 0.52), { rough: 0.7 }); B.add(G.rbox(0.68, 0.10, 0.07, 0.03, 1), CREAM, T(s * 0.265, y + 0.125, z + l / 2, 0, 0, -s * 0.52)); } B.add(G.rcyl(0.055, 0.055, l + 0.06, 0.02, 10), shade(col, 0.88), T(0, y + 0.31, z, Math.PI / 2)); B.add(G.rbox(0.50, 0.24, l - 0.10, 0.02, 1), CREAM, T(0, y + 0.06, z - 0.02));
}
function garland(H, pts, n, gap = 0) { // 軒の電飾（届いた家だけ灯る）
  const cur = new THREE.CatmullRomCurve3(pts), cols = [C(0.70, 0.20, 25), C(0.84, 0.16, 88), C(0.74, 0.16, 150), C(0.68, 0.14, 250), C(0.72, 0.18, 340)];
  H.garland = { curve: cur, bulbs: [] }; for (let i = 0; i <= n; i++) { const p = cur.getPointAt(i / n); if (gap && p.z > 0 && Math.abs(p.x) < gap) continue; H.garland.bulbs.push({ p, c: cols[i % cols.length] }); }
}
function chimney(B, x, y, z, h = 0.9, w = 0.42) {
  const r = rng(9); for (let j = 0; j < Math.round(h / 0.13); j++) for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, o = j % 2 ? 0.06 : -0.06; for (const s of [-1, 1]) B.add(G.rbox(w * 0.50, 0.11, 0.07, 0.02, 1), shade(BRICK, r.range(0.82, 1.18)), T(x, y + j * 0.13, z).multiply(T(0, 0, 0, 0, a, 0)).multiply(T(s * w * 0.25 + o, 0, w / 2 - 0.03)), { rough: 0.9 }); }
  B.add(G.rbox(w * 0.86, h, w * 0.86, 0.02, 1), C(0.70, 0.02, 60), T(x, y + h / 2 - 0.06, z)); B.add(G.rbox(w + 0.13, 0.12, w + 0.13, 0.04), STONE, T(x, y + h, z)); B.add(G.rcyl(0.11, 0.13, 0.2, 0.03, 12), BRICK, T(x, y + h + 0.14, z));
  return V(x, y + h + 0.26, z);
}
function foundation(B, w, d, seed) { const r = rng(seed); for (const s of [-1, 1]) { for (let x = -w / 2; x < w / 2 - 0.05;) { const q = r.range(0.2, 0.36); if (!(s > 0 && Math.abs(x + q / 2) < 0.5)) B.add(G.rbox(q, r.range(0.2, 0.3), 0.18, 0.07), shade(STONE, r.range(0.8, 1.1)), T(x + q / 2, 0.08, s * (d / 2 + 0.02))); x += q; } for (let z = -d / 2; z < d / 2 - 0.05;) { const q = r.range(0.2, 0.36); B.add(G.rbox(0.18, r.range(0.2, 0.3), q, 0.07), shade(STONE, r.range(0.8, 1.1)), T(s * (w / 2 + 0.02), 0.08, z + q / 2)); z += q; } } }
function lantern(H, B, x, y, z) { B.add(G.tube([[x, y + 0.22, z - 0.16], [x, y + 0.30, z - 0.08], [x, y + 0.24, z]], 0.016, 8, 6), C(0.33, 0.02, 280), null, { rough: 0.5, metal: 0.6 }); B.add(G.cone(0.095, 0.09, 6), C(0.33, 0.02, 280), T(x, y + 0.17, z), { rough: 0.5, metal: 0.6 }); B.add(G.rcyl(0.07, 0.07, 0.03, 0.01, 6), C(0.33, 0.02, 280), T(x, y - 0.06, z), { rough: 0.5, metal: 0.6 }); H.lamps.push(V(x, y + 0.045, z)); }

function wallShape(w, d, S) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); const pts = []; for (let i = 0; i <= 10; i++) { const p = S[1](0.5, i / 10); if (p.x <= w / 2) pts.push([p.x, p.y - 0.09]); } const pe = S[1](0.5, (w / 2) / S.half); s.lineTo(w / 2, pe.y - 0.09); for (const p of pts.reverse()) s.lineTo(p[0], p[1]); for (const p of pts.reverse()) s.lineTo(-p[0], p[1]); s.lineTo(-w / 2, pe.y - 0.09); return s; }

function cottage(H, o) {
  const { w = 2.5, d = 2.3, eave = 1.62, rise = 1.75, over = 0.36, wall = CREAM, style = 'timber', roof, trim = CREAM, flare = 0.32, doorX = 0 } = o, B = H.B, Wn = H.W;
  const half = w / 2 + over, L = d + over * 1.5, yR = eave + rise * (1 - 0) * 1.0, r2 = rise * (half / (w / 2)) * 0.88, S = [gable(-1, L, half, yR, r2, flare), gable(1, L, half, yR, r2, flare)]; S.half = half;
  H.surfs = S; H.top = yR; H.slides = [[-half - 0.05, 0.25], [half + 0.05, 0.25]];
  const ws = wallShape(w, d, S), yE = S[1](0.5, (w / 2) / half).y - 0.09;
  if (style === 'log') {
    const lr = 0.125; B.add(G.ext(ws, d - 0.10, 0.02, 1), C(0.46, 0.065, 55), null, {}); const r = rng(3);
    for (let y = lr; y < yE + 0.05; y += lr * 1.82) { const k = shade(C(0.62, 0.088, 62), r.range(0.86, 1.12)), k2 = shade(C(0.60, 0.086, 60), r.range(0.86, 1.12)); for (const s of [-1, 1]) { B.add(G.rcyl(lr, lr, d + 0.42, 0.04, 12), k2, T(s * (w / 2), y + lr * 0.9, 0, Math.PI / 2)); const seg = y < 1.36 && s > 0 ? [[-w / 2 - 0.2, -0.50], [0.50, w / 2 + 0.2]] : [[-w / 2 - 0.2, w / 2 + 0.2]]; for (const [a, b] of seg) B.add(G.rcyl(lr, lr, b - a, 0.04, 12), k, T((a + b) / 2, y, s * (d / 2), 0, 0, Math.PI / 2)); for (const q of [-1, 1]) { B.add(G.cyl(lr * 0.78, lr * 0.78, 0.012, 14), C(0.80, 0.075, 75), T(q * (w / 2 + 0.205), y, s * d / 2, 0, 0, Math.PI / 2)); B.add(G.cyl(lr * 0.78, lr * 0.78, 0.012, 14), C(0.80, 0.075, 75), T(s * w / 2, y + lr * 0.9, q * (d / 2 + 0.215), Math.PI / 2)); } } }
    for (let y = yE + 0.05; y < yR - 0.35; y += 0.20) { let v = 0; while (v < 1 && S[1](0.5, v).y - 0.14 > y + 0.05) v += 0.01; const hw = v * half - 0.05; if (hw > 0.15) B.add(G.rcyl(0.10, 0.10, hw * 2, 0.03, 10), shade(C(0.62, 0.088, 62), r.range(0.86, 1.12)), T(0, y, d / 2 - 0.03, 0, 0, Math.PI / 2)); }
  } else {
    B.add(G.ext(ws, d, 0.02, 1), (p) => shade(wall, 0.96 + 0.06 * noise3(p.x * 3, p.y * 3, p.z * 3)), null, { rough: 0.92 });
    if (style === 'plank') { const r = rng(8); for (let y = 0.15; y < yR - 0.3; y += 0.17) { let v = 1; if (y > yE) { v = 0; while (v < 1 && S[1](0.5, v).y - 0.12 > y + 0.10) v += 0.01; } const hw = y > yE ? v * half - 0.02 : w / 2 + 0.01; if (hw < 0.1) break; for (const s of y > yE ? [1] : [1, -1]) B.add(G.rbox(hw * 2, 0.165, 0.05, 0.018, 1), shade(wall, r.range(0.92, 1.06)), T(0, y, s * (d / 2 + 0.02), s * 0.08), { rough: 0.85 }); if (y <= yE) for (const s of [-1, 1]) B.add(G.rbox(0.05, 0.165, d, 0.018, 1), shade(wall, r.range(0.92, 1.06)), T(s * (w / 2 + 0.02), y, 0, 0, 0, s * -0.08), { rough: 0.85 }); } }
    const tc = style === 'timber' ? WOOD : trim, zf = d / 2 + 0.035;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.add(G.rbox(0.15, yE, 0.15, 0.035), tc, T(sx * (w / 2 - 0.03), yE / 2, sz * (d / 2 - 0.03)), { vary: 0.08 });
    B.add(G.rbox(w + 0.10, 0.14, 0.12, 0.035), tc, T(0, yE - 0.03, zf), { vary: 0.08 }); for (const s of [-1, 1]) B.add(G.rbox(0.12, 0.14, d + 0.05, 0.035), tc, T(s * (w / 2 + 0.03), yE - 0.03, 0), { vary: 0.08 });
    if (style === 'timber') { for (const s of [-1, 1]) { B.add(G.rbox(0.10, 0.95, 0.08, 0.03), tc, T(s * 0.52, yE + 0.36, zf, 0, 0, s * 0.72)); B.add(G.rbox(0.10, 0.62, 0.08, 0.03), tc, T(s * (w / 2 - 0.30), 0.36, zf, 0, 0, s * -0.85)); } B.add(G.rbox(0.10, 0.5, 0.08, 0.03), tc, T(0, yR - 0.55, zf)); B.add(G.rbox(0.10, 1.35, 0.08, 0.03), tc, T(-w / 2 - 0.035, 0.8, 0.0, 0, Math.PI / 2, 0.7)); B.add(G.rbox(0.10, 1.35, 0.08, 0.03), tc, T(w / 2 + 0.035, 0.8, 0.0, 0, Math.PI / 2, -0.7)); }
  }
  foundation(B, w, d, o.seed || 1);
  for (const s of [0, 1]) { B.add(slab(S[s], 8, 8, 0.11), WOODD, null, { rough: 0.85 }); shingles(B, S[s], roof, { rows: 8, seed: (o.seed || 1) * 7 + s }); }
  // 破風板
  for (const sz of [0, 1]) for (const s of [0, 1]) { const pts = []; for (let i = 0; i <= 10; i++) { const p = S[s](sz ^ s ? 0 : 1, i / 10); pts.push(p.clone().add(V(0, -0.03, sz ? 0.0 : 0.0))); } const n = pts.length; for (let i = 0; i < n - 1; i++) { const a = pts[i], b = pts[i + 1], m = a.clone().add(b).multiplyScalar(0.5), l = a.distanceTo(b); B.add(G.rbox(l * 1.12, 0.17, 0.09, 0.03, 1), trim, T(m.x, m.y - 0.02, m.z, 0, 0, Math.atan2(b.y - a.y, b.x - a.x))); if (i % 1 === 0 && m.z > 0) B.add(G.sph(0.052, 8, 6), trim, T(m.x, m.y - 0.115, m.z)); } }
  const rz = []; for (let i = 0; i <= 9; i++) { const p = S[1](1 - i / 9, 0); rz.push(p); if (i) { const q = rz[i - 1].clone().add(p).multiplyScalar(0.5); B.add(G.rcyl(0.085, 0.085, rz[i - 1].distanceTo(p) * 1.05, 0.03, 10), shade(roof, i % 2 ? 0.86 : 0.96), T(q.x, q.y + 0.055, q.z, Math.PI / 2 + Math.atan2(p.y - rz[i - 1].y, 1) * 0)); } }
  B.add(G.sph(0.10, 12, 8), GOLD, T(0, yR + 0.10, L / 2 + 0.02), { rough: 0.35, metal: 0.6 }); B.add(G.cone(0.055, 0.2, 10), GOLD, T(0, yR + 0.24, L / 2 + 0.02), { rough: 0.35, metal: 0.6 });
  H.zf = d / 2; H.yE = yE; H.yR = yR; H.L = L; H.half = half; H.w = w; H.d = d;
  const gp = []; for (let i = 10; i >= -10; i--) { const v = Math.abs(i) / 10, p = S[i < 0 ? 1 : 0](i < 0 ? 0 : 1, v * 0.98); gp.push(V(p.x, p.y - 0.19 - 0.05 * Math.abs(Math.sin(i * 1.57)), L / 2 + 0.07)); } garland(H, gp, 18);
  H.caps.push(snowCap(S, { seed: o.seed || 1 }));
}

const face = (H, x, y, z, r) => { H.faces.push({ p: V(x, y, z), r }); H.B.add(G.ext(ring(circ(r + 0.07), circ(r - 0.01)), 0.09, 0.02, 1, 26), WOODL, T(x, y, z + 0.02)); };

const MAKE = {
  rabbit(H) { // 赤い屋根、耳の形の天窓
    cottage(H, { roof: HUE.rabbit, style: 'timber', seed: 1 }); const B = H.B, W = H.W, z = H.zf; door(H, B, W, 0, 0.12, z + 0.02, { col: HUE.rabbit });
    windowAt(B, W, -0.86, 0.62, z + 0.02, 0, { shutter: HUE.rabbit, seed: 1 }); windowAt(B, W, 0.86, 0.62, z + 0.02, 0, { shutter: HUE.rabbit, seed: 2, v: 1 }); windowAt(B, W, 1.27, 0.62, -0.1, Math.PI / 2, { shutter: HUE.rabbit, v: 1 }); windowAt(B, W, -1.27, 0.62, -0.1, -Math.PI / 2, { shutter: HUE.rabbit });
    face(H, 0, 2.13, z + 0.07, 0.33);
    for (const s of [-1, 1]) { B.add(G.ell(0.17, 0.56, 0.12, 16, 12), CREAM, T(s * 0.26, H.yR + 0.42, 0.25, 0, 0, s * -0.16)); B.add(G.ell(0.095, 0.40, 0.06, 14, 10), C(0.80, 0.10, 10), T(s * 0.265, H.yR + 0.42, 0.335, 0, 0, s * -0.16)); }
    H.chim = chimney(B, 0.88, 2.15, -0.70, 1.05); lantern(H, B, 0.62, 1.05, z + 0.20);
  },
  bear(H) { // 丸太小屋と はちみつ色の屋根
    cottage(H, { w: 2.8, d: 2.4, eave: 1.55, rise: 1.55, roof: HUE.bear, style: 'log', seed: 2, trim: WOODL }); const B = H.B, W = H.W, z = H.zf + 0.09; door(H, B, W, 0, 0.12, z, { col: C(0.55, 0.12, 50), trim: WOODL, w: 0.86, h: 1.26 });
    windowAt(B, W, -0.98, 0.62, z, 0, { trim: WOODL, seed: 3 }); windowAt(B, W, 0.98, 0.62, z, 0, { trim: WOODL, seed: 4, v: 1 }); windowAt(B, W, 1.50, 0.62, 0, Math.PI / 2, { trim: WOODL, v: 1 }); windowAt(B, W, -1.50, 0.62, 0, -Math.PI / 2, { trim: WOODL });
    face(H, 0, 2.02, z + 0.06, 0.33); H.chim = chimney(B, -0.95, 1.95, -0.65, 1.1, 0.5); lantern(H, B, -0.66, 1.08, z + 0.18);
    for (const s of [-1, 1]) B.add(G.sph(0.27, 16, 12), HUE.bear, T(s * 0.42, H.yR + 0.10, 0.85), { rough: 0.7 }), B.add(G.sph(0.16, 14, 10), C(0.90, 0.07, 85), T(s * 0.42, H.yR + 0.12, 1.02));
    // はちの巣つぼ
    for (let i = 0; i < 5; i++) B.add(G.tor([0.12, 0.19, 0.21, 0.17, 0.09][i], 0.055, 8, 18), C(0.80, 0.13, 80), T(1.62, 0.16 + i * 0.09, 1.25, Math.PI / 2)); B.add(G.sph(0.045, 8, 6), WOODD, T(1.62, 0.28, 1.46));
  },
  cat(H) { // 青緑の屋根と ねこ耳
    cottage(H, { w: 2.35, d: 2.2, eave: 1.78, rise: 1.7, roof: HUE.cat, style: 'plank', wall: C(0.91, 0.045, 70), seed: 3, flare: 0.42 }); const B = H.B, W = H.W, z = H.zf + 0.04; door(H, B, W, 0, 0.12, z, { col: HUE.cat });
    windowAt(B, W, -0.80, 0.70, z, 0, { round: true, w: 0.52 }); windowAt(B, W, 0.80, 0.70, z, 0, { round: true, w: 0.52, v: 1 }); windowAt(B, W, 1.22, 0.7, 0, Math.PI / 2, { shutter: HUE.cat, v: 1 }); windowAt(B, W, -1.22, 0.7, 0, -Math.PI / 2, { shutter: HUE.cat });
    face(H, 0, 2.26, z + 0.05, 0.33);
    for (const s of [-1, 1]) { const t = new THREE.Shape(); t.moveTo(-0.30, 0); t.quadraticCurveTo(-0.17, 0.42, 0.02, 0.64); t.quadraticCurveTo(0.22, 0.42, 0.30, 0); B.add(G.ext(t, 0.14, 0.04, 2), HUE.cat, T(s * 0.40, H.yR - 0.36, 0.95, 0, 0, s * -0.42, s, 1, 1)); const i = new THREE.Shape(); i.moveTo(-0.17, 0.08); i.quadraticCurveTo(-0.09, 0.32, 0.02, 0.45); i.quadraticCurveTo(0.12, 0.32, 0.17, 0.08); B.add(G.ext(i, 0.04, 0.02, 1), C(0.84, 0.085, 20), T(s * 0.40, H.yR - 0.36, 1.07, 0, 0, s * -0.42, s, 1, 1)); }
    H.chim = chimney(B, -0.82, 2.25, -0.65, 1.0); lantern(H, B, 0.62, 1.08, z + 0.18);
    // 魚の風見
    const f = new THREE.Shape(); f.moveTo(-0.28, 0); f.quadraticCurveTo(-0.02, 0.22, 0.20, 0.02); f.lineTo(0.36, 0.14); f.lineTo(0.36, -0.14); f.lineTo(0.20, -0.02); f.quadraticCurveTo(-0.02, -0.22, -0.28, 0); B.add(G.cyl(0.022, 0.022, 0.6, 8), GOLD, T(0, H.yR + 0.3, -0.8), { metal: 0.7, rough: 0.35 }); B.add(G.ext(f, 0.04, 0.012, 1), GOLD, T(0, H.yR + 0.66, -0.8), { metal: 0.7, rough: 0.35 });
  },
  penguin(H) { // 氷のドーム
    const B = H.B, W = H.W, R = 1.62, ice = C(0.86, 0.045, 225), r = rng(4);
    B.add(new THREE.SphereGeometry(R - 0.08, 32, 16, 0, TAU, 0, Math.PI / 2), C(0.66, 0.07, 235)); const rows = 7;
    for (let j = 0; j < rows; j++) { const a0 = j / rows * Math.PI / 2, a1 = (j + 1) / rows * Math.PI / 2, am = (a0 + a1) / 2, n = Math.max(4, Math.round(TAU * Math.cos(am) * R / 0.62)); for (let i = 0; i < n; i++) { const th = (i + (j % 2) * 0.5) / n * TAU; if (j < 4 && Math.cos(th) > 0.88 - j * 0.004) continue; const bw = TAU * Math.cos(am) * R / n; B.push(T(0, 0, 0, 0, th, 0)); B.push(T(0, 0, 0, -am, 0, 0)); B.add(G.rbox(bw * 0.95, R * (a1 - a0) * 0.94, 0.22, 0.07, 2), shade(ice, r.range(0.90, 1.07)), T(0, 0, R - 0.05), { rough: 0.32 }); B.pop(); B.pop(); } }
    B.add(G.ell(0.42, 0.12, 0.42), ice, T(0, R - 0.02, 0), { rough: 0.35 });
    // 入口トンネル
    for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI, rr = 0.66; B.add(G.rbox(0.27, 0.24, 0.32, 0.06, 1), shade(ice, r.range(0.90, 1.07)), T(Math.cos(a) * rr, 0.60 + Math.sin(a) * rr, R - 0.16 + k * 0.31, 0, 0, a + Math.PI / 2), { rough: 0.32 }); } for (let k = 0; k < 3; k++) for (const s of [-1, 1]) for (let j = 0; j < 2; j++) B.add(G.rbox(0.24, 0.30, 0.32, 0.06, 1), shade(ice, r.range(0.90, 1.07)), T(s * 0.66, 0.14 + j * 0.29, R - 0.16 + k * 0.31), { rough: 0.32 });
    door(H, B, W, 0, 0.10, R + 0.62, { col: HUE.penguin, trim: C(0.94, 0.02, 230) });
    for (const s of [-1, 1]) windowAt(B, W, s * Math.sin(0.86) * (R + 0.04), 0.86, Math.cos(0.86) * (R + 0.04), s * 0.86, { round: true, w: 0.50, trim: C(0.95, 0.015, 230), v: s > 0 ? 1 : 0 });
    face(H, 0, 1.68, R + 0.34, 0.32); B.add(G.rbox(0.1, 0.4, 0.1, 0.03), ice, T(0, 1.42, R + 0.25));
    B.add(G.cyl(0.03, 0.03, 0.9, 8), WOOD, T(0, R + 0.4, 0)); const fl = new THREE.Shape(); fl.moveTo(0, 0); fl.quadraticCurveTo(0.28, 0.08, 0.52, -0.02); fl.lineTo(0.40, -0.16); fl.lineTo(0.52, -0.32); fl.quadraticCurveTo(0.26, -0.22, 0, -0.32); B.add(G.ext(fl, 0.03, 0.012, 1), HUE.penguin, T(0.02, R + 0.82, 0)); B.add(G.sph(0.06, 10, 8), GOLD, T(0, R + 0.88, 0), { metal: 0.6, rough: 0.35 });
    lantern(H, B, 0.80, 0.98, R + 0.72); const S = revolve(v => Math.sin(v * 1.02) * (R + 0.06), v => Math.cos(v * 1.02) * (R + 0.06)); H.caps.push(snowCap([S], { wrap: true, thick: 0.34, nu: 40, nv: 11, seed: 4 })); H.top = R + 0.2; H.slides = [[-R - 0.15, 0.7], [R + 0.15, 0.7]]; H.zf = R + 0.6; H.w = 3.1;
    const gp = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * (1 - i / 14); gp.push(V(Math.cos(a) * 0.82, 0.62 + Math.sin(a) * 0.82, R + 0.66)); } garland(H, gp, 11); H.chim = V(0, R + 0.2, -0.5);
  },
  pig(H) { // れんがの丸い家
    const B = H.B, W = H.W, R = 1.28, h = 1.62, r = rng(6); B.add(G.cyl(R - 0.03, R - 0.03, h, 36), C(0.74, 0.03, 60), T(0, h / 2, 0));
    for (let j = 0; j < 9; j++) { const n = 22; for (let i = 0; i < n; i++) { const a = (i + (j % 2) * 0.5) / n * TAU; if (j < 8 && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.36) continue; B.add(G.rbox(TAU * R / n * 0.93, 0.165, 0.10, 0.025, 1), shade(mixc(BRICK, C(0.72, 0.10, 35), r()), r.range(0.9, 1.15)), T(0, 0, 0, 0, a, 0).multiply(T(0, 0.10 + j * 0.18, R)), { rough: 0.88 }); } }
    B.add(G.tor(R + 0.03, 0.085, 10, 40), CREAM, T(0, h, 0, Math.PI / 2)); const S = revolve(v => 0.03 + v * (R + 0.42), v => h + 1.85 - 1.95 * (v + 0.30 * v * (1 - v))); B.add(slab(S, 36, 8, 0.10, true), WOODD); shingles(B, S, HUE.pig, { wrap: true, rows: 9, seed: 12, cut: [0.46, 0.80, 2.42] });
    B.add(G.rcyl(0.10, 0.14, 0.18, 0.04, 14), CREAM, T(0, h + 1.86, 0)); B.add(G.sph(0.12, 14, 10), GOLD, T(0, h + 2.02, 0), { metal: 0.6, rough: 0.35 }); // くるりん しっぽの飾り
    const cu = []; for (let i = 0; i <= 26; i++) { const t = i / 26; cu.push([Math.cos(t * 11) * 0.10 * (1 - t * .4), h + 2.12 + t * 0.40, Math.sin(t * 11) * 0.10 * (1 - t * .4)]); } B.add(G.tube(cu, 0.030, 60, 8), HUE.pig);
    B.push(T(0, 0, R - 0.02)); B.add(G.rbox(1.24, 1.42, 0.26, 0.06), CREAM, T(0, 0.70, -0.02)); B.pop(); door(H, B, W, 0, 0.12, R + 0.10, { col: HUE.pig });
    for (const s of [-1, 1]) windowAt(B, W, s * Math.sin(0.82) * (R + 0.03), 0.64, Math.cos(0.82) * (R + 0.03), s * 0.82, { w: 0.46, h: 0.62, shutter: HUE.pig, seed: 5 + s, v: s > 0 ? 1 : 0 });
    { const a = 0.52, p = S(0, 0.60); B.push(T(0, 1.92, 1.20)); B.add(G.rbox(0.94, 0.84, 0.66, 0.08), CREAM, T(0, 0.02, -0.06)); B.pop(); hood(B, 2.34, 1.16, 0.80, HUE.pig); face(H, 0, 1.96, 1.49, 0.32); }
    lantern(H, B, 0.66, 1.04, R + 0.30); H.chim = chimney(B, 0.72, 2.0, -0.62, 1.05); H.caps.push(snowCap([S], { wrap: true, thick: 0.40, nu: 48, nv: 15, seed: 6, clear: [0, 2.04, 1.52, 0.62] })); H.top = h + 1.9; H.slides = [[-R - 0.42, 0.45], [R + 0.42, 0.45]]; H.zf = R; H.w = 2.7;
    const gp = []; for (let i = 0; i <= 16; i++) { const a = lerp(-1.35, 1.35, i / 16), p = S(0, 0.985); gp.push(V(Math.sin(a) * (R + 0.45), p.y - 0.10 - 0.05 * Math.abs(Math.sin(i * 1.57)), Math.cos(a) * (R + 0.45))); } garland(H, gp, 15, 0.56);
  },
  fox(H) { // 大きな三角屋根
    const B = H.B, W = H.W, d = 2.5, half = 1.86, yR = 3.55, S = [gable(-1, d + 0.4, half, yR, yR - 0.12, 0.05, 0.03), gable(1, d + 0.4, half, yR, yR - 0.12, 0.05, 0.03)]; S.half = half;
    const s = new THREE.Shape(); s.moveTo(-1.62, 0); s.lineTo(1.62, 0); s.lineTo(0, 3.22); B.add(G.ext(s, d - 0.1, 0.02, 1), C(0.90, 0.045, 78), null, { rough: 0.9 }); const r = rng(14);
    for (let i = -7; i <= 7; i++) { const x = i * 0.205, h = 3.2 * (1 - Math.abs(x) / 1.62) - 0.12; if (h > 0.1) B.add(G.rbox(0.195, h, 0.05, 0.02, 1), shade(C(0.88, 0.055, 75), r.range(0.93, 1.05)), T(x, h / 2, d / 2 - 0.02)); }
    for (const k of [0, 1]) { B.add(slab(S[k], 8, 10, 0.12), WOODD); shingles(B, S[k], HUE.fox, { rows: 11, seed: 40 + k, h: 0.42 }); }
    for (const q of [-1, 1]) { const a = Math.atan2(yR - 0.12, half); B.add(G.rbox(4.05, 0.20, 0.12, 0.04), CREAM, T(q * half / 2 * 1.0, yR / 2 + 0.03, d / 2 + 0.20, 0, 0, -q * a)); B.add(G.rbox(4.05, 0.20, 0.12, 0.04), CREAM, T(q * half / 2, yR / 2 + 0.03, -d / 2 - 0.20, 0, 0, -q * a)); }
    B.add(G.rbox(1.5, 0.13, 0.12, 0.04), CREAM, T(0, 1.56, d / 2 + 0.05)); door(H, B, W, 0, 0.12, d / 2 + 0.03, { col: HUE.fox, w: 0.78 });
    for (const q of [-1, 1]) windowAt(B, W, q * 0.86, 0.48, d / 2 + 0.03, 0, { w: 0.40, h: 0.50, v: q > 0 ? 1 : 0, box: true, seed: 8 + q });
    face(H, 0, 2.02, d / 2 + 0.05, 0.31); for (let i = 0; i < 9; i++) B.add(G.rcyl(0.075, 0.075, d + 0.4 > 0 ? 0.33 : 0, 0.03, 10), shade(HUE.fox, i % 2 ? 0.85 : 0.95), T(0, yR + 0.05, -1.32 + i * 0.33, Math.PI / 2));
    // ふさふさ しっぽの形の棟飾り
    B.add(G.ell(0.16, 0.34, 0.16), HUE.fox, T(0, yR + 0.34, d / 2 - 0.1, 0.25)); B.add(G.ell(0.115, 0.17, 0.115), CREAM, T(0, yR + 0.62, d / 2 - 0.02, 0.25));
    lantern(H, B, 0.60, 1.10, d / 2 + 0.20); H.chim = chimney(B, 0.62, 2.1, -0.72, 1.35); H.caps.push(snowCap(S, { thick: 0.30, seed: 9, nv: 18 })); H.top = yR; H.slides = [[-half - 0.15, 0.3], [half + 0.15, 0.3]]; H.zf = d / 2; H.w = 2.9;
    const gp = []; for (let i = 10; i >= -10; i--) { const v = Math.abs(i) / 10; gp.push(V(Math.sign(-i) * v * (half - 0.18), yR - 0.30 - v * (yR - 0.55) - 0.05 * Math.abs(Math.sin(i * 1.57)), d / 2 + 0.30)); } garland(H, gp, 20);
  },
  mouse(H) { // きのこの家
    const B = H.B, W = H.W, prof = [[1.16, 0], [1.22, 0.25], [1.12, 0.7], [1.0, 1.2], [0.98, 1.55], [1.05, 1.8]]; B.add(G.lathe(prof, 36), p => shade(C(0.93, 0.035, 80), 0.94 + 0.09 * noise3(Math.atan2(p.x, p.z) * 6, p.y * 0.6, 1)), null, { rough: 0.9 });
    const Rr = 1.92, y0 = 1.72, S = revolve(v => Math.sin(Math.min(v, 1.02) * 1.52) * Rr, v => y0 + Math.pow(Math.max(0, Math.cos(v * 1.52)), 0.80) * 1.62); const cap = [[0, y0 + 1.62]]; for (let i = 1; i <= 14; i++) { const p = S(0.25, i / 14); cap.push([p.x, p.y]); } cap.push([Rr * 0.97, y0 - 0.10], [Rr * 0.80, y0 - 0.12], [1.0, y0 + 0.12]); B.add(G.lathe(cap.reverse(), 44), p => p.y < y0 + 0.02 ? C(0.88, 0.05, 60) : HUE.mouse, null, { rough: 0.38 });
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; B.add(G.rbox(0.035, 0.05, 0.75, 0.012, 1), C(0.80, 0.06, 55), T(0, 0, 0, 0, a, 0).multiply(T(0, y0 - 0.07, 1.42, -0.10))); }
    const r = rng(3), dots = [[0.4, 0.34, 0.24], [1.5, 0.5, 0.2], [2.5, 0.36, 0.22], [3.5, 0.55, 0.2], [4.6, 0.38, 0.24], [5.55, 0.56, 0.19], [0.95, 0.74, 0.17], [2.05, 0.76, 0.17], [3.05, 0.78, 0.15], [4.1, 0.75, 0.17], [5.1, 0.76, 0.16], [6.1, 0.78, 0.15], [0, 0.03, 0.26]]; for (const [a, v, s] of dots) { const f = frame(S, a / TAU, Math.max(v, 0.02)); const m = new THREE.Matrix4().lookAt(V(0, 0, 0), f.n.clone().negate(), V(0, 1, 0.01)); m.setPosition(f.p.clone()); B.add(G.ell(s, s, 0.07, 18, 10), CREAM, m, { rough: 0.5 }); }
    B.add(G.rbox(1.12, 1.40, 0.4, 0.10), C(0.93, 0.035, 80), T(0, 0.68, 1.0)); door(H, B, W, 0, 0.12, 1.20, { col: HUE.mouse, w: 0.74, h: 1.14 });
    for (const s of [-1, 1]) windowAt(B, W, s * Math.sin(0.86) * 1.12, 0.80, Math.cos(0.86) * 1.12, s * 0.86, { round: true, w: 0.44, v: s > 0 ? 1 : 0 });
    lantern(H, B, 0.60, 1.0, 1.38); B.add(G.rcyl(0.14, 0.17, 0.62, 0.04, 14), C(0.80, 0.05, 60), T(0.88, 3.05, -0.4, 0, 0, -0.12)); B.add(G.cone(0.27, 0.22, 14), HUE.mouse, T(0.925, 3.45, -0.4, 0, 0, -0.12)); H.chim = V(0.95, 3.55, -0.4);
    H.caps.push(snowCap([S], { wrap: true, thick: 0.40, nu: 42, nv: 13, seed: 11, drip: 0.03 })); H.top = 3.3; H.slides = [[-Rr, 0.35], [Rr, 0.35]]; H.zf = 1.2; H.w = 2.9;
    const gp = []; for (let i = 0; i <= 18; i++) { const a = lerp(-1.4, 1.4, i / 18); gp.push(V(Math.sin(a) * (Rr + 0.02), y0 - 0.16 - 0.05 * Math.abs(Math.sin(i * 1.57)), Math.cos(a) * (Rr + 0.02))); } garland(H, gp, 17, 0.72);
  },
  owl(H) { // 切り株の塔
    const B = H.B, W = H.W, h = 2.65; const bark = C(0.50, 0.060, 52); const g = new THREE.CylinderGeometry(1.02, 1.36, h, 48, 12, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), y = p.getY(i) + h / 2, r = Math.hypot(p.getX(i), p.getZ(i)); const k = 1 + 0.035 * Math.sin(a * 13 + Math.sin(y * 2.2) * 0.7) + 0.22 * Math.pow(Math.max(0, 1 - y / 0.7), 2) * (0.6 + 0.6 * Math.sin(a * 5 + 1)); p.setXYZ(i, Math.sin(a) * r * k, y, Math.cos(a) * r * k); } g.computeVertexNormals();
    B.add(g, (q, n) => { const a = Math.atan2(q.x, q.z); return shade(bark, 0.82 + 0.34 * (0.5 + 0.5 * Math.sin(a * 13 + Math.sin(q.y * 2.2) * 0.7)) * (0.8 + 0.4 * noise3(q.x * 4, q.y * 1.1, q.z * 4))); }, null, { rough: 0.92 });
    const S = revolve(v => 0.03 + v * 1.62, v => h + 1.60 - 1.78 * (v + 0.28 * v * (1 - v))); B.add(slab(S, 36, 8, 0.10, true), WOODD); shingles(B, S, HUE.owl, { wrap: true, rows: 9, seed: 22 }); B.add(G.sph(0.12, 14, 10), GOLD, T(0, h + 1.70, 0), { metal: 0.6, rough: 0.35 });
    // 三日月
    const mo = new THREE.Shape(); mo.absarc(0, 0, 0.24, 0.6, TAU - 0.6, false); mo.absarc(0.12, 0, 0.17, TAU - 0.95, 0.95, true); B.add(G.ext(mo, 0.05, 0.015, 1, 16), GOLD, T(0, h + 2.02, 0), { metal: 0.6, rough: 0.35 });
    B.add(G.rbox(1.18, 1.44, 0.4, 0.08), shade(bark, 1.1), T(0, 0.70, 1.16)); door(H, B, W, 0, 0.12, 1.36, { col: HUE.owl, trim: WOODL });
    windowAt(B, W, -0.44, 2.05, 1.03, -0.32, { round: true, w: 0.50, trim: WOODL }); windowAt(B, W, 0.44, 2.05, 1.03, 0.32, { round: true, w: 0.50, trim: WOODL, v: 1 }); B.add(G.cone(0.11, 0.22, 4), C(0.80, 0.15, 75), T(0, 1.86, 1.18, Math.PI * 0.86, Math.PI / 4, 0));
    B.add(G.rcyl(0.36, 0.40, 0.12, 0.04, 20), WOODL, T(0, 1.60, 1.42, Math.PI / 2)); H.faces.push({ p: V(0, 1.60, 1.50), r: 0.31 }); lantern(H, B, 0.64, 1.04, 1.56);
    B.add(G.tube([[1.0, 1.9, 0.1], [1.45, 2.0, 0.15], [1.75, 2.25, 0.15]], 0.085, 10, 8), bark); B.add(G.tube([[1.4, 2.0, 0.15], [1.6, 1.9, 0.35]], 0.05, 6, 8), bark); H.chim = V(-0.55, h + 1.0, -0.6); B.add(G.rcyl(0.13, 0.15, 0.8, 0.03, 12), BRICK, T(-0.62, h + 0.72, -0.62));
    H.caps.push(snowCap([S], { wrap: true, thick: 0.40, nu: 40, nv: 13, seed: 15 })); H.top = h + 1.6; H.slides = [[-1.62, 0.45], [1.62, 0.45]]; H.zf = 1.36; H.w = 2.6;
    const gp = []; for (let i = 0; i <= 16; i++) { const a = lerp(-1.4, 1.4, i / 16), q = S(0, 0.985); gp.push(V(Math.sin(a) * 1.62, q.y - 0.12 - 0.05 * Math.abs(Math.sin(i * 1.57)), Math.cos(a) * 1.62)); } garland(H, gp, 15);
  },
  deer(H) { // 山小屋（バルコニーと角）
    cottage(H, { w: 2.65, d: 2.3, eave: 1.85, rise: 1.55, over: 0.46, roof: HUE.deer, style: 'plank', wall: C(0.66, 0.080, 60), seed: 5, flare: 0.18 }); const B = H.B, W = H.W, z = H.zf + 0.04; door(H, B, W, 0, 0.12, z, { col: HUE.deer });
    windowAt(B, W, -0.90, 0.62, z, 0, { shutter: HUE.deer, seed: 9 }); windowAt(B, W, 0.90, 0.62, z, 0, { shutter: HUE.deer, seed: 10, v: 1 }); windowAt(B, W, 1.38, 0.62, 0, Math.PI / 2, { shutter: HUE.deer, v: 1 }); windowAt(B, W, -1.38, 0.62, 0, -Math.PI / 2, { shutter: HUE.deer });
    face(H, 0, 2.18, z + 0.05, 0.33); for (const s of [-1, 1]) { B.add(G.tube([[s * 0.18, 2.50, z + 0.08], [s * 0.42, 2.72, z + 0.12], [s * 0.50, 3.00, z + 0.10]], 0.042, 12, 8), C(0.82, 0.05, 75)); B.add(G.tube([[s * 0.40, 2.70, z + 0.12], [s * 0.62, 2.76, z + 0.14]], 0.034, 6, 8), C(0.82, 0.05, 75)); B.add(G.tube([[s * 0.47, 2.86, z + 0.12], [s * 0.66, 2.98, z + 0.12]], 0.030, 6, 8), C(0.82, 0.05, 75)); }
    H.chim = chimney(B, 0.92, 2.2, -0.65, 1.05); lantern(H, B, 0.62, 1.08, z + 0.18); const r = rng(5); for (let i = 0; i < 9; i++) { const row = i < 4 ? 0 : i < 7 ? 1 : 2, k = i < 4 ? i : i < 7 ? i - 4 : i - 7; B.add(G.rcyl(0.105, 0.105, 0.5, 0.02, 12), C(0.55, 0.065, 52), T(-1.72 + (k + row * 0.5) * 0.215, 0.12 + row * 0.185, 0.95, Math.PI / 2)); B.add(G.cyl(0.082, 0.082, 0.01, 12), C(0.82, 0.07, 75), T(-1.72 + (k + row * 0.5) * 0.215, 0.12 + row * 0.185, 1.202, Math.PI / 2)); }
  },
  squirrel(H) { // どんぐりの家
    const B = H.B, W = H.W, nut = C(0.70, 0.105, 65), pr = [[0, 0.0], [0.72, 0.02], [1.12, 0.30], [1.32, 0.75], [1.36, 1.25], [1.30, 1.75]]; const cv = new THREE.CatmullRomCurve3(pr.map(p => V(p[0], p[1], 0))).getPoints(26).map(p => [p.x, p.y]); B.add(G.lathe(cv, 44), p => shade(nut, 0.95 + 0.10 * noise3(Math.atan2(p.x, p.z) * 9, p.y * 0.4, 2)), null, { rough: 0.36 });
    const S = revolve(v => Math.sin(Math.min(v, 1) * 1.50) * 1.62, v => 1.62 + Math.cos(v * 1.50) * 1.22); B.add(slab(S, 40, 10, 0.14, true), WOODD); shingles(B, S, HUE.squirrel, { wrap: true, rows: 8, w: 0.25, h: 0.34, seed: 31, vary: 0.10, cut: [0.46, 1.00, 2.36] }); B.add(G.tube([[0, 2.75, 0], [0.03, 3.05, 0], [0.16, 3.30, 0.05]], 0.095, 12, 10), WOOD); B.add(G.sph(0.115, 12, 8), WOODD, T(0.165, 3.31, 0.05));
    const lf = new THREE.Shape(); lf.moveTo(0, 0); lf.bezierCurveTo(0.26, 0.10, 0.30, 0.36, 0, 0.62); lf.bezierCurveTo(-0.30, 0.36, -0.26, 0.10, 0, 0); B.add(G.ext(lf, 0.03, 0.02, 1), C(0.62, 0.14, 130), T(0.08, 3.08, 0.05, 0.2, 0, -1.1));
    B.add(G.rbox(1.14, 1.42, 0.45, 0.12), nut, T(0, 0.69, 1.18), { rough: 0.5 }); door(H, B, W, 0, 0.12, 1.41, { col: C(0.52, 0.13, 40), trim: CREAM }); for (const s of [-1, 1]) windowAt(B, W, s * Math.sin(0.84) * 1.34, 0.95, Math.cos(0.84) * 1.34, s * 0.84, { round: true, w: 0.46, v: s > 0 ? 1 : 0 });
    B.add(G.rbox(0.92, 0.80, 0.56, 0.10), CREAM, T(0, 1.93, 1.46)); hood(B, 2.31, 1.40, 0.80, HUE.squirrel); face(H, 0, 1.93, 1.76, 0.32); lantern(H, B, 0.64, 1.02, 1.60); H.chim = chimney(B, -0.70, 2.15, -0.55, 0.95); H.caps.push(snowCap([S], { wrap: true, thick: 0.36, nu: 48, nv: 14, seed: 18, drip: 0.03, clear: [0, 2.00, 1.74, 0.62] })); H.top = 2.9; H.slides = [[-1.62, 0.4], [1.62, 0.4]]; H.zf = 1.41; H.w = 2.8;
    const gp = []; for (let i = 0; i <= 16; i++) { const a = lerp(-1.4, 1.4, i / 16); gp.push(V(Math.sin(a) * 1.68, 1.60 - 0.05 * Math.abs(Math.sin(i * 1.57)), Math.cos(a) * 1.68)); } garland(H, gp, 15); const r = rng(1); for (let i = 0; i < 5; i++) { const x = -1.45 - r() * 0.3, z = 1.0 + r() * 0.5; B.add(G.ell(0.085, 0.11, 0.085, 12, 8), nut, T(x, 0.10, z, r(), 0, r()), { rough: 0.4 }); B.add(new THREE.SphereGeometry(0.10, 12, 6, 0, TAU, 0, 1.5), HUE.squirrel, T(x, 0.13, z, r() * .4, 0, r() * .4)); }
  },
  sheep(H) { // もこもこの丸い家
    const B = H.B, W = H.W, R = 1.34, h = 1.45, r = rng(17), wl = C(0.95, 0.018, 85); B.add(G.cyl(R - 0.05, R - 0.02, h, 32), C(0.86, 0.03, 80), T(0, h / 2, 0));
    for (let j = 0; j < 5; j++) { const n = 17; for (let i = 0; i < n; i++) { const a = (i + (j % 2) * 0.5) / n * TAU; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.42) continue; if (j > 0 && j < 4 && Math.abs(Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) - 0.84) < 0.22) continue; const s = r.range(0.235, 0.29); B.add(G.sph(s, 12, 9), shade(wl, r.range(0.94, 1.02)), T(Math.sin(a) * (R - 0.05), 0.16 + j * 0.30, Math.cos(a) * (R - 0.05)), { rough: 0.95 }); } }
    const S = revolve(v => 0.03 + v * (R + 0.44), v => h + 1.45 - 1.45 * (v * 0.75 + 0.25 * v * v)); B.add(slab(S, 36, 8, 0.10, true), WOODD); shingles(B, S, HUE.sheep, { wrap: true, rows: 8, seed: 51, cut: [0.46, 0.95, 2.22] }); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, p = S(i / 16, 1); B.add(G.sph(0.13, 10, 8), wl, T(p.x, p.y - 0.06, p.z)); } B.add(G.sph(0.24, 16, 12), wl, T(0, h + 1.54, 0));
    for (const s of [-1, 1]) { const hp = []; for (let i = 0; i <= 20; i++) { const t = i / 20 * 5.0 + 1.2; hp.push([s * (0.62 + Math.cos(t) * 0.20 * (1 - i / 30)), 1.80 + Math.sin(t) * 0.20 * (1 - i / 30), R + 0.46 + i * 0.006]); } B.add(G.tube(hp, 0.070, 30, 8), C(0.80, 0.06, 70)); }
    B.add(G.rbox(1.22, 1.42, 0.45, 0.08), wl, T(0, 0.69, R - 0.08)); door(H, B, W, 0, 0.12, R + 0.16, { col: HUE.sheep }); for (const s of [-1, 1]) windowAt(B, W, s * Math.sin(0.84) * (R + 0.10), 0.80, Math.cos(0.84) * (R + 0.10), s * 0.84, { round: true, w: 0.48, v: s > 0 ? 1 : 0 });
    B.add(G.rbox(0.92, 0.80, 0.56, 0.10), wl, T(0, 1.78, R + 0.16)); hood(B, 2.16, R + 0.10, 0.80, HUE.sheep); face(H, 0, 1.78, R + 0.46, 0.32); lantern(H, B, 0.66, 1.02, R + 0.36); H.chim = chimney(B, 0.70, 1.8, -0.6, 1.0);
    H.caps.push(snowCap([S], { wrap: true, thick: 0.40, nu: 48, nv: 14, seed: 23, clear: [0, 1.86, 1.84, 0.66] })); H.top = h + 1.6; H.slides = [[-R - 0.45, 0.4], [R + 0.45, 0.4]]; H.zf = R + 0.16; H.w = 2.7; const gp = []; for (let i = 0; i <= 16; i++) { const a = lerp(-1.35, 1.35, i / 16); gp.push(V(Math.sin(a) * (R + 0.50), h - 0.17 - 0.05 * Math.abs(Math.sin(i * 1.57)), Math.cos(a) * (R + 0.50))); } garland(H, gp, 15, 0.56);
  },
};

// 郵便受け：大きな顔の丸看板つき。ここが「置き場」の目印
export function mailbox(kind, propMat) {
  const B = new Builder(), col = HUE[kind]; B.add(G.rcyl(0.055, 0.065, 0.92, 0.02, 10), WOOD, T(0, 0.46, 0), { vary: 0.1 }); B.add(G.rbox(0.34, 0.08, 0.34, 0.03), WOODD, T(0, 0.90, 0));
  const s = new THREE.Shape(); s.moveTo(-0.21, 0); s.lineTo(0.21, 0); s.lineTo(0.21, 0.16); s.absarc(0, 0.16, 0.21, 0, Math.PI); s.lineTo(-0.21, 0); B.add(G.ext(s, 0.50, 0.03, 2, 12), col, T(0, 0.95, 0), { rough: 0.42 });
  const g = new THREE.Group(), m = new THREE.Mesh(B.build({ aoRange: 0.3, grid: 0.05 }), propMat); m.castShadow = m.receiveShadow = true; g.add(m);
  const L = new Builder(); L.add(G.ext(s, 0.03, 0.025, 1, 12), shade(col, 1.08), T(0, 0, 0), { rough: 0.42 }); L.add(G.sph(0.035, 10, 8), GOLD, T(0, 0.27, 0.04), { metal: 0.6, rough: 0.3 }); const lid = new THREE.Mesh(L.build({ ao: 0 }), propMat); lid.position.set(0, 0.95, 0.29); g.add(lid);
  const F = new Builder(); F.add(G.rbox(0.04, 0.34, 0.03, 0.01, 1), CREAM, T(0, 0.17, 0)); F.add(G.rbox(0.05, 0.15, 0.22, 0.02), C(0.62, 0.21, 28), T(0, 0.30, 0.10), { rough: 0.4 }); const flag = new THREE.Mesh(F.build({ ao: 0 }), propMat); flag.position.set(0.255, 1.10, 0.0); flag.rotation.x = Math.PI / 2; flag.castShadow = true; g.add(flag);
  const P = new Builder(); P.add(G.rcyl(0.56, 0.56, 0.10, 0.04, 36), CREAM, T(0, 0, 0, Math.PI / 2), { rough: 0.6 }); P.add(G.tor(0.52, 0.055, 10, 40), col, T(0, 0, 0.045), { rough: 0.4 }); P.add(G.rcyl(0.04, 0.04, 0.3, 0.01, 8), WOOD, T(0, -0.62, 0)); const plate = new THREE.Group(), pm = new THREE.Mesh(P.build({ ao: 0.3, ground: false, aoRange: 0.2, grid: 0.05 }), propMat); pm.castShadow = true; plate.add(pm); plate.position.set(0, 2.06, 0); g.add(plate);
  return { group: g, lid, flag, plate, faceR: 0.47 };
}

export function buildHouse(kind, x, z, ry, y, propMat) {
  const H = { kind, group: new THREE.Group(), B: new Builder(), W: new Glass(), caps: [], lamps: [], faces: [], mat: propMat, color: HUE[kind] };
  MAKE[kind](H); const body = new THREE.Mesh(H.B.build(), propMat); body.castShadow = body.receiveShadow = true; H.group.add(body); H.body = body;
  const gl = H.W.build(); H.glass = gl; H.group.add(gl); for (const c of H.caps) H.group.add(c); H.glows = H.W.glows;
  H.group.position.set(x, y, z); H.group.rotation.y = ry; H.group.updateMatrixWorld(true); H.x = x; H.z = z; H.y = y; H.ry = ry; H.B = null; H.W = null;
  H.toWorld = v => v.clone().applyMatrix4(H.group.matrixWorld); return H;
}
