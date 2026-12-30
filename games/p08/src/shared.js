// Uniforms and GLSL shared by every material. Everything is linear HDR; tone mapping happens only in post.js.
import * as THREE from 'three';
export const NG = 20;            // light groups
export const NL = 6;             // nearest lamps evaluated analytically
export const G = { bg: 0, fisher: 1, granny: 2, bridge: 3, baker: 4, child: 5, clock: 6, flower: 7, ferry: 8, light: 9, westq: 10, westp: 11, plaza: 12, upper: 13, eastq: 14, island: 15, town1: 16, town2: 17, eastp: 18 };
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const MOON_DIR = v3(Math.sin(28 * Math.PI / 180) * Math.cos(24 * Math.PI / 180), Math.sin(24 * Math.PI / 180), Math.cos(28 * Math.PI / 180) * Math.cos(24 * Math.PI / 180));
const one = (r, g, b, a) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, a]), 1, 1); t.needsUpdate = true; return t; };
export const U = {
  uTime: { value: 0 },
  uMoonDir: { value: MOON_DIR.clone() },            // direction TO the moon
  uMoonCol: { value: v3(0.62, 0.80, 1.18).multiplyScalar(1.15) },
  uSkyCol: { value: v3(0.075, 0.115, 0.215) },      // ambient from the sky dome
  uBounceCol: { value: v3(0.50, 0.66, 0.98) },      // multiplies baked moon bounce
  uFogCol: { value: v3(0.030, 0.050, 0.098) },
  uFogMoonCol: { value: v3(0.16, 0.21, 0.32) },
  uFogDens: { value: 0.0075 },
  uGL: { value: new Float32Array(NG) },             // light-group level 0..1
  uGT: { value: new Float32Array(NG).fill(-1) },    // seconds since the group was lit, -1 = dark
  uGCol: { value: Array.from({ length: NG }, () => v3(1.0, 0.56, 0.23)) },
  uLP: { value: Array.from({ length: NL }, () => new THREE.Vector4(0, -99, 0, 1)) },   // xyz, radius
  uLC: { value: Array.from({ length: NL }, () => v3(0, 0, 0)) },                       // colour * power * level
  uLan: { value: new THREE.Vector4(0, -99, 0, 5) }, // the lantern the princess carries
  uLanC: { value: v3(0, 0, 0) },
  uProbe: { value: one(255, 255, 255, 255) },       // rgb = baked moon visibility 0.3/1.0/1.7 m above ground, a = sky visibility
  uProbeR: { value: new THREE.Vector4(-40, -30, 1 / 116, 1 / 78) }, // x0,z0,1/w,1/h
  uAlb: { value: null }, uNrm: { value: null },     // sampler2DArray (12 layers), set by world.js
  uBakeMoon: { value: 1 },                          // 1 = use baked moon visibility, 0 = ignore it (METHOD.md comparison)
  uClipY: { value: -1e4 },                          // reflection pass discards below this
};
export const GLSL = /* glsl */`
#define NG ${NG}
#define NL ${NL}
uniform float uTime; uniform vec3 uMoonDir,uMoonCol,uSkyCol,uBounceCol,uFogCol,uFogMoonCol; uniform float uFogDens;
uniform float uGL[NG]; uniform float uGT[NG]; uniform vec3 uGCol[NG];
uniform vec4 uLP[NL]; uniform vec3 uLC[NL]; uniform vec4 uLan; uniform vec3 uLanC;
uniform sampler2D uProbe; uniform vec4 uProbeR; uniform float uClipY; uniform float uBakeMoon;
float sat(float x){return clamp(x,0.,1.);} float sq(float x){return x*x;}
// identical falloff is used by the baker: E = power * cos / (d^2+.25) * window
float lampAtt(float d,float r){ float w=sat(1.-sq(sq(d/r))); return w*w/(d*d+.25); }
float probeMoon(vec3 P,float baseY){ if(uBakeMoon<.5) return 1.; vec2 q=(P.xz-uProbeR.xy)*uProbeR.zw; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) return 1.; vec4 p=texture(uProbe,q); float h=(P.y-baseY-.3)/.7; return h<1.?mix(p.r,p.g,sat(h)):mix(p.g,p.b,sat(h-1.)); }
float probeSky(vec3 P){ vec2 q=(P.xz-uProbeR.xy)*uProbeR.zw; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) return 1.; return texture(uProbe,q).a; }
float ggx(vec3 N,vec3 V,vec3 L,float rough){ vec3 H=normalize(V+L); float a=max(rough*rough,.004),nh=sat(dot(N,H)),nl=sat(dot(N,L)),nv=max(dot(N,V),.05); float d=nh*nh*(a*a-1.)+1.; float D=a*a/(3.14159*d*d); float k=.5*(rough+1.)*(rough+1.)*.25; float G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)); float F=.04+.96*pow(1.-sat(dot(V,H)),5.); return min(D*G*.25*F*nl,24.); }
// analytic lamps for DYNAMIC objects (static surfaces take lamp diffuse from the bake)
vec3 lampsDiffuse(vec3 P,vec3 N,float wrap){ vec3 s=vec3(0); for(int i=0;i<NL;i++){ vec3 L=uLP[i].xyz-P; float d=length(L); s+=uLC[i]*lampAtt(d,uLP[i].w)*sat((dot(N,L/d)+wrap)/(1.+wrap)); } return s; }
vec3 lampsSpec(vec3 P,vec3 N,vec3 V,float rough){ vec3 s=vec3(0); for(int i=0;i<NL;i++){ vec3 L=uLP[i].xyz-P; float d=length(L); s+=uLC[i]*lampAtt(d,uLP[i].w)*ggx(N,V,L/d,rough); } return s; }
vec3 lanternDiffuse(vec3 P,vec3 N,float wrap){ vec3 L=uLan.xyz-P; float d=length(L); return uLanC*lampAtt(d,uLan.w)*sat((dot(N,L/max(d,1e-3))+wrap)/(1.+wrap)); }
vec3 applyFog(vec3 c,vec3 P){ vec3 v=P-cameraPosition; float d=length(v); float f=1.-exp(-d*uFogDens*exp(-max(min(P.y,cameraPosition.y),0.)*.05)); float m=pow(sat(dot(v/d,uMoonDir)),6.); return mix(c,uFogCol+uFogMoonCol*m,f); }
`;
/** ShaderMaterial helper: merges the shared uniforms BY REFERENCE (so one update reaches all materials). */
export function material({ vert, frag, uniforms = {}, defines = {}, chunks = '', ...rest }) {
  const nf = s => s.replace(/\bflat\s+(in|out)\b/g, '$1');      // iPad Safari: flat varyings make ANGLE/Metal rebuild the index buffer on every draw; the values are equal at all three corners anyway
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U, ...uniforms }, defines,
    vertexShader: nf('precision highp float;\n' + GLSL + chunks + vert),
    fragmentShader: nf('precision highp float; precision highp sampler2DArray; precision highp sampler2DShadow;\nlayout(location=0) out vec4 outColor;\n' + GLSL + chunks + frag), toneMapped: false, ...rest });
}
export class Bus { constructor() { this.m = {}; } on(k, f) { (this.m[k] ||= []).push(f); return this; } emit(k, d) { for (const f of this.m[k] || []) f(d); for (const f of this.m['*'] || []) f(k, d); } }
