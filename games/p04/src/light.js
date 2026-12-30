// 照明の状態。静物(ライトマップ)も動く物(SHプローブ)も、同じ重みで昼夜と灯籠を混ぜる。
import * as THREE from 'three';
export const PI = Math.PI;
export const L = {
  day: 1, ngt: 0, dusk: 0,               // ライトマップ2枚の重みと、夕焼けの色づけ
  lamp: new Float32Array(8),              // 灯籠8基の明るさ 0..1
};
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const LAMP_COL = v3(1.72, 1.0, 0.42);
// 全材質で共有する uniform
export const G = {
  uTime: { value: 0 },
  uDayTint: { value: v3(1, 1, 1) }, uNgtTint: { value: v3() },
  uSunD: { value: v3() }, uMoonD: { value: v3() }, uSunC: { value: v3() }, uMoonC: { value: v3() },
  uLampA: { value: new THREE.Vector4() }, uLampB: { value: new THREE.Vector4() }, uLampC: { value: LAMP_COL },
  uLampP: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) },
  uOutK: { value: 1 },                    // 部屋の中から見た外の明るさ（目の順応のかわりに、外だけを暗くする）
  uSky: { value: v3(1, 0, 0) },           // 昼・夕・夜の空の重み
  uShM: { value: new THREE.Matrix4() }, uShT: { value: null }, uShS: { value: v3() }, // x=太陽の影の強さ y=月の影
  uOcc: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, -99, 0, 0)) },
  uStarL: { value: new THREE.Vector4(0, -99, 0, 0) },   // 姫が連れている星の、まわりへの小さな灯り
  uEnv: { value: null }, uSkyDay: { value: null }, uSkyDusk: { value: null }, uSkyNgt: { value: null },
  uWind: { value: new THREE.Vector4(1, 0, 0.35, 0) }, uPoke: { value: new THREE.Vector4(0, 0, 0, 0) }, // 風（w=突風） と 触れた花むらの揺れ
  uTD: { value: null }, uTN: { value: null }, uT0: { value: null }, uT1: { value: null }, uT2: { value: null },
};
let sunE, moonE;
export function initLight(h) {
  G.uSunD.value.fromArray(h.sun); G.uMoonD.value.fromArray(h.moon);
  sunE = v3().fromArray(h.sunE).divideScalar(PI); moonE = v3().fromArray(h.moonE).divideScalar(PI);
  h.layout.LAMPS.forEach((p, i) => G.uLampP.value[i].set(p[0], p[1] + 1.39 + (i === 0 || i === 3 ? 0.05 : 0), p[2], [7, 7, 4.6, 7, 4.2, 6, 7, 7][i] / PI));
}
const mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// t: 0=昼 .5=夕 1=夜。間は「昼の光が夕焼け色へ沈み、夜の光が立ち上がる」二枚の加重和
export const INDOOR = 2.6;   // 室内の間接光の持ち上げ（静物・プローブ・映りこみで同じ値）
export function setTimeOfDay(t) {
  const down = ss(0.0, 0.42, t), out = ss(0.34, 0.80, t);
  L.day = 1 - out; L.ngt = ss(0.42, 1.0, t); L.dusk = down * (1 - ss(0.55, 0.95, t));
  const k = (1 - out) * mix(1, 0.62, down);
  G.uDayTint.value.set(k * mix(1, 1.18, down), k * mix(1, 0.76, down), k * mix(1, 0.66, down));
  G.uNgtTint.value.setScalar(L.ngt);
  const s = (1 - out) * mix(1, 0.72, down);
  G.uSunC.value.set(sunE.x * s * mix(1, 1.12, down), sunE.y * s * mix(1, 0.56, down), sunE.z * s * mix(1, 0.24, down));
  G.uMoonC.value.copy(moonE).multiplyScalar(ss(0.62, 1.0, t));
  const d = ss(0.08, 0.40, t) * (1 - ss(0.60, 0.92, t)), n = ss(0.60, 0.92, t);
  G.uSky.value.set(Math.max(0, 1 - d - n), d, n);
}
export function syncLamps() { const a = L.lamp; G.uLampA.value.set(a[0], a[1], a[2], a[3]); G.uLampB.value.set(a[4], a[5], a[6], a[7]); }
export const smooth = ss, lerp = mix;

