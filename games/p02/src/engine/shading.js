// すべての面が共有する光の計算。素材ごとの違いは #define で切り替える。
import * as THREE from 'three';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// 全素材で同じ入れ物を指す。値を変えれば全部に効く
export const U = {
  uTime: { value: 0 }, uCam: { value: v3() },
  uSunDir: { value: v3(0, 1, 0) }, uSunCol: { value: v3() }, uSky: { value: v3() }, uBounce: { value: v3() }, uLamp: { value: v3() },
  uFog: { value: v3() }, uFogK: { value: 0.0016 },
  uShS: { value: null }, uShSM: { value: new THREE.Matrix4() }, uShD: { value: null }, uShDM: { value: new THREE.Matrix4() }, uTint: { value: null },
  uEnvIn: { value: null }, uEnvOut: { value: null }, uEnvK: { value: v3(1, 1, 0) },
  uPL: { value: [0, 1, 2].map(() => new THREE.Vector4(0, -99, 0, 1)) }, uPLC: { value: [v3(), v3(), v3()] },
  uProbe: { value: null }, uProbeK: { value: new THREE.Vector4() },
  uWind: { value: 0.5 }, uLift: { value: 0 }, uFeet: { value: new THREE.Vector4(0, -99, 0, .4) },
};

export const LSCALE = 'vec3(1.0, 0.5, 1.6)';

export const COMMON = /* glsl */`
precision highp float; precision highp int; precision highp sampler2DShadow; precision highp samplerCube;
uniform float uTime, uFogK, uWind; uniform vec4 uFeet; uniform vec3 uCam, uSunDir, uSunCol, uSky, uBounce, uLamp, uFog, uEnvK;
float h11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h13(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vnoise(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h13(i), h13(i + vec3(1,0,0)), f.x), mix(h13(i + vec3(0,1,0)), h13(i + vec3(1,1,0)), f.x), f.y), mix(mix(h13(i + vec3(0,0,1)), h13(i + vec3(1,0,1)), f.x), mix(h13(i + vec3(0,1,1)), h13(i + vec3(1,1,1)), f.x), f.y), f.z); }
`;

export const PROBE_VERT = /* glsl */`
uniform sampler2D uProbe; uniform vec4 uProbeK; // half, cells
vec3 probeAt(vec2 g, float layer){ g = clamp(g, vec2(.5), vec2(uProbeK.y - .5)); vec3 c = texture(uProbe, vec2(g.x / uProbeK.y, (g.y + layer * uProbeK.y) / (uProbeK.y * 5.))).rgb; return c * c * ${LSCALE}; }
vec3 probe(vec3 p, vec3 n){
  vec2 g = (p.xz + uProbeK.x) / (2. * uProbeK.x) * uProbeK.y;
  vec4 w = vec4(n.y, dot(n, vec3(.94,.33,0.)), dot(n, vec3(-.47,.33,.81)), dot(n, vec3(-.47,.33,-.81))) * .5 + .5; w *= w;
  vec3 low = (probeAt(g,0.) * w.x + probeAt(g,1.) * w.y + probeAt(g,2.) * w.z + probeAt(g,3.) * w.w) / (w.x + w.y + w.z + w.w);
  float inside = smoothstep(10.4, 9.6, length(p.xz));
  vec3 hi = mix(low, probeAt(g, 4.) * (.55 + .45 * n.y), .75);
  vec3 top = mix(vec3(.72 + .28 * n.y, .28, 0.), vec3(.20 + .10 * n.y, .05, .10), inside * step(p.y, 14.));
  return p.y < 3.6 ? mix(low, hi, clamp((p.y - .9) / 2.7, 0., 1.)) : mix(hi, top, clamp((p.y - 3.6) / 5., 0., 1.)); }
`;

