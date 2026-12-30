// 雲海と空。時刻ごとの色見本（HOURS）を混ぜて、照明の値も一緒に決める
import * as THREE from 'three';
import { U, COMMON } from './shading.js';

const c3 = (r, g, b) => new THREE.Vector3(r, g, b);
const dir = (az, el) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return c3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); };
const LOW = dir(60, 14.5), HIGH = dir(-50, 48);

// sky=空の光, bounce=照り返し, lamp=灯り。lampOn は灯りの玉の明るさ
export const HOURS = {
  morning: { sun: LOW, sunCol: c3(4.2, 3.15, 2.15), sky: c3(.72, .88, 1.10), bounce: c3(1.75, 1.45, 1.15), lamp: c3(1.05, .60, .28), lampOn: .75, zen: c3(.12, .36, .84), hor: c3(.80, .90, 1.02), glow: c3(1.5, 1.10, .74), cSun: c3(2.2, 1.78, 1.42), cSky: c3(.58, .70, .94), cUnd: c3(.07, .08, .10), low: 1, stars: 0, fog: c3(.68, .76, .86), exp: 1.02, grade: c3(.35, .35, .6), dust: .72 },
  noon: { sun: HIGH, sunCol: c3(5.2, 4.5, 3.2), sky: c3(.66, .92, 1.16), bounce: c3(1.9, 1.75, 1.2), lamp: c3(.62, .38, .19), lampOn: .45, zen: c3(.055, .27, .86), hor: c3(.62, .90, 1.16), glow: c3(1.2, 1.1, .8), cSun: c3(2.5, 2.35, 2.05), cSky: c3(.62, .82, 1.12), cUnd: c3(.04, .10, .08), low: 0, stars: 0, fog: c3(.60, .74, .84), exp: 1.0, grade: c3(.25, .45, .45), dust: .9 },
  afternoon: { sun: dir(-58, 36), sunCol: c3(5.0, 3.85, 2.35), sky: c3(.60, .84, 1.16), bounce: c3(2.0, 1.6, 1.05), lamp: c3(.72, .43, .21), lampOn: .5, zen: c3(.030, .22, .84), hor: c3(.52, .86, 1.20), glow: c3(1.8, 1.25, .7), cSun: c3(2.7, 2.2, 1.6), cSky: c3(.54, .76, 1.14), cUnd: c3(.03, .10, .14), low: 0, stars: 0, fog: c3(.56, .72, .88), exp: 1.0, grade: c3(.2, .35, .75), dust: 1 },
  night: { sun: dir(-38, 40), sunCol: c3(.24, .32, .56), sky: c3(.050, .072, .165), bounce: c3(.10, .12, .20), lamp: c3(1.55, .84, .36), lampOn: 1, zen: c3(.006, .011, .040), hor: c3(.030, .046, .115), glow: c3(.06, .08, .16), cSun: c3(.125, .165, .30), cSky: c3(.024, .034, .080), cUnd: c3(.012, .010, .026), low: 0, stars: 1, fog: c3(.028, .040, .092), exp: .84, grade: c3(.1, .15, .9), dust: .7 },
  dawn: { sun: LOW, sunCol: c3(6.4, 3.3, 1.25), sky: c3(.86, .66, .80), bounce: c3(2.5, 1.45, .7), lamp: c3(1.1, .62, .28), lampOn: .8, zen: c3(.13, .24, .56), hor: c3(1.35, .74, .36), glow: c3(3.6, 1.60, .42), cSun: c3(2.7, 1.25, .48), cSky: c3(.62, .46, .60), cUnd: c3(.16, .07, .07), low: 1, stars: 0, fog: c3(.92, .68, .58), exp: 1.04, grade: c3(.7, .25, .5), dust: .8 },
};

