// 光と水の見え方：色は全て B2 の光輸送器で焼いた値（頂点色・面の絵）。ここでは「揺らぐ光・水の深さ・集めた真珠ぶんの明るさ」だけを足す。
import * as THREE from 'three';
export const U = {                                   // 全物質で共有する値
  uT: { value: 0 }, uCaus: { value: null }, uSun: { value: new THREE.Vector3(-.45, .80, .40).normalize() }, uCam: { value: new THREE.Vector3() },
  uG0: { value: 0 }, uG1: { value: 0 }, uWave: { value: new THREE.Vector4(0, 0, 0, 1e5) },        // 明るさ：前の段・今の段、広がる輪（中心と半径）
  uDeep: { value: new THREE.Color(.012, .062, .145) }, uShallow: { value: new THREE.Color(.055, .30, .47) }, uFest: { value: 0 }, uPr: { value: new THREE.Vector3(0, 0, 0) },
  uK1: { value: new THREE.Vector4(0, 0, 0, 0) }, uK2: { value: new THREE.Vector4(0, 0, 0, 0) }, uKC: { value: new THREE.Color(1, .82, .62) },   // 真珠の灯り（位置と強さ）2つまで
};
export const COMMON = /* glsl */`
uniform float uT; uniform sampler2D uCaus; uniform vec3 uSun; uniform vec3 uCam; uniform float uG0; uniform float uG1; uniform vec4 uWave; uniform vec3 uDeep; uniform vec3 uShallow; uniform float uFest; uniform vec3 uPr; uniform vec4 uK1; uniform vec4 uK2; uniform vec3 uKC;
float caus(vec3 p){ vec2 q = p.xz - uSun.xz*(p.y/uSun.y); float a = texture2D(uCaus, q*.111 + vec2(uT*.011, uT*.007)).r; float b = texture2D(uCaus, mat2(.819,-.574,.574,.819)*q*.097 - vec2(uT*.009, -uT*.0125)).r; float c = min(a,b); return c*c*7.2 + .30; }
float glowAt(vec3 p){ float r = distance(p, uWave.xyz); float k = 1. - smoothstep(uWave.w-9., uWave.w, r); return mix(uG0, uG1, k); }
float ringAt(vec3 p){ float r = distance(p, uWave.xyz); return smoothstep(uWave.w-9., uWave.w-1.5, r)*(1.-smoothstep(uWave.w-1.5, uWave.w, r)); }
vec3 waterCol(vec3 d, float g){ float h = clamp(d.y*.5+.5, 0., 1.); vec3 c = mix(uDeep, uShallow, smoothstep(.38, .80, h)); float s = max(dot(d, uSun), 0.); c += vec3(.20,.42,.46)*pow(s, 7.)*.55; return c*mix(.36, 1., g); }
vec3 grade(vec3 c, float lit, vec3 p, float g, float cAmt, float d){ float near = 1. - smoothstep(26., 120., d); float ca = mix(1., caus(p), cAmt*near); vec3 sun = c*lit, amb = c*(1.-lit); vec3 dim = amb*vec3(.46,.62,.92) + sun*vec3(.20,.31,.52); vec3 full = amb + sun*ca; vec3 o = mix(dim, full, g);
  vec3 e1 = uK1.xyz - p, e2 = uK2.xyz - p; float k = uK1.w/(1.+dot(e1,e1)*1.1) + uK2.w/(1.+dot(e2,e2)*1.1); o += c*uKC*k; o += c*vec3(.55,.75,.9)*ringAt(p)*.55*step(uWave.w, 9e4); return o; }
vec3 fogit(vec3 c, vec3 v, float d, float g){ float f = 1. - exp(-max(d-16., 0.)*.00205); return mix(c, waterCol(v, g), min(f, .74)); }
vec4 outc(vec3 c){ c = max(c, vec3(0.)); vec3 k = c/(1.+max(c-.72, vec3(0.))*.9); c = mix(c, k, step(.72, c)); c = clamp(c, vec3(.0016,.0018,.0024), vec3(.985,.978,.968)); return vec4(sqrt(c), 1.); }
vec3 irid(float t){ return .5 + .5*cos(6.2832*(t + vec3(.0,.33,.67))); }
`;
const WV = /* glsl */`
attribute vec4 color; attribute vec4 _param; varying vec4 vC; varying vec3 vW; varying vec3 vN; varying vec4 vP; uniform float uT;
#ifdef TEX
varying vec2 vUv;
#endif
void main(){ vec4 w = modelMatrix*vec4(position,1.); float sw = _param.z; if(sw > 0.){ float ph = w.x*.31+w.z*.27; float a = sin(uT*.85+ph)+.45*sin(uT*1.6+ph*2.3+w.y*.7); w.x += a*sw*sw*.42; w.z += .6*a*sw*sw*.42*cos(ph*3.); }
#ifdef TEX
 vUv = uv; vC = vec4(1.);
#else
 vC = vec4(color.rgb*color.rgb, color.a);
#endif
 vP = _param; vW = w.xyz; vN = mat3(modelMatrix)*normal; gl_Position = projectionMatrix*viewMatrix*w; }`;
