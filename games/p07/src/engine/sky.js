// 空・雲・遠くの丘・水面。時刻は t = 0 夜明け前 … 1 朝 … 2 昼 … 3 夕方 … 4 夜 の連続した一本の線
import * as T from 'three';
import { mat, U, ss, mix, clamp } from './common.js';
import { BASE } from './assets.js';
import { GRASS } from './terrain.js';

const K = [ // sun=向き, c=光の色, zen/hor/horS/glow=空, bn=照り返しの色, fog=[濃さ,高さの減り,基準], lamp=灯りの強さ, exp=露出
  { t: 0, sun: [.86, .16, .42], c: [.95, .50, .40], zen: [.085, .125, .30], hor: [.36, .33, .46], horS: [1.05, .56, .36], glow: [1.0, .42, .22], amb: 1.15, bn: [.5, .42, .5], fog: [.0060, .22, .6], lamp: 1.25, exp: 1.5 },
  { t: 1, sun: [.80, .44, .42], c: [3.9, 2.75, 1.75], zen: [.075, .22, .60], hor: [.44, .58, .74], horS: [1.12, .88, .62], glow: [1.0, .68, .38], amb: 1.0, bn: [2.6, 2.1, 1.55], fog: [.0024, .12, .6], lamp: .55, exp: .71 },
  { t: 2, sun: [.30, .82, .49], c: [4.1, 3.55, 2.75], zen: [.055, .20, .66], hor: [.36, .58, .84], horS: [.70, .76, .82], glow: [.6, .5, .35], amb: 1.0, bn: [2.9, 2.6, 2.1], fog: [.0012, .05, .6], lamp: .35, exp: .63 },
  { t: 3, sun: [-.84, .25, .48], c: [4.7, 2.35, .98], zen: [.135, .20, .46], hor: [.50, .42, .52], horS: [1.75, .80, .30], glow: [1.7, .72, .24], amb: 1.0, bn: [2.7, 1.6, .95], fog: [.0024, .09, .6], lamp: .9, exp: .82 },
  { t: 4, sun: [.42, .62, .58], c: [.30, .42, .74], zen: [.020, .036, .105], hor: [.072, .095, .19], horS: [.20, .13, .16], glow: [.10, .05, .05], amb: 1.25, bn: [.16, .20, .34], fog: [.0032, .13, .6], lamp: 1.7, exp: 1.55 },
];
const V3 = a => new T.Vector3(...a), L3 = (o, a, b, t) => o.set(mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t));
export const Day = { t: 0, exp: 1, lamp: 1, cloud: new T.Vector3() };
function skyJS(d, u) { // skyBase と同じ式（環境光の計算に使う）
  const y = Math.max(d.y, 0), s = Math.max(d.dot(u.uSk.value), 0), l = Math.hypot(d.x, d.z) + 1e-5, m = Math.hypot(u.uSk.value.x, u.uSk.value.z), a = (d.x * u.uSk.value.x + d.z * u.uSk.value.z) / (l * m) * .5 + .5, k = 1 - Math.pow(1 - y, 3.4), q = a * a * (.35 + .65 * a), g = (Math.pow(s, 5) * .16 + Math.pow(s, 28) * .3) * (1 - .55 * k);
  return ['x', 'y', 'z'].map(c => mix(mix(u.uHor.value[c], u.uHorS.value[c], q), u.uZen.value[c], k) + u.uGlow.value[c] * g);
}
export function setDay(t) {
  t = clamp(t, 0, 4); let i = Math.min(3, Math.floor(t)), a = K[i], b = K[i + 1], f = t - i; Day.t = t; const s = ss(0, 1, f);
  for (const [k, u] of [['zen', 'uZen'], ['hor', 'uHor'], ['horS', 'uHorS'], ['glow', 'uGlow'], ['bn', 'uBounce']]) L3(U[u].value, a[k], b[k], s);
  const az = k => Math.atan2(k.sun[2], k.sun[0]), el = k => Math.asin(k.sun[1] / Math.hypot(...k.sun)); let A = az(a), B = az(b), sunA, sunE, dim = 1;
  if (i === 3) { // 日が沈み、間をおいて月がのぼる
    if (f < .5) { sunA = A + .22 * f; sunE = mix(el(a), .02, f / .5); dim = 1 - ss(.22, .5, f); } else { sunA = B; sunE = mix(.35, el(b), (f - .5) * 2); dim = ss(.5, .85, f); } const Q = f < .5 ? a : b; L3(U.uSunC.value, Q.c, Q.c, 0).multiplyScalar(dim); if (f < .5) { U.uSunC.value.y *= 1 - f * .7; U.uSunC.value.z *= 1 - f * 1.2; }
    const e2 = mix(el(a), -.16, Math.min(1, f * 1.3)); U.uSk.value.set(Math.cos(A + .22 * f) * Math.cos(e2), Math.sin(e2), Math.sin(A + .22 * f) * Math.cos(e2));
  } else { sunA = mix(A, B, f); sunE = mix(el(a), el(b), f); L3(U.uSunC.value, a.c, b.c, s); U.uSk.value.set(Math.cos(sunA) * Math.cos(sunE), Math.sin(sunE), Math.sin(sunA) * Math.cos(sunE)); }
  U.uSun.value.set(Math.cos(sunA) * Math.cos(sunE), Math.sin(sunE), Math.sin(sunA) * Math.cos(sunE));
  U.uFog.value.set(mix(a.fog[0], b.fog[0], s), mix(a.fog[1], b.fog[1], s), mix(a.fog[2], b.fog[2], s), 1); Day.lamp = mix(a.lamp, b.lamp, s); Day.exp = mix(a.exp, b.exp, s); const am = mix(a.amb, b.amb, s);
  const C = [0, 1, 2].map(() => [0, 0, 0, 0]), d = new T.Vector3(), N = 96; // 空を集めて、向きごとの環境光にする
  for (let k = 0; k < N; k++) { const y = (k + .5) / N, r = Math.sqrt(1 - y * y), p = k * 2.399963; d.set(r * Math.cos(p), y, r * Math.sin(p)); const c = skyJS(d, U), w = 1 / N; for (let q = 0; q < 3; q++) { const v = c[q] * w; C[q][0] += v * .5; C[q][1] += v * d.x; C[q][2] += v * d.y; C[q][3] += v * d.z; } }
  for (let j = 0; j < 4; j++) { U.uSH.value[j].set(C[0][j], C[1][j], C[2][j]).multiplyScalar(am * (j ? 1.02 : 1.72)); if (j === 0) U.uSH.value[0].addScaledVector(U.uBounce.value, .05); if (j === 2) U.uSH.value[2].addScaledVector(U.uBounce.value, -.03); }
  Day.w = [ss(0, .9, t) * (1 - ss(1, 1.9, t)) + (1 - ss(0, .9, t)), ss(1, 1.9, t) * (1 - ss(2, 2.9, t)), ss(2, 2.9, t)]; return Day;
}

