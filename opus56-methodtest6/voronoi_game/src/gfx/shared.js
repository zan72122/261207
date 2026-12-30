// 全部の材質が共有する光・影・空気。uniform の入れ物は1つだけで、場面ごとに中身を書きかえる
import * as THREE from 'three';
import { withColors } from './color.js';

export const MAXF = 1024; // 動く物の行の数（位置・回転・重心・影の4列）
export const xfData = new Float32Array(MAXF * 16);
export const xfTex = new THREE.DataTexture(xfData, 4, MAXF, THREE.RGBAFormat, THREE.FloatType);
xfTex.minFilter = xfTex.magFilter = THREE.NearestFilter; xfTex.needsUpdate = true;
const freeRows = [];
{ const l = []; l.push([1, MAXF - 1]); freeRows.push(...l); }
export function allocRows(n) {
  for (let i = 0; i < freeRows.length; i++) { const f = freeRows[i]; if (f[1] >= n) { const s = f[0]; f[0] += n; f[1] -= n; if (!f[1]) freeRows.splice(i, 1); return s; } }
  return -1;
}
export function releaseRows(s, n) {
  if (s < 0) return;
  xfData.fill(0, s * 16, (s + n) * 16);
  freeRows.push([s, n]); freeRows.sort((a, b) => a[0] - b[0]);
  for (let i = freeRows.length - 1; i > 0; i--) if (freeRows[i - 1][0] + freeRows[i - 1][1] === freeRows[i][0]) { freeRows[i - 1][1] += freeRows[i][1]; freeRows.splice(i, 1); }
}
export const rowsUsed = () => MAXF - 1 - freeRows.reduce((a, f) => a + f[1], 0);

const v3 = () => ({ value: new THREE.Vector3() });
export const U = {
  uTime: { value: 0 }, tNoise: { value: null }, tCell: { value: null }, tFacet: { value: null }, tRamp: { value: null }, tEnv: { value: null }, tOct: { value: null }, tXf: { value: xfTex },
  uSun: v3(), uSunCol: v3(), uAmb: { value: Array.from({ length: 6 }, () => new THREE.Vector3()) },
  tShadow: { value: null }, uShadowM: { value: new THREE.Matrix4() }, uShadowPx: { value: 1 / 2048 },
  tAO: { value: null }, uAOR: { value: new THREE.Vector4(-14, -14, 28, 28) },
  uFogCol: v3(), uFogSun: v3(), uFog: { value: new THREE.Vector4(0.02, 0, 0.1, 0) }, // 濃さ, 基準の高さ, 高さの減り方
  tWin: { value: null }, uWinC: v3(), uWinR: v3(), uWinN: v3(), uWinS: { value: new THREE.Vector4(1, 0, 0, 0) }, // 半径, 強さ
  uBeam: { value: new THREE.Vector4(0, 0, 100, 1) }, // 天窓の光の柱：中心x,z・半径・ぼけ
  uPt: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, 0, 1)) }, uPtC: { value: Array.from({ length: 4 }, () => new THREE.Vector3()) },
  uWater: { value: -99 }, uCave: { value: 0 },
};