const WF = /* glsl */`
precision highp float; varying vec4 vC; varying vec3 vW; varying vec3 vN; varying vec4 vP;
#ifdef TEX
varying vec2 vUv; uniform sampler2D map;
#endif
${COMMON}
void main(){ vec3 v = vW - uCam; float d = length(v); v /= d;
#ifdef TEX
 vec4 t = texture2D(map, vUv); vec3 c = t.rgb*t.rgb; float lit = clamp((t.a-.3)/.7, 0., 1.);
#else
 vec3 c = vC.rgb; float lit = vC.a;
#endif
 float g = glowAt(vW); vec3 o = grade(c, lit, vW, g, .85, d); float em = vP.w; if(em > .004){ float fl = .93+.07*sin(uT*2.1+vW.x*3.1+vW.z*2.3); o = mix(o, c*mix(1.55, 1.18, g)*fl, em); }
 if(vP.x + vP.y > .01){ vec3 n = normalize(vN); if(dot(n, v) > 0.) n = -n; float nv = max(-dot(n, v), 0.); vec3 r = reflect(v, n); float fr = .04 + .96*pow(1.-nv, 5.); float s = max(dot(r, uSun), 0.); float sp = (pow(s, 90.)*1.6 + pow(s, 14.)*.16)*lit; vec3 env = mix(vec3(.10,.20,.30), vec3(.42,.70,.86), smoothstep(-.3, .9, r.y))*mix(.35, 1., g);
  o += vP.x*(env*fr*.75 + vec3(1.,.93,.82)*sp*mix(.3, 1., g)); vec3 ir = irid(nv*1.35 + vW.y*.22 + dot(n, vec3(.3,.1,.2))); o = mix(o, o*(.62 + .80*ir) + ir*.035*g, vP.y*.42*(1.-.45*nv)); }
 gl_FragColor = outc(fogit(o, v, d, g)); }`;