// 群れて動くもの・人・木の葉などの頂点側は各ファイルが VERT_MAIN を差し替える
export const LIGHT_FRAG = /* glsl */`
uniform sampler2DShadow uShS, uShD; uniform sampler2D uTint; uniform mat4 uShSM, uShDM; uniform samplerCube uEnvIn, uEnvOut; uniform vec4 uPL[3]; uniform vec3 uPLC[3];
float shadowS(vec3 p, vec3 n){
  vec3 q = (uShSM * vec4(p + n * .055 + uSunDir * .03, 1.)).xyz; if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return 1.;
  vec2 t = 1. / vec2(textureSize(uShS, 0)); q.z -= .00035;
  return (texture(uShS, q + vec3(-.75, -.35, 0.) * vec3(t, 1.)) + texture(uShS, q + vec3(.35, -.75, 0.) * vec3(t, 1.)) + texture(uShS, q + vec3(.75, .35, 0.) * vec3(t, 1.)) + texture(uShS, q + vec3(-.35, .75, 0.) * vec3(t, 1.))) * .25; }
float shadowD(vec3 p, vec3 n){
  vec3 q = (uShDM * vec4(p + n * .012 + uSunDir * .012, 1.)).xyz; vec2 e = abs(q.xy - .5); if (max(e.x, e.y) > .495 || q.z > 1.) return 1.;
  vec2 t = 1.3 / vec2(textureSize(uShD, 0)); q.z -= .0008;
  float s = (texture(uShD, q + vec3(-.75, -.35, 0.) * vec3(t, 1.)) + texture(uShD, q + vec3(.35, -.75, 0.) * vec3(t, 1.)) + texture(uShD, q + vec3(.75, .35, 0.) * vec3(t, 1.)) + texture(uShD, q + vec3(-.35, .75, 0.) * vec3(t, 1.))) * .25;
  return mix(s, 1., smoothstep(.42, .495, max(e.x, e.y))); }
vec3 sunAt(vec3 p, vec3 n){
  float s = shadowS(p, n); if (s <= 0.) return vec3(0.); s *= shadowD(p, n);
  vec3 q = (uShSM * vec4(p, 1.)).xyz; vec4 g = texture(uTint, q.xy); vec3 t = vec3(1.); if (q.z > g.a + .0004) { float h = .0052; vec3 b = (g.rgb * 2. + texture(uTint, q.xy + vec2(h, h * .4)).rgb + texture(uTint, q.xy + vec2(-h * .4, h)).rgb + texture(uTint, q.xy + vec2(-h, -h * .4)).rgb + texture(uTint, q.xy + vec2(h * .4, -h)).rgb) / 6.; t = mix(vec3(dot(b, vec3(.33))), b, .85) * 1.15; if (p.y < 7.6 && dot(p.xz, p.xz) < 3.2) t *= .10 + .50 * smoothstep(3.0, 7.4, p.y); /* 広間の幹：色ガラスの光の下の端をぼかす */ }
  return uSunCol * s * t; }
vec3 envAt(vec3 p, vec3 r, float rough){
  float inside = smoothstep(10.0, 9.2, length(p.xz)) * smoothstep(15.2, 14.6, p.y); float lod = rough * 6.;
  vec3 a = inside > 0. ? textureLod(uEnvIn, (p - vec3(0., 2.6, 5.4)) * .16 + r, lod).rgb * uEnvK.x : vec3(0.); vec3 b = inside < 1. ? textureLod(uEnvOut, r, lod).rgb * uEnvK.y : vec3(0.);
  return mix(b, a, inside); }
vec3 envBRDF(vec3 f0, float rough, float nv){ vec4 r = rough * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04); float a004 = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y; vec2 ab = vec2(-1.04, 1.04) * a004 + r.zw; return f0 * ab.x + ab.y; }
float ggx(float nh, float a){ float a2 = a * a, d = nh * nh * (a2 - 1.) + 1.; return a2 / (3.14159 * d * d); }
float vis(float nv, float nl, float a){ return .5 / max(mix(2. * nl * nv, nl + nv, a), 1e-4); }
vec3 dominant(vec3 p){ float ins = smoothstep(9.9, 8.9, length(p.xz)) * step(p.y, 15.); return normalize(mix(vec3(0., 1., 0.), normalize(vec3(0., 13., 0.) - p), ins)); }

struct Surf { vec3 alb; vec3 n; vec3 ng; float rough; float metal; vec3 l3; float trans; float sheen; float specK; };
vec3 lit(Surf s, vec3 p){
  vec3 V = normalize(uCam - p); float nv = max(dot(s.n, V), 1e-3); vec3 dn = dFdx(s.n), dm = dFdy(s.n); float r2 = s.rough * s.rough; float a = sqrt(min(r2 * r2 + min(.5 * (dot(dn, dn) + dot(dm, dm)), .16), 1.)); float rough = sqrt(a);
  vec3 f0 = mix(vec3(.04) * s.specK, s.alb, s.metal), dif = s.alb * (1. - s.metal);
  // 焼いた光。細かい凹凸は「光の来る向き」に対する傾きで効かせる
  vec3 dom = dominant(p); float k = clamp(1. + 1.15 * (dot(s.n, dom) - dot(s.ng, dom)), .35, 1.8);
  vec3 E = s.l3.r * uSky + s.l3.g * uBounce + s.l3.b * uLamp; E *= k;
  vec3 c = dif * E; 
  vec3 sun = sunAt(p, s.ng); float nl = dot(s.n, uSunDir), ngl = smoothstep(-.02, .10, dot(s.ng, uSunDir));
  float d = max(nl, 0.) * ngl; c += dif * sun * d;
  if (s.trans > 0.) { float b = max(-dot(s.ng, uSunDir), 0.) * .75 + .25; c += dif * vec3(1.05, 1.15, .55) * sun * s.trans * b * (.4 + .6 * pow(max(dot(-V, uSunDir), 0.), 3.)); }
  vec3 H = normalize(V + uSunDir); float nh = max(dot(s.n, H), 0.), vh = max(dot(V, H), 0.); vec3 F = f0 + (1. - f0) * pow(1. - vh, 5.);
  c += F * sun * d * ggx(nh, max(a, .02)) * vis(nv, max(nl, 1e-3), a);
  for (int i = 0; i < 3; i++) { vec3 q = uPL[i].xyz - p; float r = dot(q, q); float w = uPL[i].w; float f = 1. - clamp(r / (w * w), 0., 1.); if (f <= 0.) continue; vec3 l = q / sqrt(r + 1e-4); float at = f * f / (r + .06); float nd = max(dot(s.n, l) * .75 + .25, 0.); vec3 h2 = normalize(V + l); c += uPLC[i] * at * (dif * nd + f0 * nd * ggx(max(dot(s.n, h2), 0.), max(a, .12)) * .25); }
  if (s.sheen > 0.) { float f = pow(1. - nv, 2.5); c += s.sheen * f * (E + sun * (.25 + .75 * max(nl, 0.))) * mix(vec3(dot(s.alb, vec3(.33))), s.alb, .5); }
  float eo = clamp(dot(s.l3, vec3(1.6, 1.2, 1.6)), 0., 1.); float inside = smoothstep(10.0, 9.2, length(p.xz)); float so = mix(clamp(pow(nv + eo, exp2(-10. * rough - 1.)) - 1. + eo, 0., 1.), clamp(eo * 5., .15, 1.), inside);
  vec3 R = reflect(-V, s.n); c += envAt(p, R, rough) * envBRDF(f0, rough, nv) * so;
  return c; }
vec4 fogged(vec3 c, vec3 p){ float d = distance(p, uCam); float f = 1. - exp(-d * uFogK); return vec4(mix(c, uFog, f), d); }
`;

