// 里ぜんぶの材質が共有する光・影・もや・風。材質ごとの差は albedo と法線だけに寄せ、見え方の破綻を防ぐ。
import * as THREE from 'three';

export const MAX_LAMPS = 6, MAX_CAPS = 10;
const v4s = n => Array.from({ length: n }, () => new THREE.Vector4(0, 0, 0, 0));
export const U = {
  uTime: { value: 0 }, uSunDir: { value: new THREE.Vector3(.5, .6, .4) }, uSunCol: { value: new THREE.Vector3(3, 2.8, 2.4) },
  uSkyCol: { value: new THREE.Vector3(.5, .6, .8) }, uGndCol: { value: new THREE.Vector3(.25, .22, .16) },
  uFogCol: { value: new THREE.Vector3(.7, .78, .85) }, uFogSun: { value: new THREE.Vector3(1, .85, .6) }, uFogK: { value: new THREE.Vector4(.006, .02, 8, .0) }, // 距離・低地もや・もやの高さ・林もや
  uShadowMap: { value: null }, uShadowMat: { value: new THREE.Matrix4() }, uShadowOn: { value: 1 }, uShadowSoft: { value: 1.4 / 2048 },
  uShade: { value: null }, uNoise: { value: null }, uWorld: { value: 112 },
  uLampPos: { value: v4s(MAX_LAMPS) }, uLampCol: { value: v4s(MAX_LAMPS) },
  uCapA: { value: v4s(MAX_CAPS) }, uCapB: { value: v4s(MAX_CAPS) },
  uWind: { value: new THREE.Vector4(.8, .35, 1, 0) }, uExposure: { value: 1 }, uGrade: { value: new THREE.Vector4(1.06, 1, 0, 0) },
  uHero: { value: new THREE.Vector3() }, uEye: { value: new THREE.Vector3() }, uCut: { value: 1 }, uGlow: { value: 0 }, uNight: { value: 0 }, uWet: { value: 0 },
};

export const VERT_COMMON = /* glsl */`
uniform float uTime; uniform vec4 uWind; uniform sampler2D uNoise;
vec3 windAt(vec3 wp, float flex, float ph){            // 大きなうねり＋葉先のふるえ
  float g = textureLod(uNoise, wp.xz*.011 - uWind.xy*uTime*.022, 0.).r;
  float a = sin(uTime*1.15 + ph*6.28 + dot(wp.xz,vec2(.13,.09)))*.5 + (g-.42)*2.6;
  float f = sin(uTime*4.3 + ph*21. + wp.y*1.7)*.10;
  return vec3(uWind.x, -.12*abs(a)*flex, uWind.y) * (a+f) * flex * uWind.z;
}`;