export function buildSky(scene) {
  const g = new T.SphereGeometry(1, 48, 24); const u = { uClT: { value: null }, uClW: { value: new T.Vector3() }, uClA: { value: 1 }, uNight: { value: 0 }, uMoon: { value: new T.Vector3(...[.42, .62, .58]).normalize() } };
  const m = new T.Mesh(g, mat({ u, side: T.BackSide, dw: false, v: `in vec3 position; out vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 900., 1.); gl_Position = p.xyww; }`, f: `
    in vec3 vD; uniform sampler2D uClT; uniform vec3 uClW, uMoon; uniform float uClA, uNight;
    void main(){ vec3 d = normalize(vD); vec3 c = skyBase(d); float s = max(dot(d, uSk), 0.); 
      if (uNight > .01){ vec2 q = vec2(atan(d.z, d.x) * 60., d.y * 95.); vec2 i = floor(q); vec2 r = h22(i); float st = step(.86, h12(i + 5.)) * smoothstep(.10, .0, length(q - i - .2 - .6 * r)); c += st * uNight * vec3(.8, .85, 1.) * (.5 + r.x) * (.7 + .3 * sin(uTime * 2. + r.y * 40.)) * smoothstep(.02, .35, d.y); float md = dot(d, uMoon); c += uNight * vec3(.9, .95, 1.) * (smoothstep(.99955, .99975, md) * 2.2 * (.8 + .2 * vn(d.xy * 90.)) + pow(max(md, 0.), 300.) * .22 + pow(max(md, 0.), 24.) * .05); }
      c += uSunC * (1. - uNight) * smoothstep(.99935, .9997, s) * 5.; 
      float az = atan(d.z, d.x) / 6.28318 + uTime * .00035, y = clamp(d.y, 0., 1.); vec4 k = texture(uClT, vec2(az, 1. - sqrt(y))); float lt = dot(k.rgb, uClW); float a = k.a * uClA; a *= smoothstep(.0, .06, d.y);
      vec3 cc = (uSH[0] + uSH[2] * .35) * (.62 + .25 * lt) + uSunC * (lt * .30) * (1. + 1.6 * pow(s, 6.)); cc = mix(cc, c, .25 + .5 * smoothstep(.22, .0, d.y)); c = mix(c, cc, a);
      oC = vec4(c, 1.); }` })); m.frustumCulled = false; m.renderOrder = 50; scene.add(m);
  new T.ImageLoader().load(BASE + 'clouds.webp', im => { const t = new T.Texture(im); t.flipY = false; t.wrapS = T.RepeatWrapping; t.premultiplyAlpha = false; t.minFilter = T.LinearFilter; t.colorSpace = T.NoColorSpace; t.needsUpdate = true; u.uClT.value = t; }); const blank = new T.DataTexture(new Uint8Array(4), 1, 1); blank.needsUpdate = true; u.uClT.value = blank;
  return { update() { u.uClW.value.fromArray(Day.w); u.uNight.value = ss(3.45, 3.95, Day.t); } };
}