export const VERT_STATIC = /* glsl */`
in vec3 position; in vec3 normal; in vec2 uv; in vec4 color;
#ifdef LM
in vec2 luv; out vec2 vLuv;
#else
in vec4 l3; out vec3 vL3;
#endif
#ifdef GROW
in vec3 anchor; uniform float uGrow;
#endif
uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform mat3 normalMatrix;
out vec3 vP, vN, vC; out vec2 vUv;
void main(){ vec4 w = modelMatrix * vec4(position, 1.); vN = mat3(modelMatrix) * normal; vC = color.rgb * color.rgb; vUv = uv;
#ifdef LM
  vLuv = luv;
#else
  vL3 = l3.rgb * l3.rgb * ${LSCALE};
#endif
#ifdef GROW
  float g = clamp(uGrow * 1.6 - .6 * h13(floor(anchor * 3.)), 0., 1.); g = g < 1. ? g * g * (3. - 2. * g) * (1. + .18 * sin(g * 3.1416)) : 1.; w.xyz = mix(anchor, w.xyz, max(g, .0005));
#endif
#ifdef SWAY
  float sw = SWAY; w.x += sin(uTime * 1.3 + w.x * .5 + w.z * .7) * sw * uWind; w.z += cos(uTime * 1.1 + w.x * .6) * sw * uWind * .7;
#endif
  vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }
`;