export const FRAG_COMMON = /* glsl */`
#define LAMPS ${MAX_LAMPS}
#define CAPS ${MAX_CAPS}
uniform float uTime, uShadowOn, uShadowSoft, uWorld, uExposure, uCut, uNight;
uniform vec3 uSunDir, uSunCol, uSkyCol, uGndCol, uFogCol, uFogSun, uHero, uEye;
uniform vec4 uFogK, uGrade, uWind;
uniform sampler2DShadow uShadowMap; uniform mat4 uShadowMat;
uniform sampler2D uShade, uNoise;
uniform vec4 uLampPos[LAMPS], uLampCol[LAMPS], uCapA[CAPS], uCapB[CAPS];
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float sat(float x){ return clamp(x,0.,1.); }
// 焼き置きの日影（竹・木・家）。木漏れ日は風で少しずらして揺らす
float bakedSun(vec3 wp, vec3 n){
  vec3 p = wp + n*.05; float hi = sat((wp.y-.2)*.25);
  float w = textureLod(uNoise, wp.xz*.021 - uTime*.013, 0.).g-.5; p.xz += w*.34*(1.-hi*.6);
  vec4 c = uShadowMat*vec4(p,1.); vec3 q = c.xyz; 
  vec2 e = abs(q.xy-.5); float edge = max(e.x,e.y); if(edge>.5||q.z>1.) return 1.;
  float a = ign(gl_FragCoord.xy)*6.2832, s=0.; float r = uShadowSoft;
  for(int i=0;i<4;i++){ float t=a+float(i)*2.39996; float k=sqrt((float(i)+.6)/4.); s+=texture(uShadowMap, vec3(q.xy+vec2(cos(t),sin(t))*k*r, q.z-.0006)); }
  return mix(s*.25, 1., smoothstep(.44,.5,edge));
}
// 人や動物の影は形をカプセルで近似して解く。影の焼き直しが要らず、足もとまでやわらかい
float capSun(vec3 wp){
  float v=1.;
  for(int i=0;i<CAPS;i++){ vec4 A=uCapA[i], B=uCapB[i]; if(A.w<=0.) continue;
    vec3 d = A.xyz-wp; if(dot(d,d)>36.) continue;
    vec3 u=uSunDir, w=B.xyz-A.xyz, r=wp-A.xyz; float b=dot(u,w), c=dot(w,w), dd=dot(u,r), e=dot(w,r), D=max(c-b*b,1e-4);
    float t=clamp((e - b*dd)/D,0.,1.); float s=dot(A.xyz+w*t-wp,u); if(s<0.) continue;
    float rr=mix(A.w,B.w,t); float dist=length(wp+u*s-(A.xyz+w*t)); float pen=.05+s*.10;
    v=min(v, smoothstep(rr-pen, rr+pen, dist));
  } return v; }
float capAO(vec3 wp, vec3 n){
  float v=1.; for(int i=0;i<CAPS;i++){ vec4 A=uCapA[i]; if(A.w<=0.) continue; vec3 d=vec3(A.x,A.y+A.w*.5,A.z)-wp; float l2=dot(d,d); if(l2>6.) continue; float r=A.w*1.5; v*=1.-.62*sat(r*r/(l2+r*r*.55))*sat(dot(n,normalize(d))*.6+.5); } return v; }
vec4 shadeAt(vec3 wp){ return texture(uShade, wp.xz/(uWorld*2.)+.5); }
vec3 lampSum(vec3 wp, vec3 n, float tr){
  vec3 s=vec3(0.); for(int i=0;i<LAMPS;i++){ vec4 p=uLampPos[i]; if(p.w<=0.) continue; vec3 d=p.xyz-wp; float l2=dot(d,d); float a=sat(1.-l2/(p.w*p.w)); if(a<=0.) continue; float nl=dot(n,d)*inversesqrt(l2+1e-4); s+=uLampCol[i].rgb*(sat(nl*.8+.2)+tr*sat(-nl))*a*a/(l2*.55+.35); } return s; }
struct Surf{ vec3 alb; vec3 n; float rough; float ao; float trans; float spec; };
vec3 light(Surf s, vec3 wp, vec3 V, bool caps){
  vec4 sh = shadeAt(wp); float under = sat(1.-(wp.y-1.)*.09);          // 竹の頭より下だけ林の暗さを受ける
  float open = mix(1., sh.r, under);
  float cl = smoothstep(.30,.62, textureLod(uNoise, wp.xz*.0042 + uTime*.0016, 0.).b)*.28*(1.-uNight);
  float nl = dot(s.n,uSunDir); float sun = 0.;
  float lit = max(nl,0.) + s.trans*(.42*sat(-nl) + .22);
  if(lit>0.){ sun = uShadowOn>.5 ? bakedSun(wp, s.trans>0.?uSunDir:s.n) : 1.; if(caps) sun*=capSun(wp); sun*=1.-cl; }
  vec3 dif = uSunCol*sun*mix(max(nl,0.), lit, step(.001,s.trans));
  float up = s.n.y*.5+.5;
  vec3 amb = mix(uGndCol, uSkyCol, up*up*(3.-2.*up)*.75+up*.25);
  vec3 grove = vec3(.62,.80,.46)*dot(uSkyCol,vec3(.36));                 // 林の中は葉を通った光で青緑に寄る
  amb = mix(amb*mix(1.,.55,1.-open)+uSunCol*.028*(1.-uNight), grove*(.55+.45*up), (1.-open)*.62);
  
#ifdef NOGAO
  float ao = s.ao;
#else
  float ao = s.ao*mix(1.,sh.b,sat(1.-wp.y*.5));
#endif
  if(caps) ao*=capAO(wp,s.n);
  float wrap = sat(dot(s.n, normalize(vec3(uSunDir.x,.15,uSunDir.z)))*.5+.5); amb += uSunCol*.045*wrap*open; // 日向からの照り返し
  vec3 c = s.alb*(dif + amb*ao + lampSum(wp,s.n,s.trans)*mix(.6,1.,ao));
  if(s.spec>0.){ vec3 H=normalize(uSunDir+V); float a=s.rough*s.rough, a2=a*a, nh=sat(dot(s.n,H)), d=nh*nh*(a2-1.)+1.; float vh=sat(dot(V,H));
    float F=.04+.96*pow(1.-vh,5.); float D=a2/(3.1416*d*d); float nv=abs(dot(s.n,V))+.05; float k=a*.5; float G=.25/((sat(nl)*(1.-k)+k)*(nv*(1.-k)+k));
    c += uSunCol*sun*min(D*F*G,6.)*sat(nl)*s.spec*3.14; float fr=pow(1.-min(abs(dot(s.n,V)),1.),4.); c += uSkyCol*fr*(1.-s.rough)*.55*ao*s.spec*open; }
  return c; }
vec3 fogged(vec3 c, vec3 wp){
  vec3 d=wp-uEye; float L=length(d); vec3 v=d/max(L,.001);
  float hz = exp(-max(min(wp.y,uEye.y+L*.02)-.2,0.)/uFogK.z);
  float f = 1.-exp(-L*uFogK.x - max(L-5.,0.)*uFogK.y*hz);
  float g = pow(sat(dot(v,uSunDir)*.5+.5), 7.); vec3 fc=mix(uFogCol,uFogSun,g*(1.-uNight*.65));
  return mix(c, fc, sat(f)); }
vec3 finish(vec3 c){
  c*=uExposure; c = (c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);           // ACES 近似
  float ge=max(c.g-max(c.r*1.04,c.b*1.3),0.); c+=vec3(-.10,-.30,.22)*ge;                 // 若葉の蛍光っぽさを抑える
  float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,uGrade.x); c = clamp(c,0.,1.);
  c = mix(c*12.92, 1.055*pow(c,vec3(1./2.4))-.055, step(.0031308,c));
  return c + (ign(gl_FragCoord.xy+7.)-.5)/255.; }
// 目と姫のあいだに入った物だけ、網目状に透かす
void cutaway(vec3 wp, float rad){ if(uCut<.5) return; vec3 ab=uHero-uEye, ap=wp-uEye; float t=dot(ap,ab)/dot(ab,ab); if(t<=.02||t>=.93) { if(t<=.02 && dot(ap,ap)<.3) discard; return; } float d=length(ap-ab*t); float k=smoothstep(rad*.45,rad,d); if(k<ign(gl_FragCoord.xy)) discard; }
`;

