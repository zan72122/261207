// 共通の uniform と GLSL。光・空・霞・影・風はここだけで決める。
import * as T from 'three';

export const U = {
  uTime: { value: 0 }, uCam: { value: new T.Vector3() }, uWind: { value: 0.2 }, uWindD: { value: new T.Vector2(0.8, 0.6) },
  uSun: { value: new T.Vector3(0.7, 0.5, 0.4) }, uSunC: { value: new T.Vector3(3, 2.6, 2) }, uSk: { value: new T.Vector3(0.7, 0.5, 0.4) },
  uZen: { value: new T.Vector3() }, uHor: { value: new T.Vector3() }, uHorS: { value: new T.Vector3() }, uGlow: { value: new T.Vector3() },
  uSH: { value: [0, 1, 2, 3].map(() => new T.Vector3()) }, uBounce: { value: new T.Vector3() }, uFog: { value: new T.Vector4(0.004, 0.05, 2, 1) },
  uLampC: { value: new T.Vector3(1, 0.55, 0.2) }, uGrp: { value: new Float32Array(16) }, uLz: { value: Array.from({ length: 5 }, () => new T.Vector4(0, 0, 10, 0)) }, uLzB: { value: 0 },
  uShN: { value: null }, uShW: { value: null }, uMN: { value: new T.Matrix4() }, uMW: { value: new T.Matrix4() }, uShS: { value: new T.Vector4(1 / 2048, 1 / 2048, 14, 150) },
  uTA: { value: null }, uTAn: { value: null }, uTB: { value: null }, uTBn: { value: null }, uG0: { value: null }, uG1: { value: null }, uG2: { value: null }, uHt: { value: null }, uHm: { value: null },
  uSp: { value: new T.Vector3(0, -999, 0) }, uSx: { value: new T.Vector3(1, 0, 0) }, uSy: { value: new T.Vector3(0, 1, 0) }, uSc: { value: new T.Vector4(0, 0, 0, 0) },
  uMe: { value: new T.Vector4(0, 0, 0, 0) }, uJig: { value: new T.Vector4(0, 0, .001, 0) }, uJigA: { value: new T.Vector2() }, uSee: { value: new T.Vector4(0, 0, 0, 0) }, uBloomG: { value: 1 },
};