const FRAG_STD = /* glsl */`
in vec3 vP, vN, vC; in vec2 vUv;
#ifdef LM
in vec2 vLuv; uniform sampler2D uLight;
#else
in vec3 vL3;
#endif
uniform sampler2D uMap;
#ifdef NMAP
uniform sampler2D uNrm;
#endif
uniform vec4 uK; // rough の倍率, 法線の強さ, 光沢の布, 自分の光
uniform vec3 uTintC; uniform float uWake;
#ifdef STONES
// 道の敷石：中心が道の中に入る石だけをまるごと残し、ほかは草地にする。石が一直線に断ち切られない
uniform highp sampler2D uStone; uniform sampler2D uMoss; uniform vec4 uPath; uniform vec3 uMossT;
float inPath(vec2 c){
 #if STONES == 1
  return max(min(1.02 - abs(c.x), 21.2 - c.y), 2.14 - length(c - vec2(0., 18.7)));
 #elif STONES == 2
  float z = c.y, f = z > 6.5 ? mix(.25, 0., smoothstep(6.5, 9.2, z)) : z > 4.2 ? mix(-.3, .25, smoothstep(4.2, 6.5, z)) : z > 2.2 ? mix(0., -.3, smoothstep(2.2, 4.2, z)) : z > .2 ? mix(.2, 0., smoothstep(.2, 2.2, z)) : mix(-.1, .2, smoothstep(-2.2, .2, z)); return min(.68 - abs(c.x - f), z + 2.15);
 #else
  return .74 - abs(c.x);
 #endif
}
#endif
out vec4 outC;
mat3 frame(vec3 N, vec3 p, vec2 uv){ vec3 a = dFdx(p), b = dFdy(p); vec2 c = dFdx(uv), d = dFdy(uv); vec3 b2 = cross(b, N), a2 = cross(N, a); vec3 T = b2 * c.x + a2 * d.x, B = b2 * c.y + a2 * d.y; float m = 1. / sqrt(max(max(dot(T, T), dot(B, B)), 1e-12)); return mat3(T * m, B * m, N); }
void main(){
  vec3 N = normalize(vN);
#ifdef TWO
  if (!gl_FrontFacing) N = -N;
#endif
  vec2 uv = vec2(vUv.x, 1. - vUv.y); vec3 alb = texture(uMap, uv).rgb * vC * uTintC; Surf s; s.ng = N; s.metal = 0.; float ro = .75;
#ifdef NMAP
  vec3 t = texture(uNrm, uv).rgb;
 #ifdef METALPACK
  s.metal = smoothstep(.49, .515, t.b); ro = t.b > .5 ? (t.b - .5) * 2. : t.b * 2.;
  #ifdef METALK
  s.metal = METALK;
  #endif
 #else
  ro = t.b;
 #endif
  vec2 xy = (t.rg * 2. - 1.) * uK.y;
#ifdef STONES
  { vec2 w = vP.xz - uPath.zw, L = vec2(w.x * uPath.x + w.y * uPath.y, w.y * uPath.x - w.x * uPath.y), q = fract(uv) * 256.; ivec2 T = ivec2(q); vec2 o = floor(texelFetch(uStone, T, 0).rg * 255. + .5) - 128., e = (vec2(T) + o + .5 - q) * (2.4 / 256.); if (inPath(L + vec2(e.x, -e.y)) < 0.) { alb = texture(uMoss, vec2(L.x, -L.y) * .5).rgb * vC * uMossT; xy *= .35; ro = .85; } }
#endif
  N = normalize(frame(N, vP, vUv) * vec3(xy, 1.));
#endif
#ifdef WAKE
  float lu = dot(alb, vec3(.3, .55, .15)); alb = mix(vec3(lu) * vec3(1.35, 1.30, 1.22) + .05, alb, uWake);
#endif
  s.alb = alb; s.n = N; s.rough = clamp(ro * uK.x, .05, 1.); s.trans = uK.w; s.sheen = uK.z; s.specK = 1.;
#ifdef LM
  vec3 q = texture(uLight, vLuv).rgb; s.l3 = q * q * ${LSCALE};
#else
  s.l3 = vL3;
#endif
  { vec3 f = vP - uFeet.xyz; float k = exp(-dot(f.xz, f.xz) / (uFeet.w * uFeet.w)) * smoothstep(.35, .0, abs(f.y)) * max(s.ng.y, 0.); s.l3 *= 1. - .72 * k; s.alb *= 1. - .22 * k; }
  outC = fogged(lit(s, vP), vP); }
`;

// 輪郭の画素で補間値が三角形の外へはみ出すと、黒や白の点になる（MSAA）。はみ出さない位置で補間する
const cen = (s, d) => s.replace(new RegExp(`(flat )?\\b${d} (vec[234]|float) (?=v[A-Z])`, 'g'), (m, f) => f ? m : 'centroid ' + m);
export function program(vert, frag, { defines = {}, uniforms = {}, probe = false, light = true, ...rest } = {}) {
  const m = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, defines,
    vertexShader: COMMON + (probe ? PROBE_VERT : '') + cen(vert, 'out'), fragmentShader: COMMON + (light ? LIGHT_FRAG : '') + cen(frag, 'in'),
    uniforms: { ...U, ...uniforms }, ...rest,
  });
  return m;
}