const VS = COMMON + /* glsl */`in vec3 position; uniform mat4 viewMatrix, projectionMatrix; out vec3 vD; void main(){ vec4 h = inverse(projectionMatrix) * vec4(position.xy, 1., 1.); vD = transpose(mat3(viewMatrix)) * (h.xyz / h.w); gl_Position = vec4(position.xy, 1., 1.); }`;
const FS = COMMON + /* glsl */`
in vec3 vD; out vec4 outC; uniform sampler2D uSky0, uSky1; uniform vec3 uZen, uHor, uGlow, uCSun, uCSky, uCUnd; uniform float uLow, uStars, uLiftK, uAurora, uMoon;
vec2 star(vec3 d, float cells, float th){ vec3 q = d * cells; vec3 i = floor(q); float h = h13(i); if (h < th) return vec2(0.); vec3 c = i + .5 + (vec3(h13(i + 7.), h13(i + 13.), h13(i + 23.)) - .5) * .7; vec3 e = normalize(c) * cells - i; float r = length(e + i - q), mg = min(min(min(e.x, 1. - e.x), min(e.y, 1. - e.y)), min(e.z, 1. - e.z)); /* ます目の端で欠ける星は出さない */ float b = (h - th) / (1. - th); return vec2(exp(-r * r * 34.) * smoothstep(.10, .26, mg) * smoothstep(.5, .3, r) * (.25 + b * b * 2.4) * (.75 + .25 * sin(uTime * (1. + 3. * h13(i + 3.)) + h * 40.)), h13(i + 31.)); }
void main(){ vec3 d = normalize(vD); float el = asin(clamp(d.y, -1., 1.)) * 57.2958; float az = atan(d.x, d.z) / 6.28318; float mu = max(dot(d, uSunDir), 0.);
  float up = clamp(d.y, 0., 1.); vec3 c = mix(uHor, uZen, 1. - pow(1. - up, 3.2)); float sw = pow(max(dot(normalize(vec3(d.x, 0., d.z)), normalize(vec3(uSunDir.x, 0., uSunDir.z))), 0.), 3.); c += uGlow * (exp(-abs(d.y - .02) * 7.) * sw * .55 + pow(mu, 18.) * .22);
  if (uStars > 0.) { vec2 s1 = star(d, 90., .984), s2 = star(d, 190., .984); vec3 s = s1.x * mix(vec3(1., .78, .55), vec3(.65, .80, 1.2), s1.y) * 2.4 + s2.x * vec3(.8, .9, 1.1) * 1.0; vec3 b = normalize(vec3(.35, .55, -.76)); float band = exp(-pow(dot(d, b) * 3.6, 2.)); float n = vnoise(d * 5.) * .6 + vnoise(d * 13.) * .4; s += (vec3(.10, .11, .20) + vec3(.10, .05, .09) * n) * band * smoothstep(.25, .85, n) * 1.5; s += s2.x * band * 1.5; c += s * uStars * smoothstep(-.02, .22, d.y); }
  if (uAurora > 0.) { vec2 q = d.xz / (abs(d.y) + .25); float w = sin(q.x * 1.7 + uTime * .05 + 1.4 * sin(q.y * .9 + uTime * .03)); float r = exp(-abs(w) * 3.5) * (.5 + .5 * vnoise(vec3(q * 3., uTime * .08))) * smoothstep(.10, .45, d.y) * smoothstep(1., .55, d.y) * smoothstep(.2, -.6, d.z); c += uAurora * r * mix(vec3(.04, .42, .30), vec3(.28, .12, .42), smoothstep(.25, .75, d.y)); }
  c += uSunCol * (smoothstep(.99955, .99975, mu) * 14. * (1. - uMoon) + pow(mu, 700.) * .9 + pow(mu, 60.) * .035);
  if (uMoon > 0.) { vec3 r = normalize(cross(uSunDir, vec3(0., 1., 0.))), u = cross(r, uSunDir); vec2 m = vec2(dot(d, r), dot(d, u)) / .036; float l = dot(m, m); if (l < 1. && mu > 0.) { vec3 n = vec3(m, sqrt(1. - l)); float t = .72 + .28 * smoothstep(.3, .7, vnoise(n * 2.3 + 3.)); c = mix(c, vec3(1.5, 1.42, 1.18) * t * (.55 + .45 * n.z), uMoon * smoothstep(1., .93, l)); } }
  float lift = uLiftK; float e2 = el + lift * smoothstep(20., -10., el); vec2 uv = vec2(fract(az + uTime * .00006), clamp((60. - e2) / 105., 0.002, .998)); vec2 dx = vec2(dFdx(az), dFdx(uv.y)), dy = vec2(dFdy(az), dFdy(uv.y)); if (abs(dx.x) > .5) dx.x = 0.; if (abs(dy.x) > .5) dy.x = 0.;
  vec4 a = textureGrad(uSky0, uv, dx, dy), b = textureGrad(uSky1, uv, dx, dy); vec3 A = a.rgb * a.rgb * 2.6, B = b.rgb * b.rgb * 2.6; float cov = a.b, thin = b.b;
  float sun = mix(B.r, A.r, uLow); c = mix(c, uCSun * .85 + uCSky * .45, thin * .62 * smoothstep(60., 40., el)); vec3 cl = uCSun * sun + uCSky * A.g + uCUnd * B.g * 2.;
  // 地平へ行くほど空気に溶ける
  float hz = exp(-abs(e2 + .4) * .75); vec3 air = uHor + uGlow * sw * .5; cl = mix(cl, air * cov, clamp(hz * .85, 0., 1.)); float cv = cov; c = c * (1. - cv) + cl; if (e2 < 0.) c = mix(c, mix(uHor, uCSky, .5) * .9, (1. - cov) * smoothstep(0., -6., e2) * .55);
  outC = vec4(c, 400.); }`;