export const NOISE = /* glsl */`
float h11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h22(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h12(i), h12(i + vec2(1, 0)), f.x), mix(h12(i + vec2(0, 1)), h12(i + vec2(1, 1)), f.x), f.y); }
`;
export const VERT = /* glsl */`
precision highp float; precision highp int; precision highp sampler2D;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
uniform float uTime, uWind; uniform vec2 uWindD; uniform vec3 uCam; uniform vec4 uLz[5]; uniform float uLzB; uniform vec4 uMe, uJig; uniform vec2 uJigA;
${NOISE}
// さわられて、根もとから傾いてゆれる物（荷車・木）
vec3 jig(vec3 w){ float k = (1. - smoothstep(uJig.z * .8, uJig.z, distance(w.xz, uJig.xy))) * max(0., w.y - uJig.w); return vec3(uJigA.x * k, 0., uJigA.y * k); }
// 風。突風の波が風下へ走る。w=しなりやすさ、ph=株ごとのずれ
vec3 wind(vec3 p, float w, float ph){
  float t = uTime; vec2 q = p.xz * .11 - uWindD * t * (.5 + uWind * .9); float g = vn(q) * .65 + vn(q * 2.7 + 7.) * .35; g = smoothstep(.25, .85, g);
  float s = (.16 + uWind) * w; vec2 a = uWindD * (g * 1.25 + .12) * s; float f = t * (2.1 + uWind * 2.) + ph * 6.283 + dot(p.xz, uWindD) * .9;
  a += (uWindD * sin(f) + vec2(-uWindD.y, uWindD.x) * sin(f * .73 + ph * 9.) * .7) * s * (.10 + .22 * g); return vec3(a.x, -dot(a, a) * .45, a.y);
}
// 灯りは場所ごとにともる
float lampAt(vec2 p){ float s = .0001, l = 0.; for (int i = 0; i < 5; i++){ float w = max(0., 1. - distance(p, uLz[i].xy) / uLz[i].z); s += w; l += w * uLz[i].w; } return s > .01 ? mix(uLzB, l / s, min(1., s * 3.)) : uLzB; }
`;
export const FRAG = /* glsl */`
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray; precision highp sampler2DShadow;
uniform mat4 viewMatrix; uniform float uTime, uWind; uniform vec3 uCam, uSun, uSunC, uSk, uZen, uHor, uHorS, uGlow, uSH[4], uBounce, uLampC; uniform vec4 uFog, uShS, uMe, uSee; uniform float uGrp[16], uBloomG;
uniform sampler2DShadow uShN, uShW; uniform mat4 uMN, uMW; uniform vec3 uSp, uSx, uSy; uniform vec4 uSc;
layout(location = 0) out vec4 oC;
${NOISE}
vec3 skyBase(vec3 d){
  float y = max(d.y, 0.), s = dot(d, uSk), a = dot(normalize(d.xz + 1e-5), normalize(uSk.xz + 1e-5)) * .5 + .5; vec3 h = mix(uHor, uHorS, a * a * (.35 + .65 * a));
  float k = 1. - pow(1. - y, 3.4); vec3 c = mix(h, uZen, k); float g = max(s, 0.); return c + uGlow * (pow(g, 5.) * .16 + pow(g, 28.) * .30) * (1. - .55 * k);
}
vec3 skyE(vec3 n){ return max(uSH[0] + uSH[1] * n.x + uSH[2] * n.y + uSH[3] * n.z, vec3(.0)); }
vec3 fogged(vec3 c, vec3 wp){
  vec3 v = wp - uCam; float L = length(v); vec3 d = v / L; float b = uFog.y, dy = d.y; float h0 = exp(-max(uCam.y - uFog.z, -2.) * b), k = abs(dy) > 1e-3 ? (1. - exp(-L * dy * b)) / (dy * b) : L; float od = uFog.x * (h0 * k + L * .12);
  float f = 1. - exp(-max(od, 0.)); vec3 fc = skyBase(normalize(vec3(d.x, max(d.y, 0.) * .6 + .02, d.z))); return mix(c, fc * uFog.w, f);
}
float shW(vec3 p){
  vec3 q = (uMW * vec4(p, 1.)).xyz; if (any(greaterThan(abs(q - .5), vec3(.499)))) return 1.; float e = uShS.y * .75;
  return (texture(uShW, q + vec3(-e, -e, 0)) + texture(uShW, q + vec3(e, -e, 0)) + texture(uShW, q + vec3(-e, e, 0)) + texture(uShW, q + vec3(e, e, 0))) * .25;
}
// 回る帆の影：影の地図に焼かず、太陽の向きに帆の面まで進んだ点で、布と格子を直に計算する
float bar(float x, float h, float w){ return smoothstep(h + w, h - w * .4, abs(x)); }
float sailSh(vec3 p){
  vec3 n = cross(uSx, uSy); float d = dot(uSun, n); if (abs(d) < .04) return 1.; float t = dot(uSp - p, n) / d; if (t < .45) return 1.; vec3 q = p + uSun * t - uSp; vec2 c = vec2(dot(q, uSx), dot(q, uSy)); float r = dot(c, c); if (r > 66.) return 1.;
  vec2 b; float k; if (abs(c.y) > abs(c.x)) { b = c.y > 0. ? c : -c; k = c.y > 0. ? uSc.x : uSc.z; } else { b = c.x > 0. ? vec2(-c.y, c.x) : vec2(c.y, -c.x); k = c.x > 0. ? uSc.y : uSc.w; }
  float w = .010 + t * .0046, v = (b.y - 1.55) / 6.2, a = bar(b.x, .085, w) * step(b.y, 7.8); if (v > 0. && v < 1.02 && b.x > -.32 && b.x < 1.76) { float g = max(bar((fract(v * 16. + .5) - .5) * .3875, .018, w), max(bar(b.x - .42, .02, w), max(bar(b.x - 1.06, .02, w), max(bar(b.x - 1.72, .02, w), bar(b.x + .30, .02, w))))); a = max(a, g); a = max(a, smoothstep(.10 - w, .10 + w, b.x) * smoothstep(1.76 + w, 1.76 - w, b.x) * smoothstep(k + .012, k - .012, v) * step(.001, k) * .94); } return 1. - a * smoothstep(66., 62., r) * smoothstep(.04, .14, abs(d));
}
float shadow0(vec3 p, vec3 n){
  float nl = clamp(1. - dot(n, uSun), 0., 1.); vec3 q = (uMN * vec4(p + n * (.014 + .03 * nl), 1.)).xyz; vec2 a = abs(q.xy - .5); float m = max(a.x, a.y), w = smoothstep(.42, .49, m), r = 1.;
  if (w < 1. && q.z < 1.){
    float e = uShS.x; vec2 uv = q.xy / e + .5, i = floor(uv), f = uv - i; i = (i - .5) * e; vec3 o = vec3(q.z, 0., 0.); // 3x3 テント
    vec2 w0 = 4. - 3. * f, w1 = vec2(7.), w2 = 1. + 3. * f; vec2 u0 = (3. - 2. * f) / w0 - 2., u1 = (3. + f) / w1, u2 = f / w2 + 2.; float s = 0.;
    s += w0.x * w0.y * texture(uShN, vec3(i + vec2(u0.x, u0.y) * e, q.z)); s += w1.x * w0.y * texture(uShN, vec3(i + vec2(u1.x, u0.y) * e, q.z)); s += w2.x * w0.y * texture(uShN, vec3(i + vec2(u2.x, u0.y) * e, q.z));
    s += w0.x * w1.y * texture(uShN, vec3(i + vec2(u0.x, u1.y) * e, q.z)); s += w1.x * w1.y * texture(uShN, vec3(i + vec2(u1.x, u1.y) * e, q.z)); s += w2.x * w1.y * texture(uShN, vec3(i + vec2(u2.x, u1.y) * e, q.z));
    s += w0.x * w2.y * texture(uShN, vec3(i + vec2(u0.x, u2.y) * e, q.z)); s += w1.x * w2.y * texture(uShN, vec3(i + vec2(u1.x, u2.y) * e, q.z)); s += w2.x * w2.y * texture(uShN, vec3(i + vec2(u2.x, u2.y) * e, q.z)); r = s / 144.;
  } else w = 1.;
  if (w > 0.) r = mix(r, shW(p + n * (.06 + .12 * nl)), w); return r;
}
float shadow(vec3 p, vec3 n){ float s = shadow0(p, n); return s > .01 ? s * sailSh(p) : s; }
float ggx(vec3 n, vec3 v, vec3 l, float r){ vec3 h = normalize(v + l); float a = r * r, nh = max(dot(n, h), 0.), nl = max(dot(n, l), 0.), nv = max(dot(n, v), .05), d = nh * nh * (a * a - 1.) + 1.; float k = (r + 1.) * (r + 1.) * .125; return a * a / (3.14159 * d * d) * nl / (4. * (nl * (1. - k) + k) * (nv * (1. - k) + k) + 1e-4) * nl; }
float fres(float c, float f0){ float k = 1. - c; k *= k * (k * k) ; return f0 + (1. - f0) * k; }
// 焼いた光：b.x 空の見え方、b.y 照り返し、b.z 灯り（符号化を戻した値）
vec3 lit(vec3 al, vec3 n, vec3 wp, vec3 b, float sh, float wrap, float trans){
  float d = dot(n, uSun); float nl = max((d + wrap) / (1. + wrap), 0.); vec3 s = uSunC * sh * (nl / (1. + wrap) + trans * max(-d, 0.));
  return al * (s + skyE(n) * b.x + uBounce * b.y + uLampC * b.z * 2.6);
}
`;
export function mat(o) {
  const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: { ...U, ...(o.u || {}) }, vertexShader: VERT + o.v, fragmentShader: FRAG + o.f, defines: o.d || {}, side: o.side ?? T.FrontSide, transparent: !!o.tr, depthWrite: o.dw ?? !o.tr, depthTest: o.dt ?? true, blending: o.blend ?? T.NormalBlending, colorWrite: o.cw ?? true });
  if (o.premul) { m.blending = T.CustomBlending; m.blendSrc = T.OneFactor; m.blendDst = T.OneMinusSrcAlphaFactor; m.blendEquation = T.AddEquation; m.premultipliedAlpha = true; }
  if (o.off) { m.polygonOffset = true; m.polygonOffsetFactor = o.off; m.polygonOffsetUnits = o.off; } return m;
}
// 影へ描く時は色を書かない素材に差し替える
export const casters = [];
export function cast(mesh, depth, near = true, wide = true, dg = null) { casters.push({ mesh, mat: mesh.material, depth, dg, g: mesh.geometry }); if (near) mesh.layers.enable(1); if (wide) mesh.layers.enable(2); return mesh; }
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
export const angd = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
export { rng } from "./rand.js";