// ============ 共通GLSL ============
export const COMMON = /* glsl */`
float lsoft(float l){float a=max(l-.4,0.);return min(l,.4)+a/(1.+a*1.7);}  // 灯籠のすぐそばの壁や柱が真っ白に飛ばないよう肩を丸める

precision highp float; precision highp sampler2DArray; precision highp sampler2DShadow;
#define PI 3.14159265
uniform float uTime; uniform vec3 uDayTint,uNgtTint,uSunD,uMoonD,uSunC,uMoonC,uLampC,uSky,uShS; uniform float uOutK; uniform vec4 uLampA,uLampB; uniform vec4 uLampP[8]; uniform vec4 uOcc[6];
uniform mat4 uShM; uniform sampler2DArray uEnv; uniform vec4 uStarL;
vec3 cub(vec3 c){return c*c*c;}
float ss(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
vec3 starLit(vec3 p,vec3 n,float wr){if(uStarL.w<.001)return vec3(0.);vec3 d=uStarL.xyz-p;float q=dot(d,d);if(q>36.)return vec3(0.);return vec3(1.35,.92,.45)*uStarL.w/(q+.5)*max((dot(n,d)/sqrt(q+.001)+wr)/(1.+wr),0.)*ss(36.,9.,q);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
`;
export const SHADOW = /* glsl */`
uniform sampler2DShadow uShT;
float dynShadow(vec3 wp){vec4 s=uShM*vec4(wp,1.);vec3 p=s.xyz*.5+.5;if(p.x<=.01||p.y<=.01||p.x>=.99||p.y>=.99||p.z>=1.)return 1.;p.z-=.0022;vec2 t=vec2(1./768.);float v=0.;
 v+=texture(uShT,p+vec3(-.7,-.35,0.)*vec3(t,0.));v+=texture(uShT,p+vec3(.35,-.7,0.)*vec3(t,0.));v+=texture(uShT,p+vec3(.7,.35,0.)*vec3(t,0.));v+=texture(uShT,p+vec3(-.35,.7,0.)*vec3(t,0.));v*=.25;
 vec2 e=min(p.xy,1.-p.xy);return mix(1.,v,ss(.01,.09,min(e.x,e.y)));}
`;
export const BRDF = /* glsl */`
float ggx(vec3 n,vec3 v,vec3 l,float a,float f0){vec3 h=normalize(v+l);float nh=max(dot(n,h),0.),nl=max(dot(n,l),0.),nv=max(dot(n,v),.02),lh=max(dot(l,h),0.);float a2=a*a;float d=nh*nh*(a2-1.)+1.;float D=a2/(d*d+1e-6);float k=(a+1.)*(a+1.)*.125;float V=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);float F=f0+(1.-f0)*pow(1.-lh,5.);return min(D*V*F*nl,40.);}
vec3 envS(vec3 r,float rough,float zone){vec2 u=vec2(atan(r.x,r.z)/(2.*PI)+.5,.5-asin(clamp(r.y,-1.,1.))/PI);float lod=clamp(rough*6.,0.,5.);
 vec3 d=textureLod(uEnv,vec3(u,zone*3.),lod).rgb*uDayTint,n=textureLod(uEnv,vec3(u,zone*3.+1.),lod).rgb*uNgtTint;float l=textureLod(uEnv,vec3(u,zone*3.+2.),lod).r;
 float w=zone<.5?.125*dot(uLampA+uLampB,vec4(1.)):(zone<1.5?uLampA.z:uLampB.x);return d+n+uLampC*(l*w);}
vec2 envBRDF(float r,float nv){vec4 c0=vec4(-1.,-.0275,-.572,.022),c1=vec4(1.,.0425,1.04,-.04);vec4 q=r*c0+c1;float a=min(q.x*q.x,exp2(-9.28*nv))*q.x+q.y;return vec2(-1.04,1.04)*a+q.zw;}
`;