export class Sky {
  constructor(R, tex) {
    this.R = R; const u = this.u = { uSky0: { value: tex.sky0 }, uSky1: { value: tex.sky1 }, uZen: { value: c3() }, uHor: { value: c3() }, uGlow: { value: c3() }, uCSun: { value: c3() }, uCSky: { value: c3() }, uCUnd: { value: c3() }, uLow: { value: 1 }, uStars: { value: 0 }, uLiftK: { value: 0 }, uAurora: { value: 0 }, uMoon: { value: 0 } };
    this.lampOn = { value: 1 }; this.puffU = { uMap: { value: tex.puff }, uCSun: u.uCSun, uCSky: u.uCSky, uHor: u.uHor };
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const m = this.mesh = new THREE.Mesh(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: FS, uniforms: { ...U, ...u }, depthWrite: false, depthFunc: THREE.LessEqualDepth })); m.frustumCulled = false; m.renderOrder = 50; R.scene.add(m);
    this.cur = null; this.puffs(tex);
  }
  // 近くを流れる雲
  puffs() {
    const n = 48, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const a = new Float32Array(n * 4), b = new Float32Array(n * 2); let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) { const an = i / 26 * Math.PI * 2 + rnd() * .5, r = 62 + rnd() * 90; a.set([Math.sin(an) * r, -26 + rnd() * rnd() * 46 - (r < 80 ? 6 : 0), Math.cos(an) * r, 13 + rnd() * 20], i * 4); /* 昇るときに上から流れ落ちてくる雲 */ if (i >= 26) { const near = i < 34, R2 = near ? 26 + rnd() * 14 : 62 + rnd() * 80; a.set([Math.sin(an) * R2, near ? 24 + rnd() * 20 : 16 + rnd() * 40, Math.cos(an) * R2, near ? 7 + rnd() * 6 : 14 + rnd() * 18], i * 4); } b.set([Math.floor(rnd() * 4), rnd()], i * 2); }
    g.setAttribute('iA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(b, 2)); g.instanceCount = n;
    const vs = COMMON + `in vec3 position; in vec4 iA; in vec2 iB; uniform mat4 viewMatrix, projectionMatrix; uniform float uLiftY; out vec2 vUv; out float vS, vF; void main(){ float a = uTime * .0022 * (.6 + iB.y); vec3 c = vec3(iA.x * cos(a) - iA.z * sin(a), iA.y + uLiftY, iA.x * sin(a) + iA.z * cos(a)); vec4 v = viewMatrix * vec4(c, 1.); vec3 rt = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); vS = dot(rt, uSunDir) * .5 + .5; float fl = iB.y > .5 ? -1. : 1.; if (fl < 0.) vS = vS; v.xy += position.xy * iA.w * vec2(1., .9); vUv = (vec2(position.x * fl, position.y) * .5 + .5 + vec2(mod(iB.x, 2.), floor(iB.x / 2.))) * .5; if (fl < 0.) vS = 1. - vS; vF = smoothstep(30., 58., length(v.xyz)); gl_Position = projectionMatrix * v; }`;
    const fs = COMMON + `in vec2 vUv; in float vS, vF; uniform sampler2D uMap; uniform vec3 uCSun, uCSky, uHor; out vec4 o; void main(){ vec4 t = texture(uMap, vec2(vUv.x, 1. - vUv.y)); vec3 l = t.rgb * t.rgb * 2.6; vec3 c = uCSun * mix(l.r, l.b, vS) * .95 + uCSky * l.g * .95; c = mix(c, uHor, .16); float a = t.a * vF; o = vec4(c * a, a); }`;
    this.puffU.uLiftY = { value: 0 }; const m = this.puff = new THREE.Mesh(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vs, fragmentShader: fs, uniforms: { ...U, ...this.puffU }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })); m.frustumCulled = false; m.renderOrder = 60; this.R.scene.add(m);
  }
  // a から b へ k だけ進んだ時刻にする
  set(a, b = a, k = 0) {
    const A = HOURS[a], B = HOURS[b], u = this.u, mx = (n) => A[n].clone().lerp(B[n], k), f = (n) => A[n] + (B[n] - A[n]) * k; const sd = mx('sun').normalize();
    U.uSunCol.value.copy(mx('sunCol')); U.uSky.value.copy(mx('sky')); U.uBounce.value.copy(mx('bounce')); U.uLamp.value.copy(mx('lamp')); U.uFog.value.copy(mx('fog')); this.lampOn.value = f('lampOn');
    // 日の向きが大きく変わる間は、光を一度しぼってから新しい向きで灯す
    const far = A.sun.distanceTo(B.sun) > .3 && k > 0 && k < 1; if (far) { const w = Math.abs(k * 2 - 1); U.uSunCol.value.multiplyScalar(w * w); }
    const s2 = far ? (k < .5 ? A.sun : B.sun) : (k < 1 ? A.sun : B.sun).clone(); if (far || U.uSunDir.value.distanceTo(k < 1 && !far ? sd : s2) > .002) { const d = far ? s2 : sd; if (U.uSunDir.value.distanceTo(d) > .002) { U.uSunDir.value.copy(d); this.R.shadowDirty = true; } }
    u.uZen.value.copy(mx('zen')); u.uHor.value.copy(mx('hor')); u.uGlow.value.copy(mx('glow')); u.uCSun.value.copy(mx('cSun')); u.uCSky.value.copy(mx('cSky')); u.uCUnd.value.copy(mx('cUnd')); u.uLow.value = f('low'); u.uStars.value = f('stars') ** 2; u.uMoon.value = (a === 'night' ? 1 - k : 0) + (b === 'night' ? k : 0); if (a === b) u.uMoon.value = a === 'night' ? 1 : 0; u.uAurora.value = u.uMoon.value;
    this.R.exposure = f('exp'); this.R.mFinal.uniforms.uGrade.value.copy(mx('grade')); this.R.mRays.uniforms.uDust.value = f('dust'); this.R.envDirty = true;
  }
}