export function stdMaterial(o) {
  const d = {}; if (o.lm) d.LM = 1; if (o.nrm) d.NMAP = 1; if (o.metal) d.METALPACK = 1; if (o.metalK) d.METALK = o.metalK.toFixed(2); if (o.two) d.TWO = 1; if (o.grow) d.GROW = 1; if (o.wake) d.WAKE = 1; if (o.sway) d.SWAY = o.sway; if (o.stones) d.STONES = o.stones.k;
  return program(VERT_STATIC, FRAG_STD, { defines: d, side: o.two ? THREE.DoubleSide : THREE.FrontSide, uniforms: { uMap: { value: o.map }, uNrm: { value: o.nrm }, uLight: { value: o.lightmap }, uK: { value: new THREE.Vector4(o.rough ?? 1, o.bump ?? 1, o.sheen ?? 0, o.trans ?? 0) }, uTintC: { value: new THREE.Vector3(...(o.tint ?? [1, 1, 1])) }, uGrow: o.growU ?? { value: 1 }, uWake: o.wakeU ?? { value: 1 }, ...(o.stones ? { uStone: { value: o.stones.map }, uMoss: { value: o.stones.moss }, uPath: { value: o.stones.path }, uMossT: { value: o.stones.tint } } : {}) } });
}

// ---- 影 -----------------------------------------------------------------------------------------
export function depthMaterial(vertBody, defines = {}, uniforms = {}, extra = {}) {
  return new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, defines, uniforms: { ...U, ...uniforms }, side: THREE.DoubleSide, colorWrite: false, vertexShader: COMMON + vertBody, fragmentShader: 'precision mediump float; void main(){}', ...extra });
}
export const DEPTH_STATIC = /* glsl */`
in vec3 position; uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
#ifdef GROW
in vec3 anchor; uniform float uGrow;
#endif
void main(){ vec4 w = modelMatrix * vec4(position, 1.);
#ifdef GROW
  float g = clamp(uGrow * 1.6 - .6 * h13(floor(anchor * 3.)), 0., 1.); g = g * g * (3. - 2. * g); w.xyz = mix(anchor, w.xyz, max(g, .0005));
#endif
  gl_Position = projectionMatrix * viewMatrix * w; }
`;

// 灯りの玉・色ガラス
export function lampGlass(level, grow) {
  return program(VERT_STATIC, /* glsl */`
in vec3 vP, vN, vC, vL3; in vec2 vUv; uniform float uOn; out vec4 outC;
void main(){ vec3 N = normalize(vN), V = normalize(uCam - vP); float nv = max(dot(N, V), 0.); vec3 glow = vec3(1., .66, .30) * (1.4 + 4.2 * pow(nv, 1.6)) * uOn; float f = .04 + .96 * pow(1. - nv, 5.);
  vec3 c = glow + vec3(.62, .58, .52) * (vL3.r * uSky + vL3.b * uLamp) * .8 + envAt(vP, reflect(-V, N), .12) * f; outC = fogged(c, vP); }`, { defines: grow ? { GROW: 1 } : {}, uniforms: { uOn: level, uGrow: grow ?? { value: 1 } } });
}
export function windowGlass(map) {
  return program(VERT_STATIC, /* glsl */`
in vec3 vP, vN, vC, vL3; in vec2 vUv; uniform sampler2D uMap; uniform vec3 uSkyLook; out vec4 outC;
void main(){ vec3 N = normalize(vN), V = normalize(uCam - vP); vec3 t = texture(uMap, vec2(vUv.x, 1. - vUv.y)).rgb; float wob = vnoise(vP * 9.) - .5; N = normalize(N + wob * .08); vec3 dir = -V; bool inside = length(uCam.xz) < 9.62;
  vec3 back = inside ? textureLod(uEnvOut, dir, 4.5).rgb * 1.15 * uEnvK.y + uSunCol * .30 * pow(max(dot(dir, uSunDir), 0.), 6.) + uSunCol * .05 * max(dot(normalize(vP.xz), uSunDir.xz), 0.) : (uLamp * .30 + vec3(.02));
  float f = .04 + .96 * pow(1. - abs(dot(N, V)), 5.); vec3 r = envAt(vP + (inside ? vec3(0.) : normalize(vec3(vP.x, 0., vP.z)) * 1.2), reflect(-V, faceforward(N, -V, N)), .06);
  outC = fogged(t * back + r * f, vP); }`, { uniforms: { uMap: { value: map }, uSkyLook: { value: v3(1, 1, 1) } }, side: THREE.DoubleSide });
}