export const LIB = withColors(/* glsl */ `
precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2DShadow; precision highp sampler2DArray; precision highp sampler2D;
uniform float uTime, uShadowPx, uWater, uCave;
uniform sampler3D tNoise, tCell, tFacet;
uniform samplerCube tEnv; uniform sampler2D tAO, tWin; uniform sampler2DShadow tShadow;
uniform vec3 uSun, uSunCol, uAmb[6], uFogCol, uFogSun, uWinC, uWinR, uWinN; uniform vec4 uFog, uWinS, uBeam, uAOR; uniform mat4 uShadowM;
uniform vec4 uPt[4]; uniform vec3 uPtC[4];
#define PI 3.14159265
float sat(float x){ return clamp(x,0.,1.); }
vec4 nz(vec3 p){ vec4 t=texture(tNoise,p); return vec4(t.rgb*2.-1.,t.a*2.-1.); }
vec3 bump(vec3 N, vec3 g, float k){ g-=dot(g,N)*N; return normalize(N-g*k); }
vec3 ambient(vec3 n){ vec3 s=n*n; return s.x*(n.x>0.?uAmb[0]:uAmb[1])+s.y*(n.y>0.?uAmb[2]:uAmb[3])+s.z*(n.z>0.?uAmb[4]:uAmb[5]); }
float shadowAt(vec3 p, vec3 n){
  vec3 c=(uShadowM*vec4(p+n*.022+uSun*.012,1.)).xyz;
  if(any(greaterThan(abs(c-.5),vec3(.499)))) return 1.;
  float s=0.; vec2 o=vec2(uShadowPx);
  float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832; mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a))*1.5;
  s+=texture(tShadow,vec3(c.xy+r*vec2(-.94,-.4)*o,c.z)); s+=texture(tShadow,vec3(c.xy+r*vec2(.95,-.77)*o,c.z));
  s+=texture(tShadow,vec3(c.xy+r*vec2(-.09,.93)*o,c.z)); s+=texture(tShadow,vec3(c.xy+r*vec2(.34,.09)*o,c.z)); s+=texture(tShadow,vec3(c.xy+r*vec2(-.81,.46)*o,c.z));
  return s*.2;
}
// その点に届く太陽の色（影・天窓・ステンドグラスの色を含む）
vec3 sunAt(vec3 p, vec3 n){
  vec3 c=uSunCol*shadowAt(p,n);
  if(uCave>.5){ float d=length((p-uSun*(p.y/uSun.y)).xz-uBeam.xy); c*=1.-smoothstep(uBeam.z-uBeam.w,uBeam.z+uBeam.w,d); }
  if(uWinS.y>0.){
    float k=dot(uSun,uWinN), t=dot(uWinC-p,uWinN)/k; vec3 q=p+uSun*t-uWinC; vec2 w=vec2(dot(q,uWinR),dot(q,cross(uWinN,uWinR)))/uWinS.x; float r=length(w);
    if(t>.02&&r<1.){ vec3 g=textureLod(tWin,w*.5+.5,1.2+t*.12).rgb; float sh=max(c.g/max(uSunCol.g,1e-3),uWinS.z); c=mix(c,uSunCol*g*uWinS.y*sh,smoothstep(1.,.96,r)); } // uWinS.z = 影でも残す明るさ
  }
  return c;
}
float aoAt(vec3 p){ vec2 u=(p.xz-uAOR.xy)/uAOR.zw; if(any(greaterThan(abs(u-.5),vec2(.5)))) return 1.; return 1.-texture(tAO,u).r; }
vec3 envAt(vec3 d, float rough){ return textureLod(tEnv,d,rough*6.).rgb; }
float ggx(float nh,float a){ float a2=a*a,d=nh*nh*(a2-1.)+1.; return a2/(PI*d*d); }
struct Surf{ vec3 alb; vec3 N; float rough; float f0; float ao; float wrap; vec3 trans; vec3 emit; };
vec3 shade(Surf s, vec3 p, vec3 V, vec3 gN){
  vec3 L=uSun, N=s.N; float nl=dot(N,L), nv=max(dot(N,V),.02); vec3 H=normalize(L+V); float nh=sat(dot(N,H)), vh=sat(dot(V,H));
  vec3 sun=sunAt(p,gN);
  float d=sat((nl+s.wrap)/(1.+s.wrap)); d*=smoothstep(-.25-s.wrap,.15,dot(gN,L));
  vec3 F=vec3(s.f0+(1.-s.f0)*pow(1.-vh,5.));
  float a=max(s.rough*s.rough,.012), k=(s.rough+1.)*(s.rough+1.)*.125, g=1./((max(nl,.0)*(1.-k)+k)*(nv*(1.-k)+k)*4.);
  vec3 c=sun*(s.alb*d/PI+F*min(ggx(nh,a)*g,60.)*max(nl,0.));
  c+=sun*s.trans*pow(sat(dot(-V,L)*.5+.5),3.)*.6/PI;
  vec3 occ=mix(vec3(s.ao),vec3(1.),.0)+(1.-s.ao)*s.ao*s.alb*.7; // 影のすみにも色の照り返しを少し残す
  c+=ambient(N)*s.alb*occ;
  float fr=s.f0+(1.-s.rough*.75)*(1.-s.f0)*pow(1.-nv,5.)*.9;
  vec3 R=reflect(-V,N); R=normalize(mix(R,N,s.rough*s.rough*.6));
  c+=envAt(R,s.rough)*fr*mix(s.ao,1.,.25)*smoothstep(-.6,.25,R.y+s.ao*.4);
  for(int i=0;i<4;i++){ vec3 l=uPt[i].xyz-p; float q=dot(l,l); l*=inversesqrt(q); float at=1./(q+uPt[i].w); c+=uPtC[i]*at*(s.alb*sat((dot(N,l)+.35)/1.35)/PI*s.ao+pow(sat(dot(N,normalize(l+V))),mix(120.,8.,s.rough))*fr*2.); }
  return c+s.emit;
}
vec3 fogged(vec3 c, vec3 p){
  vec3 v=p-cameraPosition; float d=length(v), hgt=exp(-max(p.y-uFog.y,0.)*uFog.z);
  float f=1.-exp(-d*uFog.x*mix(.35,1.,hgt)); f=clamp(f,0.,.94);
  return mix(c,mix(uFogCol,uFogSun,pow(sat(dot(v/d,uSun)),4.)),f);
}
vec3 qrot(vec4 q, vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
`);

export function mat(opts) {
  const { uniforms = {}, vs, fs, ...rest } = opts;
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U, ...uniforms }, vertexShader: 'precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2D;\n' + withColors(vs), fragmentShader: LIB + 'layout(location=0) out vec4 oC;\n' + withColors(fs), ...rest });
}
// 影用の材質（深さだけ書く）
export function depthMat(vs, uniforms = {}, side = THREE.FrontSide, fs = 'void main(){}') {
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U, ...uniforms }, vertexShader: 'precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2D;\n' + vs, fragmentShader: 'precision highp float; layout(location=0) out vec4 oC;\n' + fs, side, colorWrite: false });
}