export function buildFar(W, scene, flora) {
  const d = W.far, g = new T.BufferGeometry(); g.setAttribute('aP', new T.BufferAttribute(W.get(d.pos), 3)); g.setAttribute('aN', new T.BufferAttribute(W.get(d.nrm), 4, true)); g.setIndex(new T.BufferAttribute(W.get(d.idx), 1));
  const m = new T.Mesh(g, mat({ v: `in vec3 aP; in vec4 aN; out vec3 vW, vN; void main(){ vW = aP; vN = aN.xyz; gl_Position = projectionMatrix * viewMatrix * vec4(aP, 1.); }`, f: `in vec3 vW, vN; ${GRASS}
    // 畑のつぎはぎと生け垣
    void main(){ float r = length(vW.xz); vec2 q = vW.xz + 26. * (vec2(vn(vW.xz * .011), vn(vW.xz * .011 + 40.)) - .5); q = mat2(.88, .47, -.47, .88) * q; vec2 c = q / vec2(64., 46.); float row = floor(c.y); c.x += h11(row) * .7; vec2 i = vec2(floor(c.x), row), f = fract(c); float h = h12(i + 3.); vec3 al = grassTone(vW.xz, .35 + .3 * vn(vW.xz * .02));
      float k = smoothstep(95., 135., r); vec3 fl = h < .3 ? vec3(.46, .34, .115) : h < .5 ? vec3(.21, .24, .07) : h < .62 ? vec3(.30, .20, .30) : h < .78 ? vec3(.23, .15, .09) : al; float st = h12(i + 9.) > .5 ? q.x : q.y; fl *= .9 + .13 * sin(st * 2.4) * smoothstep(420., 160., r); al = mix(al, fl * (.85 + .3 * vn(vW.xz * .09)), k * .9); vec2 e = min(f, 1. - f) * vec2(64., 46.); float he = min(e.x, e.y); al = mix(al, vec3(.05, .085, .024), k * (1. - smoothstep(1.2, 3.4, he)) * .85);
      float wd = smoothstep(.56, .64, vn(vW.xz * .0085 + 11.)) * smoothstep(180., 260., r); al = mix(al, vec3(.045, .075, .028) * (.7 + .6 * vn(vW.xz * .4)), wd); vec3 n = normalize(vN); float cl = smoothstep(.35, .62, vn(vW.xz * .006 - uTime * .010)); vec3 c0 = lit(al, n, vW, vec3(.95, .06, 0.), r < 85. ? shadow(vW, n) : .42 + .58 * cl, .2, 0.); oC = vec4(fogged(c0, vW), 1.); }` })); m.frustumCulled = false; m.renderOrder = 40; scene.add(m);
}
export function buildWater(W, scene) {
  const d = W.water, g = new T.BufferGeometry(); g.setAttribute('aP', new T.BufferAttribute(W.get(d.pos), 3)); g.setAttribute('aF', new T.BufferAttribute(W.get(d.flow), 3)); g.setAttribute('aD', new T.BufferAttribute(W.get(d.dir), 2)); g.setIndex(new T.BufferAttribute(W.get(d.idx), 1));
  const m = new T.Mesh(g, mat({ tr: true, premul: true, side: T.DoubleSide, u: {}, v: `in vec3 aP, aF; in vec2 aD; out vec3 vW, vF; out vec2 vD; out float vLp; void main(){ vW = aP; vF = aF; vD = aD; vLp = lampAt(aP.xz); gl_Position = projectionMatrix * viewMatrix * vec4(aP, 1.); }`, f: `in vec3 vW, vF; in vec2 vD; in float vLp;
    float hh(vec2 p){ float t = uTime; return vn(p * vec2(1.6, 3.2) - vec2(t * 1.5, 0.)) * .6 + vn(p * vec2(3.9, 6.3) - vec2(t * 2.3, t * .2)) * .3 + vn(p * vec2(9., 14.) - vec2(t * 3.4, -t * .3)) * .12; }
    void main(){ vec2 p = vF.xy; float e = .05; float a = hh(p), dx = (hh(p + vec2(e, 0)) - a) / e, dy = (hh(p + vec2(0, e)) - a) / e; vec2 t = vD, b = vec2(-vD.y, vD.x); vec2 g = (t * dx + b * dy) * .075; vec3 N = normalize(vec3(-g.x, 1., -g.y)); vec3 V = normalize(uCam - vW); float nv = max(dot(N, V), 0.), F = fres(nv, .02); vec3 R = reflect(-V, N); R.y = abs(R.y); float sh = shW(vW + vec3(0, .05, 0));
      float dep = vF.z; float o = 1. - exp(-max(dep, 0.) * 3.4); vec3 body = vec3(.035, .105, .095) * (skyE(vec3(0, 1, 0)) + uSunC * sh * .5) + uLampC * vLp * .02; vec3 c = body * o * (1. - F) + skyBase(R) * F * .95 * mix(.55, 1., sh); c += uSunC * sh * pow(max(dot(R, uSun), 0.), 420.) * 9.;
      float fo = smoothstep(.10, .0, dep) * smoothstep(-.02, .015, dep) * smoothstep(.45, .75, vn(p * vec2(4., 9.) - vec2(uTime * 1.7, 0.))) * .55 + smoothstep(.72, .92, a) * .10; vec3 fc = (skyE(vec3(0, 1, 0)) + uSunC * sh) * .55; c = mix(c, fc, fo); float al = clamp(o * (1. - F) + F + fo, 0., 1.) * smoothstep(-.03, .02, dep); vec3 fg = fogged(c / max(al, .001), vW); oC = vec4(fg * al, al); }` })); m.frustumCulled = false; m.renderOrder = 60; scene.add(m);
}
