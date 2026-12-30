// 描画の土台（iPad 向けに軽く作り直した版）。太陽1灯＋空と地面の照り返し＋小さなあかり6つ。影は「止まった森」と「動く生き物」の2枚。
import * as THREE from 'three'; import { GLSL_OK, okv, okg } from './oklch.js';
const OKC = s => s.replace(/\bOK\(([\d.]+),([\d.]+),([\d.]+)(?:,([\d.]+))?\)/g, (_, L, C, H, k) => okg(+L, +C, +H, +(k || 1)));   // シェーダ内の OK(L,C,H,倍率) を線形の色へ
const dtex = n => { const t = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); t.compareFunction = THREE.LessEqualCompare; t.minFilter = t.magFilter = THREE.LinearFilter; return t; };
const v4 = (n, f) => Array.from({ length: n }, () => new THREE.Vector4(...f));
export const NPL = 6, NBL = 14;
export const U = {
  uTime: { value: 0 }, uWind: { value: new THREE.Vector4(.8, .3, 1, 0) }, uSun: { value: new THREE.Vector3(-.5, .55, -.6).normalize() }, uSunCol: { value: okv(.93, .06, 82, 3.2) }, uSky: { value: okv(.82, .035, 220, 1) }, uGnd: { value: okv(.6, .06, 110, .6) },
  uFogA: { value: okv(.92, .06, 86, 1) }, uFogB: { value: okv(.62, .04, 175, .5) }, uFogP: { value: new THREE.Vector4(.012, .25, 0, 0) }, uRim: { value: .35 }, uGlow: { value: 0 }, uTone: { value: 0 },
  uStat: { value: null }, uStatM: { value: new THREE.Matrix4() }, uDyn: { value: null }, uDynM: { value: new THREE.Matrix4() }, uShT: { value: new THREE.Vector4(1 / 2048, 1 / 1536, 1, 1) },
  uPL: { value: v4(NPL, [0, -99, 0, 1]) }, uPLc: { value: Array.from({ length: NPL }, () => new THREE.Vector3()) }, uPLn: { value: 0 }, uBlob: { value: v4(NBL, [0, -99, 0, .01]) }, uFoc: { value: new THREE.Vector3(0, -99, 0) }, uCamP: { value: new THREE.Vector3(0, -99, 0) }, uCut: { value: 2.1 },
};
export const LIGHT = /* glsl */`
uniform vec3 uSun,uSunCol,uSky,uGnd,uFogA,uFogB;uniform vec4 uFogP,uShT;uniform float uTime,uRim,uGlow,uTone;uniform mat4 uStatM,uDynM;uniform vec3 uFoc;uniform highp sampler2DShadow uStat,uDyn;uniform vec4 uPL[${NPL}],uBlob[${NBL}];uniform vec3 uPLc[${NPL}];uniform int uPLn;
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float h31(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));} float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float tap(highp sampler2DShadow m,vec3 c,float r){ if(any(lessThan(c.xy,vec2(.004)))||any(greaterThan(c.xy,vec2(.996)))||c.z>1.)return 1.; float s=texture(m,c); s+=texture(m,c+vec3(.9,.3,0.)*r)+texture(m,c+vec3(-.4,.9,0.)*r)+texture(m,c+vec3(-.9,-.35,0.)*r)+texture(m,c+vec3(.35,-.9,0.)*r); s+=texture(m,c+vec3(1.5,-1.1,0.)*r)+texture(m,c+vec3(-1.4,1.2,0.)*r); s/=7.; vec2 e=smoothstep(vec2(.5),vec2(.43),abs(c.xy-.5)); return mix(1.,s,e.x*e.y);}
float sunVis(vec3 w,vec3 n){ float b=clamp(1.-dot(n,uSun),0.,1.); vec4 a=uDynM*vec4(w+n*(.012+.02*b),1.); a.z-=.0006; float s=tap(uDyn,a.xyz,uShT.y*1.5); vec4 f=uStatM*vec4(w+n*.06,1.); f.z-=.0008; return s*tap(uStat,f.xyz,uShT.x*1.4); }
vec3 fog(vec3 c,vec3 w,vec3 cam){ vec3 v=w-cam; float d=length(v); vec3 r=v/d; float od=uFogP.x*d*(.35+.65*exp(-max(w.y+.3,0.)*uFogP.y)); float f=1.-exp(-od*(1.+d*.02)); float m=pow(clamp(dot(r,uSun)*.5+.5,0.,1.),4.); return mix(c,mix(uFogB,uFogA,m),clamp(f,0.,1.)); }
float blob(vec3 p){ float o=1.; for(int i=0;i<${NBL};i++){ vec3 d=uBlob[i].xyz-p; float r=uBlob[i].w,l2=dot(d,d); o*=1.-.82*clamp(r*r/max(l2,r*r)*clamp(d.y/sqrt(l2)*.8+.35,0.,1.),0.,1.); } return o; }
`;
let uid = 0;
// o: attr, vp 頂点宣言, v0 変形前(p,n), vw 世界座標での変形(w,nW), fp 画素宣言, fs 材質(alb,rough,f0,ao,trans,wrap,emis,N), side, uniforms, noShadow, blob, frag2 光のあと(c)
export function mat(o = {}) {
  const defs = { ...(o.defines || {}) }; const vs = `#include <common>
#include <skinning_pars_vertex>
${o.col === false ? '' : 'attribute vec4 col;'} varying vec3 vW,vN,vC;uniform float uTime;uniform vec4 uWind;
#ifdef USE_INSTANCING
${o.tint && !/iTint;/.test(o.vp || '') ? 'attribute vec3 iTint;' : ''}
#endif
${o.vp || ''}
void main(){ vec3 p=position,n=normal; ${o.col === false ? 'vC=vec3(1.);' : 'vC=col.rgb*col.rgb;'} ${o.v0 || ''}
#ifdef USE_SKINNING
 mat4 bx=getBoneMatrix(skinIndex.x),by=getBoneMatrix(skinIndex.y),bz=getBoneMatrix(skinIndex.z),bw=getBoneMatrix(skinIndex.w); mat4 sk=bx*skinWeight.x+by*skinWeight.y+bz*skinWeight.z+bw*skinWeight.w; p=(sk*vec4(p,1.)).xyz; n=mat3(sk)*n;
#endif
 vec4 w=vec4(p,1.); vec3 nW=n;
#ifdef USE_INSTANCING
 w=instanceMatrix*w; nW=mat3(instanceMatrix)*nW; ${o.tint ? 'vC*=iTint;' : ''}
#endif
 w=modelMatrix*w; nW=mat3(modelMatrix)*nW; ${o.vw || ''}
 vW=w.xyz; vN=nW; gl_Position=projectionMatrix*viewMatrix*w; }`;
  const fs = `precision highp float;precision highp sampler2DShadow; varying vec3 vW,vN,vC;
${LIGHT}
${o.fp || ''}
void main(){ ${o.cut ? '{vec3 a=uFoc-cameraPosition,b=vW-cameraPosition;float t=dot(b,a)/dot(a,a),pd=length(b-a*t),k=smoothstep(.98,.86,t)*smoothstep(.95,.50,pd);k=max(k,smoothstep(.75,.35,length(b)));if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<k*.94)discard;}' : ''} vec3 V=normalize(cameraPosition-vW),N=normalize(vN); ${o.side === THREE.DoubleSide ? 'if(!gl_FrontFacing)N=-N;' : ''} vec3 alb=vC,emis=vec3(0.),tcol=vec3(1.); float rough=.85,f0=.04,ao=1.,trans=0.,wrap=.30,rim=1.; vec3 sN=N; ${o.fs || ''}
 float sh=${o.noShadow ? '1.' : `sunVis(vW${o.lift ? '+uSun*' + o.lift.toFixed(2) : ''},sN)`}; float nl=dot(N,uSun),nv=clamp(dot(N,V),0.,1.); ${o.blob ? 'ao*=blob(vW);' : ''}
 vec3 c=alb*(uSunCol*sh*clamp((nl+wrap)/(1.+wrap),0.,1.)+mix(uGnd,uSky,N.y*.5+.5)*mix(OK(0.836,0.036,305),vec3(1.),ao)*ao);
 if(trans>0.){ float t=max(-nl,0.)*.7+.45*pow(max(dot(-V,uSun),0.),2.); c+=uSunCol*sh*t*trans*(alb*tcol); }
 { vec3 H=normalize(uSun+V); float a=rough*rough,a2=a*a,nh=max(dot(N,H),0.),lh=max(dot(uSun,H),0.),d=nh*nh*(a2-1.)+1.; float fr=f0+(1.-f0)*pow(1.-lh,5.); c+=uSunCol*sh*max(nl,0.)*fr*a2/(3.1416*d*d*max(.1,lh*lh)*(rough*4.+2.)); float fe=f0+(max(1.-rough,f0)-f0)*pow(1.-nv,5.); vec3 R=reflect(-V,N); c+=mix(uGnd,mix(uSky,uFogA,pow(max(dot(R,uSun),0.),4.))*1.25,smoothstep(-.3,.5,R.y))*fe*(1.-rough*.75)*ao; }
 c+=alb*(uSky*.6+uSunCol*.22*(.3+.7*sh)*max(0.,dot(-V,uSun)*.5+.5))*pow(1.-nv,3.)*uRim*rim*ao;
 for(int i=0;i<uPLn;i++){ vec3 L=uPL[i].xyz-vW; float d2=dot(L,L),r=uPL[i].w; float at=max(0.,1.-d2/(r*r)); at*=at/(.12+d2); c+=alb*uPLc[i]*at*(max(dot(N,L*inversesqrt(d2)),0.)*.75+.25)*ao; }
 c+=emis; ${o.f2 || ''} ${o.noFog ? '' : 'c=fog(c,vW,cameraPosition);'} gl_FragColor=vec4(c,1.); }`;
  const m = new THREE.ShaderMaterial({ vertexShader: OKC(vs), fragmentShader: OKC(fs), uniforms: { ...U, ...(o.uniforms || {}) }, side: o.side ?? THREE.FrontSide, defines: defs }); m.uniforms = { ...U, ...(o.uniforms || {}) }; m.userData.o = o;
  m.userData.dep = () => { const d = new THREE.ShaderMaterial({ vertexShader: OKC(vs), fragmentShader: 'void main(){gl_FragColor=vec4(1.);}', side: THREE.DoubleSide, defines: { ...defs, SHADOW: 1 } }); d.uniforms = m.uniforms; d.colorWrite = false; return d; }; m.name = 'g' + uid++; return m;
}
export class Shadows {
  constructor(r, nS = 2048, nD = 1536) { this.r = r; const mk = n => new THREE.WebGLRenderTarget(n, n, { depthTexture: dtex(n) }); this.S = mk(nS); this.D = mk(nD); U.uStat.value = this.S.depthTexture; U.uDyn.value = this.D.depthTexture; U.uShT.value.set(1 / nS, 1 / nD, 1, 1); this.dum = dtex(1); { const t = new THREE.WebGLRenderTarget(1, 1, { depthTexture: this.dum }); r.setRenderTarget(t); r.clear(); } this.cam = new THREE.OrthographicCamera(); this.bias = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1); this.sc = [new THREE.Scene(), new THREE.Scene()]; this.sc.forEach(s => s.matrixWorldAutoUpdate = false); this.list = [[], []]; for (const t of [this.S, this.D]) { r.setRenderTarget(t); r.clear(); } r.setRenderTarget(null); }
  add(m, k) { m.userData.sm = m.material.userData.dep(); this.list[k].push(m); return m; }
  render(k, c, R, D) {
    const { r, cam } = this, rt = k ? this.D : this.S, s = U.uSun.value, tx = 2 * R / rt.width; cam.left = cam.bottom = -R; cam.right = cam.top = R; cam.near = 0; cam.far = D; cam.up.set(0, 1, 0); cam.position.set(0, 0, 0); cam.lookAt(-s.x, -s.y, -s.z); cam.updateMatrixWorld(); const q = _v.copy(c).applyMatrix4(_m.copy(cam.matrixWorld).invert()); q.x = Math.round(q.x / tx) * tx; q.y = Math.round(q.y / tx) * tx; q.applyMatrix4(cam.matrixWorld); cam.position.copy(q).addScaledVector(s, D * .5); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); (k ? U.uDynM : U.uStatM).value.multiplyMatrices(this.bias, cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    const S = this.sc[k], L = this.list[k].filter(m => { let o = m; while (o) { if (!o.visible) return false; o = o.parent; } return true; }), keep = L.map(m => m.material), n0 = U.uStat.value, n1 = U.uDyn.value; U.uStat.value = U.uDyn.value = this.dum; L.forEach(m => { m.material = m.userData.sm; }); S.children = L; const ot = r.getRenderTarget(); r.setRenderTarget(rt); r.clear(); r.render(S, cam); r.setRenderTarget(ot); S.children = []; L.forEach((m, i) => { m.material = keep[i]; }); U.uStat.value = n0; U.uDyn.value = n1;
  }
}
const _v = new THREE.Vector3(), _m = new THREE.Matrix4(), FS = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export class Post {
  constructor(r) {
    this.r = r; this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.q); this.cam = new THREE.Camera(); const M = (f, u, o = {}) => { const m = new THREE.ShaderMaterial({ vertexShader: FS, fragmentShader: OKC(f), depthTest: false, depthWrite: false, ...o }); m.uniforms = u; return m; };
    this.uV = { ...U, tD: { value: null }, uInv: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() }, uVol: { value: 1 } }; this.uB = { tA: { value: null }, uT: { value: new THREE.Vector2() }, uK: { value: 0 } }; this.uF = { tA: { value: null }, tB: { value: null }, tV: { value: null }, tD: { value: null }, uT: { value: new THREE.Vector2() }, uExp: { value: 1 }, uAsp: { value: 1 }, uBloom: { value: .06 }, uSat: { value: 1.08 }, uShad: { value: new THREE.Vector2(.004, -.016) }, uHi: { value: new THREE.Vector2(.003, .012) }, uFade: { value: 0 } };
    this.mV = M(`precision highp sampler2DShadow;varying vec2 vUv;uniform sampler2D tD;uniform mat4 uInv;uniform vec3 uCam;uniform float uVol;${LIGHT} float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
 void main(){ vec4 p=uInv*vec4(vUv*2.-1.,texture2D(tD,vUv).r*2.-1.,1.); vec3 v=p.xyz/p.w-uCam; float L=min(length(v),26.); vec3 r=normalize(v); float mu=dot(r,uSun),g=.70,ph=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.08+.015,s=0.,j=ign(gl_FragCoord.xy); for(int i=0;i<12;i++){ float t=(float(i)+j)/12.; t=t*t*.6+t*.4; vec3 q=uCam+r*L*t; vec4 f=uStatM*vec4(q,1.); float a=1.; if(all(greaterThan(f.xy,vec2(.003)))&&all(lessThan(f.xy,vec2(.997)))&&f.z<1.)a=texture(uStat,vec3(f.xy,f.z-.0008)); s+=a*exp(-max(q.y,0.)*.20)*(.6+.8*vn(q.xz*.5+uTime*.06))*L*(1.2*t+.4)/12.; } gl_FragColor=vec4(uSunCol*s*ph*.030*uVol,length(v)); }`, this.uV);
    this.mB = M(`varying vec2 vUv;uniform sampler2D tA;uniform vec2 uT;uniform float uK;void main(){vec3 s=vec3(0.);for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 c=texture2D(tA,vUv+(vec2(x,y)*2.-1.)*uT).rgb;if(uK>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uK,uK*2.6,l)/(1.+l*.12);c=min(c,vec3(12.));}s+=c;}gl_FragColor=vec4(s*.25,1.);}`, this.uB);
    this.mU = M(`varying vec2 vUv;uniform sampler2D tA;uniform vec2 uT;void main(){vec3 s=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=texture2D(tA,vUv+vec2(x,y)*uT).rgb*(x==0?2.:1.)*(y==0?2.:1.);gl_FragColor=vec4(s/16.,1.);}`, this.uB, { blending: THREE.AdditiveBlending, transparent: true });
    this.mF = M(`varying vec2 vUv;uniform sampler2D tA,tB,tV,tD;uniform float uExp,uAsp,uBloom,uSat,uFade;uniform vec2 uT,uShad,uHi;${GLSL_OK}
 vec3 aces(vec3 v){v=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);} float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){ vec3 c=texture2D(tA,vUv).rgb; vec4 m=texture2D(tV,vUv); vec3 v=vec3(0.);float w=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec4 s=texture2D(tV,vUv+vec2(x,y)*uT*1.3);float k=exp(-abs(s.a-m.a)*1.2/(m.a*.1+.3))+.03;v+=s.rgb*k;w+=k;} c+=v/w; c+=texture2D(tB,vUv).rgb*uBloom; vec2 q=(vUv-.5)*vec2(uAsp,1.); c*=1.-.26*smoothstep(.40,1.15,length(q)); c=aces(c*uExp*1.55);
 vec3 L=toLab(c); float sh=smoothstep(.55,.0,L.x),hi=smoothstep(.6,1.,L.x); L.yz=L.yz*uSat+uShad*sh+uHi*hi; L.x=mix(L.x,L.x*L.x*(3.-2.*L.x),.22); L.x=mix(.085,.985,L.x); c=max(fromLab(L),0.); c=mix(c,OK(0.930,0.023,86),uFade); c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); gl_FragColor=vec4(c+(h(gl_FragCoord.xy)-.5)/255.*1.4,1.); }`, this.uF);
  }
  size(w, h, ms = 4) { this.main?.dispose(); this.vol?.dispose(); this.mips?.forEach(m => m.dispose()); const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }; this.w = w; this.h = h; this.main = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: ms, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) }); this.vol = new THREE.WebGLRenderTarget(Math.max(4, w >> 2), Math.max(4, h >> 2), o); this.mips = []; for (let i = 0, a = w >> 1, b = h >> 1; i < 5 && b > 10; i++, a >>= 1, b >>= 1) this.mips.push(new THREE.WebGLRenderTarget(a, b, o)); }
  pass(m, t) { this.q.material = m; this.r.setRenderTarget(t); this.r.render(this.sc, this.cam); }
  frame(scene, cam, hud, hcam, target = null) {
    const { r, uV, uB, uF } = this; r.autoClear = true; r.setRenderTarget(this.main); r.render(scene, cam); r.autoClear = false;
    uV.tD.value = uF.tD.value = this.main.depthTexture; uV.uInv.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert(); uV.uCam.value.setFromMatrixPosition(cam.matrixWorld); this.pass(this.mV, this.vol); if (hud) { r.setRenderTarget(this.main); r.clearDepth(); r.render(hud, hcam); }
    uB.tA.value = this.main.texture; let a = this.w, b = this.h; this.mips.forEach((m, i) => { if (i) uB.tA.value = this.mips[i - 1].texture; uB.uT.value.set(.5 / a, .5 / b); uB.uK.value = i ? 0 : 1.05; this.pass(this.mB, m); a = m.width; b = m.height; }); for (let i = this.mips.length - 1; i > 0; i--) { const m = this.mips[i]; uB.tA.value = m.texture; uB.uT.value.set(1 / m.width, 1 / m.height); this.pass(this.mU, this.mips[i - 1]); }
    uF.tA.value = this.main.texture; uF.tV.value = this.vol.texture; uF.uT.value.set(1 / this.vol.width, 1 / this.vol.height); uF.tB.value = this.mips[0].texture; uF.uAsp.value = this.w / this.h; this.pass(this.mF, target); r.autoClear = true;
  }
}