export function shader(o) {
  const m = new THREE.ShaderMaterial({
    vertexShader: (o.vs.includes('windAt') ? VERT_COMMON : 'uniform float uTime;') + o.vs, fragmentShader: FRAG_COMMON + o.fs, uniforms: { ...U, ...(o.uniforms || {}) },
    defines: o.defines || {}, side: o.side ?? THREE.FrontSide, transparent: !!o.transparent, depthWrite: o.depthWrite ?? true, blending: o.blending ?? THREE.NormalBlending, vertexColors: false,
  });
  m.uniforms = { ...U, ...(o.uniforms || {}) }; // 共有の値は複製せず同じ物を指す
  m.alphaToCoverage = !!o.a2c; m.forceSinglePass = true; if (o.polygonOffset) { m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = o.polygonOffset; }
  return m;
}

export const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function rng(seed) { let s = seed >>> 0 || 1; const f = () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.r = (a, b) => a + (b - a) * f(); f.n = () => (f() + f() + f() - 1.5) * 1.15; f.pick = a => a[Math.floor(f() * a.length)]; return f; }

// 端のつながるノイズ画像（R:大 G:中 B:雲 A:細）
export function noiseTexture(n = 256) {
  const r = rng(99), d = new Uint8Array(n * n * 4);
  const layer = (cells, oct, ch) => { const out = new Float32Array(n * n); let amp = 1, tot = 0;
    for (let o = 0; o < oct; o++) { const c = cells << o, g = Float32Array.from({ length: c * c }, () => r());
      for (let y = 0; y < n; y++) { const v = y / n * c, yi = v | 0; let fy = v - yi; fy = fy * fy * (3 - 2 * fy); const y0 = yi % c * c, y1 = (yi + 1) % c * c;
        for (let x = 0; x < n; x++) { const u = x / n * c, xi = u | 0; let fx = u - xi; fx = fx * fx * (3 - 2 * fx); const x0 = xi % c, x1 = (xi + 1) % c;
          out[y * n + x] += amp * ((g[y0 + x0] * (1 - fx) + g[y0 + x1] * fx) * (1 - fy) + (g[y1 + x0] * (1 - fx) + g[y1 + x1] * fx) * fy); } }
      tot += amp; amp *= .5; }
    let lo = 9, hi = -9; for (const v of out) { lo = Math.min(lo, v); hi = Math.max(hi, v); } for (let i = 0; i < n * n; i++) d[i * 4 + ch] = (out[i] - lo) / (hi - lo) * 255; };
  layer(4, 5, 0); layer(6, 4, 1); layer(3, 6, 2); layer(32, 3, 3);
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
