// 光と水の見え方：色は全て B2 の光輸送器で焼いた値（頂点色・面の絵）。ここでは「揺らぐ光・水の深さ・集めた真珠ぶんの明るさ」だけを足す。
import * as THREE from 'three';
export const ECO = { k: 0 };      // 0＝いつもの細かさ、1＝いちばん軽く（実機が重い時だけ上がる：玉飾りの丸さと、髪の毛束の本数を減らす）
export const U = { uGate: { value: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] },                                   // 全物質で共有する値
  uT: { value: 0 }, uCaus: { value: null }, uSun: { value: new THREE.Vector3(-.45, .80, .40).normalize() }, uCam: { value: new THREE.Vector3() }, uFace: { value: new THREE.Vector3(0, 1.4, 0) },
  uG0: { value: 0 }, uG1: { value: 0 }, uWave: { value: new THREE.Vector4(0, 0, 0, 1e5) },        // 明るさ：前の段・今の段、広がる輪（中心と半径）
  uDeep: { value: new THREE.Color(.012, .090, .222) }, uShallow: { value: new THREE.Color(.058, .392, .612) }, uFest: { value: 0 }, uPr: { value: new THREE.Vector3(0, 0, 0) },
  uK1: { value: new THREE.Vector4(0, 0, 0, 0) }, uK2: { value: new THREE.Vector4(0, 0, 0, 0) }, uKC: { value: new THREE.Color(1, .82, .62) }, uSh: { value: null }, uShM: { value: new THREE.Matrix4() }, uShK: { value: 0 },   // 真珠の灯り（位置と強さ）2つまで
};
export const COMMON = /* glsl */`
uniform float uT; uniform sampler2D uCaus; uniform vec3 uSun; uniform vec3 uCam; uniform float uG0; uniform float uG1; uniform vec4 uWave; uniform vec3 uDeep; uniform vec3 uShallow; uniform float uFest; uniform vec3 uPr; uniform vec4 uK1; uniform vec4 uK2; uniform vec3 uKC; uniform sampler2D uSh; uniform mat4 uShM; uniform float uShK;
float caus(vec3 p){ vec2 q = p.xz - uSun.xz*(p.y/uSun.y); float a = texture2D(uCaus, q*.111 + vec2(uT*.011, uT*.007)).r; float b = texture2D(uCaus, mat2(.819,-.574,.574,.819)*q*.097 - vec2(uT*.009, -uT*.0125)).r; float c = min(a,b); return c*c*7.2 + .30; }
float glowAt(vec3 p){ float r = distance(p, uWave.xyz); float k = 1. - smoothstep(uWave.w-9., uWave.w, r); return mix(uG0, uG1, k); }
float ringAt(vec3 p){ float r = distance(p, uWave.xyz); return smoothstep(uWave.w-9., uWave.w-1.5, r)*(1.-smoothstep(uWave.w-1.5, uWave.w, r)); }
float unp(vec4 v){ return dot(v, vec4(1., 1./255., 1./65025., 1./16581375.)); }
float shadowAt(vec3 p){ if(uShK < .5) return 1.; vec4 q = uShM*vec4(p, 1.); vec3 s = q.xyz*.5+.5; if(s.x < .01 || s.y < .01 || s.x > .99 || s.y > .99) return 1.; float a = 0.; const float e = 1.6/512.; for(int i = 0; i < 4; i++){ vec2 o = vec2(i == 0 || i == 3 ? -.5 : .5, i < 2 ? -.5 : .5)*e*2.; a += step(s.z - .006, unp(texture2D(uSh, s.xy + o))); } a += step(s.z - .006, unp(texture2D(uSh, s.xy))); return a*.2; }
float contactAt(vec3 p){ vec3 q = p - uPr; float r = length(q.xz), h = abs(q.y - .02); return 1. - (.30*exp(-r*r*3.4) + .30*(1. - smoothstep(.42, 1.22, r)))*exp(-h*h*9.); }
vec3 waterCol(vec3 d, float g){ float h = clamp(d.y*.5+.5, 0., 1.); vec3 c = mix(uDeep, uShallow, smoothstep(.38, .80, h)); float s = max(dot(d, uSun), 0.); c += vec3(.20,.42,.46)*pow(s, 7.)*.55; return c*mix(vec3(.30,.26,.36), vec3(1.), g); }
vec3 grade(vec3 c, float lit, vec3 p, float g, float cAmt, float d){
#ifdef PSH
 lit = clamp(lit, 0., 1.); float sh_ = shadowAt(p); c *= mix(1., mix(.30, 1., sh_), lit)*contactAt(p); lit *= mix(.45, 1., sh_);
#endif
 float near = 1. - smoothstep(26., 120., d); float ca = mix(1., caus(p), cAmt*near); vec3 sun = c*lit, amb = c*(1.-lit); vec3 dim = amb*vec3(.46,.62,.92) + sun*vec3(.20,.31,.52); vec3 full = amb + sun*ca; vec3 o = mix(dim, full, g);
  vec3 e1 = uK1.xyz - p, e2 = uK2.xyz - p; float k = uK1.w/(1.+dot(e1,e1)*1.1) + uK2.w/(1.+dot(e2,e2)*1.1); o += c*uKC*k; o += c*vec3(.55,.75,.9)*ringAt(p)*.55*step(uWave.w, 9e4); return o; }
vec3 fogit(vec3 c, vec3 v, float d, float g){ vec3 k = mix(vec3(.0052,.0044,.0038), vec3(.00066,.00040,.00034), sqrt(g)); vec3 f = 1. - exp(-max(d-14., 0.)*k); return mix(c, waterCol(v, g), min(f, vec3(.86))); }
vec4 outc(vec3 c){ c = max(c, vec3(0.)); float l_ = dot(c, vec3(.3,.55,.15)); c = max(mix(vec3(l_), c, 1.13), vec3(0.))*mix(.84, 1.03, smoothstep(0., .55, l_)); vec3 k = c/(1.+max(c-.72, vec3(0.))*.9); c = mix(c, k, step(.72, c)); c = clamp(c, vec3(.0016,.0018,.0024), vec3(.985,.978,.968)); return vec4(sqrt(c), 1.); }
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
// 遠景：遊び場の真ん中から焼いた「見わたしの絵」を、同じ点から立体へ投影する。絵の中の距離と立体の距離が合わない所（陰に隠れていた面）は頂点の色のまま
const PANO = /* glsl */`
#ifdef PANO
uniform sampler2D pN; uniform sampler2D pS; uniform sampler2D pM; uniform vec3 cN; uniform vec3 cM; uniform vec4 aN; uniform vec4 aS; uniform vec4 aM;
vec4 pan(sampler2D t, vec3 C, vec4 a, float s){ vec3 q = vW - C; float r = length(q); float az = s > 0. ? atan(q.x, -q.z) : atan(-q.x, q.z) + 3.14159265; vec2 u = vec2((az - a.x)/(a.y - a.x), (a.w - asin(clamp(q.y/r, -1., 1.)))/(a.w - a.z)); vec2 gx = dFdx(u)*.8, gy = dFdy(u)*.8; vec4 c = textureGrad(t, u, gx, gy); float z = 15.*exp((c.a - .3)/.7*4.60517); vec2 e = smoothstep(vec2(0.), vec2(.006), min(u, 1. - u)); float rl = abs(z/r - 1.), of = abs(z - r)*abs(dot(normalize(vN), q/r))/(.28 + .008*r)*.07; return vec4(c.rgb*c.rgb, (1. - smoothstep(.07, .16, min(rl, rl < .7 ? of : 1.)))*e.x*e.y); }      // of＝面に垂直なずれ：浅い角度で見る遠くの砂は、少しの高さの差で距離が大きくずれるため
vec3 farCol(vec3 c){ vec4 m = pan(pM, cM, aM, 1.), n = pan(pN, cN, aN, 1.), s = pan(pS, cN, aS, -1.); vec4 q = n.a > s.a ? n : s; float k = step(distance(vW, cM)*1.3, distance(vW, cN)); vec4 a = mix(q, m, k), b = mix(m, q, k); return mix(mix(c, b.rgb, b.a), a.rgb, a.a); }
#endif
`;
const WF = /* glsl */`
precision highp float; varying vec4 vC; varying vec3 vW; varying vec3 vN; varying vec4 vP;
#ifdef TEX
varying vec2 vUv; uniform sampler2D map;
#endif
#ifdef SAND
uniform sampler2D tSd; uniform vec4 uSd;
#endif
${COMMON}
${PANO}
void main(){ vec3 v = vW - uCam; float d = length(v); v /= d;
#ifdef TEX
 vec4 t = texture2D(map, vUv); vec3 c = t.rgb*t.rgb; float lit = clamp((t.a-.3)/.7, 0., 1.);
#else
 vec3 c = vC.rgb; float lit = vC.a;
#endif
#ifdef PANO
 c = farCol(c);
#endif
#ifdef SAND
 vec2 su = (vW.xz - uSd.xy)/(uSd.zw - uSd.xy); vec4 sc = texture2D(tSd, su); c = sc.rgb*sc.rgb; lit = clamp((sc.a - .3)/.7, 0., 1.);
#endif
 float g = glowAt(vW); vec3 o = grade(c, lit, vW, g, .85, d); float em = vP.w; if(em > .004){ float fl = .93+.07*sin(uT*2.1+vW.x*3.1+vW.z*2.3); o = mix(o, c*mix(1.55, 1.18, g)*fl, em); }
 if(vP.x + vP.y > .01){ vec3 n = normalize(vN); if(dot(n, v) > 0.) n = -n; float nv = max(-dot(n, v), 0.); vec3 r = reflect(v, n); float fr = .04 + .96*pow(1.-nv, 5.); float s = max(dot(r, uSun), 0.); float sp = (pow(s, 90.)*1.6 + pow(s, 14.)*.16)*lit; vec3 env = mix(vec3(.10,.20,.30), vec3(.42,.70,.86), smoothstep(-.3, .9, r.y))*mix(.35, 1., g);
  o += vP.x*(env*fr*.75 + vec3(1.,.93,.82)*sp*mix(.3, 1., g)); vec3 ir = irid(nv*1.35 + vW.y*.22 + dot(n, vec3(.3,.1,.2))); o = mix(o, o*(.62 + .80*ir) + ir*.035*g, vP.y*.42*(1.-.45*nv)); }
 gl_FragColor = outc(fogit(o, v, d, g)); }`;
export function farMat(T) { const m = baked(null), A = T.map(t => t && new THREE.Vector4(...t.ang)), C = T.map(t => t && new THREE.Vector3(...t.C)); Object.assign(m.uniforms, { pN: { value: T[0].map }, pS: { value: T[1].map }, pM: { value: T[2].map }, cN: { value: C[0] }, cM: { value: C[2] }, aN: { value: A[0] }, aS: { value: A[1] }, aM: { value: A[2] } }); m.defines = { ...m.defines, PANO: 1 }; m.name = 'baked-far'; return m; }
export function sandMat(map, e) { const m = baked(null); m.uniforms.tSd = { value: map }; m.uniforms.uSd = { value: new THREE.Vector4(...e.lo, ...e.hi) }; m.defines = { ...m.defines, SAND: 1 }; m.name = 'baked-sand'; return m; }
export function baked(map) { const m = new THREE.ShaderMaterial({ uniforms: { ...U, ...(map ? { map: { value: map } } : {}) }, vertexShader: WV, fragmentShader: WF, side: THREE.DoubleSide, defines: { PSH: 1, ...(map ? { TEX: 1 } : {}) } }); m.name = map ? 'baked-tex' : 'baked'; return m; }
// 玉飾りの球：中心・半径・色は個体ごと。焼いた色へ、陽の向きの丸みだけを足す
export function bead(tQ, tC, tM) { const m = new THREE.ShaderMaterial({ uniforms: { ...U, tQ: { value: tQ }, tC: { value: tC }, tM: { value: tM } }, vertexShader: /* glsl */`attribute float aI; uniform highp sampler2D tQ; uniform sampler2D tC; uniform sampler2D tM; varying vec4 vC; varying vec3 vW; varying vec3 vN; varying vec4 vP; uniform vec3 uSun; uniform vec4 uGate[2];
void main(){ int i = int(aI + .5); ivec2 u = ivec2(i & 255, i >> 8); vec4 aQ = texelFetch(tQ, u, 0), aC = texelFetch(tC, u, 0), aM = texelFetch(tM, u, 0); vN = position; if(aQ.w < 0.){ aQ.w = -aQ.w; for(int e = 0; e < 2; e++){ float q = uGate[e].w*(1. - smoothstep(.50, 1.30, distance(aQ.xz, uGate[e].xz))); aQ.y = mix(aQ.y, min(aQ.y, uGate[e].y + aQ.w), q); } }      // 真珠の鎖：姫が越えるあいだ、縁石まで下りて道をあける
  vec4 w = vec4(aQ.xyz + position*aQ.w, 1.); vec3 cap = vec3(1.); if(aM.z > 0.){ vec2 o = (vec2(aM.z, aM.w)*255. - 1.)/127. - 1.; vec3 ax = vec3(o.x, 1. - abs(o.x) - abs(o.y), o.y); if(ax.y < 0.) ax.xz = (1. - abs(ax.zx))*vec2(ax.x >= 0. ? 1. : -1., ax.z >= 0. ? 1. : -1.); ax = normalize(ax); float t = step(dot(position, ax), -.05); w.xyz -= ax*aQ.w*3.4*t; cap = mix(vec3(1.), vec3(.66,.36,.38), t); }      // 先の丸い細長い粒（珊瑚）：球を軸の方へ伸ばす
  float h = smoothstep(-1., 1., dot(position, normalize(uSun + vec3(0.,.35,0.)))); vC = vec4(aC.rgb*aC.rgb*cap*mix(vec3(.50,.50,.60), vec3(1.30,1.26,1.18), h), aC.a*smoothstep(-.15, .35, dot(position, uSun))); vP = vec4(aM.xy, 0., aM.z > 0. ? 0. : aM.w); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`, fragmentShader: WF, defines: { PSH: 1 } }); m.name = 'bead'; return m; }
// 姫：焼いた絵＋布と髪のゆれ＋世界の明るさ。陽の向きに合わせた弱い明暗だけ動的に足す
export function skinned(map, o = {}) { return new THREE.ShaderMaterial({ transparent: !!o.blend, depthWrite: !o.blend || !!o.depth, side: o.two ? THREE.DoubleSide : THREE.FrontSide, uniforms: { ...U, map: { value: map }, uSway: { value: 1 }, uSpin: { value: 0 }, uVel: { value: new THREE.Vector3() }, uYaw: { value: -36 * Math.PI / 180 }, uHw: { value: .0007 }, uJ: { value: new THREE.Vector3() }, uKnee: { value: new THREE.Vector2() } }, defines: { ...(map ? { TEX: 1 } : {}), ...(o.blend ? { BLEND: 1 } : {}), ...(o.eye ? { EYE: 1 } : {}), ...(o.hair ? { HAIR: 1 } : {}), ...(o.rib ? { RIB: 1 } : {}), ...(o.dyn ? { DYN: 1 } : {}), DYNK: o.dyn ? '1.' : '0.', ...(o.under ? { UNDER: o.under } : {}) },
  vertexShader: /* glsl */`#include <skinning_pars_vertex>
  attribute vec4 color; attribute vec4 _param; uniform vec2 uKnee; varying vec4 vC; varying vec3 vW; varying vec3 vN; varying vec3 vNb; varying vec3 vT; varying vec4 vP; varying vec2 vUv; uniform float uT; uniform float uSway; uniform float uSpin; uniform vec3 uVel; uniform float uYaw;
  #ifdef RIB
  attribute vec4 aS; attribute vec4 aT; uniform float uHw; varying vec3 vS; uniform vec3 uJ;
  #else
  attribute vec3 aNb;
  #endif
  void main(){ vec3 p = position; vec3 n0 = normal; float sw = _param.z; if(sw > 0.){ float ph = position.y*5.5 + position.x*2.1; float a = sin(uT*1.35 - ph) + .4*sin(uT*2.7 - ph*1.9 + 1.); float q = sw*sw; float sp = min(length(uVel.xz), 4.);
  #ifdef HAIR
   p.x += a*q*.030*uSway; p.z += sin(uT*1.1 - ph*.8)*.026*q; p.xz -= uVel.xz*q*.095; p.y += sp*q*.040 - uVel.y*q*.05 + sin(uT*.9 + position.x*6.)*.012*q;
  #endif
  #ifdef HAIR
   float tw = -uSpin*q*.9; float c = cos(tw), s = sin(tw); p.xz = mat2(c,-s,s,c)*p.xz; p.xz *= 1. + min(abs(uSpin), 1.4)*q*.16;
  #endif
   }
   // 骨
  #ifdef RIB
   float hh = smoothstep(1.17, 1.43, position.y), hc = (1. - hh)*smoothstep(.98, 1.16, position.y); mat4 S4 = getBoneMatrix(uJ.x)*hh + getBoneMatrix(uJ.y)*hc + getBoneMatrix(uJ.z)*(1. - hh - hc); vec3 nb0 = normal;
  #else
   mat4 S4 = getBoneMatrix(skinIndex.x)*skinWeight.x + getBoneMatrix(skinIndex.y)*skinWeight.y + getBoneMatrix(skinIndex.z)*skinWeight.z + getBoneMatrix(skinIndex.w)*skinWeight.w; vec3 nb0 = aNb;
  #endif
   p = (S4*vec4(p, 1.)).xyz; mat3 S3 = mat3(S4); n0 = normalize(S3*n0);
  #ifdef RIB
   vec3 as = S3*aS.xyz; p += as*(aS.w*1.33*uHw); vS = mat3(modelMatrix)*as;
  #endif
  #ifdef TEX
   vUv = uv; vC = vec4(1.);
  #else
   vUv = vec2(0.); vC = vec4(color.rgb*color.rgb, color.a);
  #endif
   vP = _param; vT = mat3(modelMatrix)*(S3*(color.rgb*2.-1.));
  #ifdef RIB
   vT = mat3(modelMatrix)*(S3*aT.xyz);
  #endif
   vec4 w = modelMatrix*vec4(p,1.); vW = w.xyz; vN = mat3(modelMatrix)*n0; float c0 = cos(-.6283), s0 = sin(-.6283); vNb = vec3(c0*nb0.x + s0*nb0.z, nb0.y, -s0*nb0.x + c0*nb0.z); gl_Position = projectionMatrix*viewMatrix*w;
  // 服の下の物（ペチコート・ももの上のほう）は、奥ゆきだけ少し遠くに置く：裾を持ち上げて布が折れ重なっても、上のスカートより手前には出ない
  #ifdef UNDER
   float ud = UNDER == 2 ? .30 : .30*max(smoothstep(.62, .74, position.y), (position.x > 0. ? uKnee.x : uKnee.y)*smoothstep(.34, .46, position.y));      // 上げている側の脚は、ひざから上も布の奥へ
   vec4 uq = projectionMatrix*viewMatrix*vec4(w.xyz + normalize(w.xyz - cameraPosition)*ud, 1.); gl_Position.z = uq.z/uq.w*gl_Position.w;
  #endif
  }`,
  fragmentShader: /* glsl */`precision highp float; varying vec4 vC; varying vec3 vW; varying vec3 vN; varying vec3 vNb; varying vec3 vT; varying vec4 vP; varying vec2 vUv; uniform sampler2D map; ${COMMON}
  #ifdef RIB
  varying vec3 vS;
  #endif
  void main(){ vec3 v = vW - uCam; float d = length(v); v /= d;
  #ifdef TEX
   vec4 t = texture2D(map, vUv); vec3 c = t.rgb*t.rgb;
  #else
   vec4 t = vC; vec3 c = vC.rgb;
  #endif
   vec3 n = normalize(vN); vec3 nb = normalize(vNb); float fl = 1.;
  #if !defined(BLEND) && !defined(RIB)
   if(!gl_FrontFacing){ fl = -1.; }
  #endif
   n *= fl; nb *= fl; float g = glowAt(vW); float nl = dot(n, uSun);
  #ifdef BLEND
   float sf = .55;
  #else
   float sf = clamp((t.a - .3)/.7, 0., 1.);
  #endif
   float W0 = .38 + clamp((dot(nb, uSun) + .35)/1.35, 0., 1.), W1 = .38 + clamp((nl + .35)/1.35, 0., 1.); float key = mix(1., clamp(W1/W0, .42, 1.55), sf) * (.96 + .08*smoothstep(-.4, .8, nl));
  #ifdef DYN
   { float w = smoothstep(-.55, .85, nl); c *= mix(mix(vec3(.66,.64,.80), vec3(1.20,1.10,1.02), w), vec3(1.), vP.w); key = mix(1., key, vP.w); }
  #endif
 float ca = mix(1., caus(vW), .20*smoothstep(-.1, .7, nl)*g); vec3 o = c*key*ca*mix(vec3(.60,.69,.86), vec3(1.), g);
   vec3 e1 = uK1.xyz - vW, e2 = uK2.xyz - vW; o += c*uKC*(uK1.w/(1.+dot(e1,e1)*1.4) + uK2.w/(1.+dot(e2,e2)*1.4))*.7; float nv = max(-dot(n, v), 0.); o += vec3(.25,.55,.70)*pow(1.-nv, 3.)*.13*g*smoothstep(-.2, .6, n.y);
  #ifndef HAIR
   if(vP.x + vP.y > .01){ vec3 r = reflect(v, n); float s = max(dot(r, uSun), 0.); vec3 env = mix(vec3(.12,.20,.28), vec3(.55,.78,.9), smoothstep(-.3, .9, r.y)); o += vP.x*(env*(.05+.5*pow(1.-nv,4.)) + vec3(1.,.95,.86)*(pow(s, 120.)*1.8 + pow(s, 12.)*.10)); vec3 ir = irid(nv*1.4 + vW.y*2.); o = mix(o, o*(.65+.75*ir), vP.y*.35); }
  #endif
  #ifdef HAIR
   { float w = smoothstep(-.55, .95, nl); vec3 E = vec3(.56,.57,.64) + vec3(.92,.80,.62)*w;
   #ifdef RIB
    vec3 T = normalize(vT); n = normalize(n + vS*.45); float st_ = (vP.x - .5)*1.5;
   #endif
   #ifdef TEX
    vec3 T = normalize(vT - n*dot(vT, n) + 1e-4); float st_ = (sqrt(dot(c, vec3(.4,.5,.1))) - .60)*1.6;      // 毛の筋は絵に入っている。つやの帯も筋に合わせて乱す
   #endif
    o = c*E*mix(vec3(.56,.66,.86), vec3(1.), g)*mix(1., caus(vW), .22*w*g); o += c*uKC*(uK1.w/(1.+dot(e1,e1)*1.4) + uK2.w/(1.+dot(e2,e2)*1.4))*.8;
   #if defined(TEX) || defined(RIB)
    vec3 H = normalize(uSun - v); float lm = dot(c, vec3(.4,.5,.1)); float a1 = dot(T + n*(.10 + st_*.12), H), a2 = dot(T - n*(.16 + st_*.12), H); float s1 = pow(max(1.-a1*a1, 0.), 70.), s2 = pow(max(1.-a2*a2, 0.), 22.); float st = smoothstep(.06, .42, lm); 
   #ifdef RIB
    o += (vec3(1.,.86,.70)*s1*.07 + c*s2*.34)*st*(.25+.75*w)*mix(.4, 1., g);
   #else
    o += (vec3(1.,.90,.74)*s1*.13 + c*s2*.42)*st*(.25+.75*w)*mix(.4, 1., g);
   #endif
    vec3 H2 = normalize(vec3(0.,1.,0.) - v); float a3 = dot(T, H2); o += c*pow(max(1.-a3*a3, 0.), 18.)*.18*mix(.4, 1., g);
   #endif
   #ifdef RIB
    o += vec3(1.,.80,.60)*c*pow(1.-nv, 2.5)*.14*g; }
   #else
    o += vec3(1.,.84,.62)*c*pow(1.-nv, 2.5)*.40*g; }
   #endif
  #endif
  #ifdef EYE
   vec3 r = reflect(v, n); float s = max(dot(r, normalize(vec3(uSun.x, .55, uSun.z) - v*.8)), 0.); o += vec3(1.,.97,.92)*smoothstep(.972, .992, s)*.85;
  #endif
   
  #ifndef BLEND
   if(fl < 0.) o *= mix(.42, .88, DYNK);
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
 void main(){ vec3 v = vW - uCam; float d = length(v); v /= d; vec3 n = normalize(vN); float nv = max(-dot(n,v),0.); float g = glowAt(vW); float L = uLit + vI; vec3 r = reflect(v,n); float s = max(dot(r,uSun),0.); vec3 ir = irid(nv*1.15 + .16*sin(vL.y*5.+vL.x*3.)); vec3 up = mix(vec3(.34,.36,.55), vec3(.95,.92,.88), smoothstep(-.7,.8,n.y)); vec3 c = uCol*up*(.72+.42*ir)*mix(.42,1.02,g); c += vec3(1.,.95,.88)*(pow(s,60.)*.9+pow(s,8.)*.12)*mix(.45,1.,g); c += mix(vec3(.4,.55,.8), ir, .5)*pow(1.-nv,2.6)*.34*mix(.5,1.,g); c += vec3(1.,.84,.66)*L*(.20+.42*nv*nv); gl_FragColor = outc(fogit(c, v, d, g)); }` }); }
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

// 貝：_param.z は上の殻の重み。uA は開いた姿からの回転（負＝閉じる）
export function lidMat({ ax, pv }) { return new THREE.ShaderMaterial({ uniforms: { ...U, uAx: { value: ax.clone().normalize() }, uPv: { value: pv.clone() }, uA: { value: 0 }, uOp: { value: 1 }, uHas: { value: 0 }, uPc: { value: new THREE.Vector4(0, 0, 0, .1) } }, defines: { PSH: 1 },
  vertexShader: /* glsl */`#include <skinning_pars_vertex>
  attribute vec4 color; attribute vec4 _param; varying vec4 vC; varying vec3 vW; varying vec3 vN; varying vec4 vP; uniform vec3 uAx; uniform vec3 uPv; uniform float uA;
  vec3 rot(vec3 v, float a){ float c = cos(a), s = sin(a); return v*c + cross(uAx, v)*s + uAx*dot(uAx, v)*(1.-c); }
  void main(){ vec4 w = modelMatrix*vec4(position,1.); vec3 n = mat3(modelMatrix)*normal; float a = -uA*_param.z; w.xyz = uPv + rot(w.xyz - uPv, a); n = rot(n, a); vC = vec4(color.rgb*color.rgb, color.a); vP = _param; vW = w.xyz; vN = n; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: /* glsl */`precision highp float; varying vec4 vC; varying vec3 vW; varying vec3 vN; varying vec4 vP; uniform float uOp; uniform float uHas; uniform vec4 uPc; ${COMMON}
  void main(){ vec3 v = vW - uCam; float d = length(v); v /= d; vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; vec3 e = uPc.xyz - vW; float r = length(e); float inn = smoothstep(-.15, .35, dot(n, e/r)); vec3 c = vC.rgb; float lit = vC.a*mix(1., smoothstep(.15, .9, uOp), inn); c *= mix(1., mix(.30, 1., smoothstep(0., .8, uOp)), inn); float g = glowAt(vW); g = max(g, .55*uHas);
   vec3 o = grade(c, lit, vW, g, .7, d); float pl = uHas*inn*(uPc.w*uPc.w*7.)/(r*r + uPc.w*uPc.w*2.); pl = pl/(1.+pl*1.2); o += vC.rgb*vec3(1.,.74,.60)*pl*mix(.9, .42, smoothstep(.05, .16, uPc.w)) + vec3(1.,.72,.46)*pl*.05;
   float nv = max(-dot(n, v), 0.); vec3 rf = reflect(v, n); float s = max(dot(rf, uSun), 0.); vec3 env = mix(vec3(.10,.20,.30), vec3(.42,.70,.86), smoothstep(-.3, .9, rf.y))*mix(.4, 1., g); o += vP.x*(env*(.04+.96*pow(1.-nv,5.))*.8 + vec3(1.,.93,.82)*(pow(s,80.)*1.3+pow(s,12.)*.13)*lit); vec3 ir = irid(nv*1.35 + vW.y*.9 + dot(n, vec3(.3,.1,.2))); o = mix(o, o*(.62+.80*ir) + ir*.04*g, vP.y*mix(.22, .5, inn)*(1.-.45*nv)); gl_FragColor = outc(fogit(o, v, d, g)); }` }); }