export function baked(map) { const m = new THREE.ShaderMaterial({ uniforms: { ...U, ...(map ? { map: { value: map } } : {}) }, vertexShader: WV, fragmentShader: WF, defines: map ? { TEX: 1 } : {} }); m.name = map ? 'baked-tex' : 'baked'; return m; }
// 姫：焼いた絵＋布と髪のゆれ＋世界の明るさ。陽の向きに合わせた弱い明暗だけ動的に足す
export function skinned(map, o = {}) { return new THREE.ShaderMaterial({ transparent: !!o.blend, depthWrite: !o.blend || !!o.depth, side: o.two ? THREE.DoubleSide : THREE.FrontSide, uniforms: { ...U, map: { value: map }, uSway: { value: 1 }, uSpin: { value: 0 } }, defines: { ...(map ? { TEX: 1 } : {}), ...(o.blend ? { BLEND: 1 } : {}), ...(o.eye ? { EYE: 1 } : {}) },
  vertexShader: /* glsl */`attribute vec4 color; attribute vec4 _param; varying vec4 vC; varying vec3 vW; varying vec3 vN; varying vec4 vP; varying vec2 vUv; uniform float uT; uniform float uSway; uniform float uSpin;
  void main(){ vec3 p = position; float sw = _param.z; if(sw > 0.){ float ph = position.y*5.5 + position.x*2.1; float a = sin(uT*1.35 - ph) + .4*sin(uT*2.7 - ph*1.9 + 1.); float q = sw*sw; p.x += a*q*.035*uSway; p.z += (sin(uT*1.1 - ph*.8)*.030*uSway - uSway*.020 + .02)*q; float tw = -uSpin*q*.55; float c = cos(tw), s = sin(tw); p.xz = mat2(c,-s,s,c)*p.xz; p.xz *= 1. + abs(uSpin)*q*.10; }
  #ifdef TEX
   vUv = uv; vC = vec4(1.);
  #else
   vUv = vec2(0.); vC = vec4(color.rgb*color.rgb, color.a);
  #endif
   vP = _param; vec4 w = modelMatrix*vec4(p,1.); vW = w.xyz; vN = mat3(modelMatrix)*normal; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: /* glsl */`precision highp float; varying vec4 vC; varying vec3 vW; varying vec3 vN; varying vec4 vP; varying vec2 vUv; uniform sampler2D map; ${COMMON}
  void main(){ vec3 v = vW - uCam; float d = length(v); v /= d;
  #ifdef TEX
   vec4 t = texture2D(map, vUv); vec3 c = t.rgb*t.rgb;
  #else
   vec4 t = vC; vec3 c = vC.rgb;
  #endif
   vec3 n = normalize(vN); if(dot(n, v) > 0.) n = -n; float g = glowAt(vW); float nl = dot(n, uSun); float key = .90 + .16*smoothstep(-.4, .8, nl); float ca = mix(1., caus(vW), .20*smoothstep(-.1, .7, nl)*g); vec3 o = c*key*ca*mix(vec3(.60,.69,.86), vec3(1.), g);
   vec3 e1 = uK1.xyz - vW, e2 = uK2.xyz - vW; o += c*uKC*(uK1.w/(1.+dot(e1,e1)*1.4) + uK2.w/(1.+dot(e2,e2)*1.4))*.7; float nv = max(-dot(n, v), 0.); o += vec3(.25,.55,.70)*pow(1.-nv, 3.)*.13*g*smoothstep(-.2, .6, n.y);
   if(vP.x + vP.y > .01){ vec3 r = reflect(v, n); float s = max(dot(r, uSun), 0.); vec3 env = mix(vec3(.12,.20,.28), vec3(.55,.78,.9), smoothstep(-.3, .9, r.y)); o += vP.x*(env*(.05+.5*pow(1.-nv,4.)) + vec3(1.,.95,.86)*(pow(s, 120.)*1.8 + pow(s, 12.)*.10)); vec3 ir = irid(nv*1.4 + vW.y*2.); o = mix(o, o*(.65+.75*ir), vP.y*.35); }
  #ifdef EYE
   vec3 r = reflect(v, n); float s = max(dot(r, normalize(vec3(uSun.x, .55, uSun.z) - v*.8)), 0.); o += vec3(1.,.97,.92)*smoothstep(.972, .992, s)*.85;
  #endif
   vec4 q = outc(fogit(o, v, d, g));
  #ifdef BLEND
   q.a = t.a;
  #endif
   gl_FragColor = q; }` }); }
// 真珠：虹色の縁と芯の明かり
export function pearlMat(o = {}) { return new THREE.ShaderMaterial({ uniforms: { ...U, uCol: { value: new THREE.Color(...(o.col || [.86, .74, .72])) }, uLit: { value: o.lit ?? 0 } }, vertexShader: /* glsl */`varying vec3 vW; varying vec3 vN; varying vec3 vL; varying float vI;
 #ifdef USE_INSTANCING
  attribute float aLit;
 #endif
 void main(){ vec4 p = vec4(position,1.); vec3 n = normal; vI = 0.;
 #ifdef USE_INSTANCING
  p = instanceMatrix*p; n = mat3(instanceMatrix)*n; vI = aLit;
 #endif
 vL = normalize(position); vec4 w = modelMatrix*p; vW = w.xyz; vN = normalize(mat3(modelMatrix)*n); gl_Position = projectionMatrix*viewMatrix*w; }`,
 fragmentShader: /* glsl */`precision highp float; varying vec3 vW; varying vec3 vN; varying vec3 vL; varying float vI; uniform vec3 uCol; uniform float uLit; ${COMMON}
 void main(){ vec3 v = vW - uCam; float d = length(v); v /= d; vec3 n = normalize(vN); float nv = max(-dot(n,v),0.); float g = glowAt(vW); float L = uLit + vI; vec3 r = reflect(v,n); float s = max(dot(r,uSun),0.); vec3 ir = irid(nv*1.15 + .16*sin(vL.y*5.+vL.x*3.)); vec3 up = mix(vec3(.34,.36,.55), vec3(.95,.92,.88), smoothstep(-.7,.8,n.y)); vec3 c = uCol*up*(.72+.42*ir)*mix(.42,1.02,g); c += vec3(1.,.95,.88)*(pow(s,60.)*.9+pow(s,8.)*.12)*mix(.45,1.,g); c += mix(vec3(.4,.55,.8), ir, .5)*pow(1.-nv,2.6)*.34*mix(.5,1.,g); c += vec3(1.,.86,.68)*L*(.38+.62*nv*nv); gl_FragColor = outc(fogit(c, v, d, g)); }` }); }
// 光の珠：板ではなく、中心ほど明るく見える球の殻
export function haloMat(o = {}) { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide, uniforms: { ...U, uCol: { value: new THREE.Color(...(o.col || [1, .82, .58])) }, uA: { value: o.a ?? 1 } }, vertexShader: /* glsl */`varying vec3 vW; varying vec3 vN; varying float vA;
 #ifdef USE_INSTANCING
  attribute float aLit;
 #endif
 void main(){ vec4 p = vec4(position,1.); vec3 n = normal; vA = 1.;
 #ifdef USE_INSTANCING
  p = instanceMatrix*p; n = mat3(instanceMatrix)*n; vA = aLit;
 #endif
 vec4 w = modelMatrix*p; vW = w.xyz; vN = normalize(mat3(modelMatrix)*n); gl_Position = projectionMatrix*viewMatrix*w; }`, fragmentShader: /* glsl */`precision highp float; varying vec3 vW; varying vec3 vN; varying float vA; uniform vec3 uCol; uniform float uA; uniform vec3 uCam; void main(){ vec3 v = normalize(vW-uCam); float nv = max(-dot(normalize(vN), v),0.); float a = pow(nv, 3.2)*uA*vA; gl_FragColor = vec4(uCol*a, a); }` }); }
