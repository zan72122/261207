// 全ての物が使う共通マテリアル。素材の違いは頂点属性 aMat(粗さ,種類,発光,マスク) で持つので、
// 種類の違う物を1メッシュに束ねても、描画命令もシェーダも増えない。
import * as THREE from 'three';
export const U = {
  uTime: { value: 0 }, uNoise: { value: null }, uRip: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, -99)) }, uWind: { value: 1 }, uGlow: { value: 0 },
  uSkyH: { value: new THREE.Color(1, .8, .7) }, uSkyZ: { value: new THREE.Color(.3, .5, .9) }, uSkyB: { value: new THREE.Color(.8, .8, .95) }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color(1, 1, 1) }, uFogD: { value: .0042 }, uAmb: { value: new THREE.Color(.5, .5, .6) }, uStar: { value: 0 }, uMoss: { value: .6 },
};
export const SKY_GLSL = /*glsl*/`
uniform vec3 uSkyH,uSkyZ,uSkyB,uSunDir,uSunCol; uniform float uFogD;
vec3 skyCol(vec3 d){ float y=d.y; vec3 c=mix(uSkyH,uSkyZ,pow(smoothstep(-.03,.75,y),.46)); c=mix(c,uSkyB,smoothstep(.02,-.25,y)); float s=max(dot(d,uSunDir),0.); c+=uSunCol*(pow(s,5.)*.10+pow(s,40.)*.22); return c; }
vec3 applyFog(vec3 c,vec3 wp,vec3 cam){ vec3 d=wp-cam; float l=length(d); d/=l; float f=1.-exp(-pow(l*uFogD,1.6)); f=max(f, .55*smoothstep(-7.,-20.,wp.y)*smoothstep(12.,60.,l)); vec3 dd=normalize(vec3(d.x,max(d.y,-.03)*.6+.01,d.z)); return mix(c,skyCol(dd),clamp(f,0.,1.)); }`;
const VDECL = /*glsl*/`
attribute vec4 aCol; attribute vec4 aMat; varying vec4 vC; varying vec4 vM; varying vec2 vUvw; varying vec3 vWp; varying vec3 vOp;
uniform float uTime,uWind;
#ifdef P_POP
attribute vec4 aPiv; uniform float uOpen; uniform float uSpan;
#endif
#ifdef P_GOODS
attribute vec4 iCol; attribute vec2 iFx; uniform vec4 uRip[4]; varying float vHop;
#endif
float elastic(float t){ t=clamp(t,0.,1.); return t>=1.?1.:1.-exp(-6.5*t)*cos(t*13.); }
`;
const VPOS = /*glsl*/`
vec3 hop=vec3(0.);
#ifdef P_POP
 { float k=elastic((uOpen-aPiv.w)/uSpan); transformed=aPiv.xyz+(transformed-aPiv.xyz)*max(k,0.); if(k<=.001) transformed=aPiv.xyz; }
#endif
#ifdef P_GOODS
 { float bt=(uTime-iFx.x)*1.7; float k=bt<=0.?0.:elastic(bt); vHop=0.;
   vec3 ip=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz;
   for(int i=0;i<4;i++){ float dt=uTime-uRip[i].w; if(dt>0.&&dt<4.){ float w=dt-distance(ip,uRip[i].xyz)/16.-iFx.y*.12; if(w>0.&&w<.55){ float h=sin(w/.55*3.1416); hop.y+=h*.28*exp(-dt*.35); vHop+=h; } } }
   hop.y+=max(0.,1.-bt*1.6)*step(0.,bt)*1.1; transformed*=k; }
#endif
 vM=aMat; vC=vec4(pow(aCol.rgb,vec3(2.2)),aCol.a); vUvw=uv; vOp=position;
#ifdef P_GOODS
 vC.rgb*=mix(vec3(1.),iCol.rgb,aMat.w); 
#ifdef P_GRASS
 { vec3 q=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz; float a=position.y*position.y*1.6*uWind; transformed.xz+=vec2(sin(uTime*1.6+q.x*.7+q.z*.5)+.4*sin(uTime*3.7+q.x*2.),cos(uTime*1.3+q.z*.8))*a; }
#endif
#elif defined(P_SWAY)
 if(aMat.w>0.){ vec3 q=(modelMatrix*vec4(position,1.)).xyz; float a=aMat.w*uWind; transformed+=vec3(sin(uTime*1.7+q.x*.9+q.z*.6),sin(uTime*2.6+q.x*1.7+q.z*1.3)*.6,cos(uTime*1.4+q.z*.8+q.y*.5))*a*.16; }
#endif
`;
const PROJ = /*glsl*/`
vec4 mvPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
 mvPosition=instanceMatrix*mvPosition; 
#endif
mvPosition.xyz+=hop; vWp=(modelMatrix*mvPosition).xyz; mvPosition=modelViewMatrix*mvPosition; gl_Position=projectionMatrix*mvPosition;`;
const WPOS = /*glsl*/`
#if defined(USE_ENVMAP)||defined(DISTANCE)||defined(USE_SHADOWMAP)||NUM_SPOT_LIGHT_COORDS>0
 vec4 worldPosition=vec4(vWp,1.);
#endif`;
const FDECL = /*glsl*/`
varying vec4 vC; varying vec4 vM; varying vec2 vUvw; varying vec3 vWp; varying vec3 vOp; uniform sampler2D uNoise; uniform float uTime,uGlow; uniform vec3 uAmb;
#ifdef P_FACE
uniform sampler2D uFace; uniform vec2 uFaceO;
#endif
#ifdef P_GOODS
varying float vHop;
#endif
#ifdef P_TINT
uniform vec3 uTint;
#endif
#ifdef P_LEVEL
uniform float uLevel;
#endif
#ifdef P_PULSE
uniform vec2 uPulse;
#endif
uniform float uMoss; float gMd=0.;
${SKY_GLSL}
float gH; int gT;
#ifdef P_PRIN
float aa(float d){ float w=fwidth(d); return smoothstep(w,-w,d); }
float petal(vec2 p,float n,float r){ float a=atan(p.x,p.y); return length(p)-r*(.55+.45*abs(cos(a*n*.5))); }
vec3 dressPat(vec3 c,vec3 p,float id){ float th=atan(p.x,p.z); vec3 gold=vec3(.80,.50,.13), cr=vec3(.93,.86,.74), ro=vec3(.62,.12,.16), te=vec3(.06,.33,.33), pk=vec3(.92,.55,.48);
 if(id<.35){ if(p.y<.72&&length(p.xz)>.07){ float b=p.y-.236; c=mix(c,gold,aa(abs(b)-.0045)); c=mix(c,gold,aa(abs(p.y-.345)-.0025)); float k=th*11./3.14159; float i=floor(k); vec2 q=vec2((fract(k)-.5)*length(p.xz)*.2856,p.y-.290); 
    c=mix(c,cr,aa(petal(q,5.,.022))); c=mix(c,gold,aa(length(q)-.006)); vec2 r=vec2((fract(k+.5)-.5)*length(p.xz)*.2856,p.y-.290); vec2 l=vec2(abs(r.x)-.012,r.y); c=mix(c,vec3(.95,.62,.45),aa(length(l*vec2(1.,.55))-.0075)); 
    vec2 s=vec2(fract(th*17./3.14159+floor(p.y/.075)*.5)-.5,fract(p.y/.075)-.5); if(p.y>.37) c=mix(c,vec3(.93,.52,.45),.75*aa(length(s*vec2(length(p.xz)*.185,.075))-.0055)); }
   else { c=mix(c,cr,aa(abs(abs(p.x)-.022)-.0025)*step(0.,p.z)*step(.74,p.y)*step(p.y,.925)); float d=length(vec2(p.x,mod(p.y,.045)-.0225))-.0075; c=mix(c,gold,aa(d)*step(0.,p.z)*step(.745,p.y)*step(p.y,.91)); } }
 else if(id<.6){ float a=abs(th)/.78,b=.285+.14*a*a*a*a; float e=min(p.y-b,(1.-a)*.16); c=mix(c,pk,aa(abs(e-.018)-.0035)); c=mix(c,ro,aa(abs(e-.030)-.0016)); vec2 q=vec2(p.x,p.y-.475); float bx=max(abs(q.x)-.072,abs(q.y)-.052); c*=1.-.22*aa(abs(bx)-.003); c=mix(c,ro,aa(abs(bx+.008)-.0014)); c=mix(c,vec3(.97,.80,.72),aa(max(bx+.003,.030-q.y))); 
   vec2 f=q+vec2(0.,.010); c=mix(c,vec3(.93,.45,.35),aa(petal(f,5.,.019))); c=mix(c,gold,aa(length(f)-.0055)); vec2 g=vec2(abs(f.x)-.030,f.y+.006); c=mix(c,vec3(.30,.50,.25),aa(length(g*vec2(.6,1.3))-.0085)); }
 else if(id<.85){ float t=p.y-.808-.012*cos(th*11.); c=mix(c,gold,aa(abs(t-.014)-.003)); c=mix(c,vec3(.70,.82,.90),aa(length(vec2((fract(th*11./3.14159)-.5)*.055,t-.034))-.0075)); }
 else { c=mix(c,pk,aa(p.y-.118-.012*cos(26.*th)-.012)); c*=1.-.35*aa(length(vec2((fract(th*13./3.14159)-.5)*.066,p.y-.148))-.0055); }
 return c; }
#endif
vec3 bump(vec3 N,float h,float k){ vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition); vec3 r1=cross(dy,N),r2=cross(N,dx); float det=dot(dx,r1); vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(abs(det)*N-g*k); }
`;
const FCOL = /*glsl*/`
gT=int(vM.y*15.9375+.5); vec3 alb=vC.rgb; gH=0.; float rgh=vM.x; vec2 q=vUvw;
#ifndef P_LITE
if(gT==1){ float s=texture2D(uNoise,vec2(q.x*.22,q.y*1.9)).r, f=texture2D(uNoise,vec2(q.x*.7,q.y*7.)).g; float g=smoothstep(.25,.75,s); alb*=mix(vec3(.70,.63,.60),vec3(1.12,1.09,1.02),g)*(.9+.2*f); gH=g*.6+f*.4; rgh+=(.5-g)*.12; }
else if(gT==2){ float n=texture2D(uNoise,q*.6).r, th=texture2D(uNoise,q*vec2(5.,.9)).g; alb*=.90+.12*n+.08*th; gH=n; }
else if(gT==3){ float n=texture2D(uNoise,vWp.xz*.045+vWp.y*.03).r; alb*=.95+.08*n; if(vM.w>.02){ float a=texture2D(uNoise,vWp.xz*.030).a*.75+texture2D(uNoise,vWp.xz*.11).r*.25, d=dot(vWp.xz,vWp.xz); gMd=smoothstep(-.012,.075,vM.w*(a+.34*exp(-d/110.))-uMoss); float t=texture2D(uNoise,vWp.xz*.37).r, u=texture2D(uNoise,vWp.xz*1.9).g, k=texture2D(uNoise,vWp.xz*.05+.4).r; vec3 gr=mix(vec3(.33,.62,.36),vec3(.62,.78,.34),smoothstep(.3,.75,k)); gr=mix(gr,vec3(.30,.60,.52),smoothstep(.55,.9,1.-k)*.6); gr*=.62+.42*t+.34*u; alb=mix(alb,gr,gMd*.92); gH=0.; } }
else if(gT==4){ float n=texture2D(uNoise,vWp.xz*.23).r, m=texture2D(uNoise,vWp.xz*1.3).g; alb*=.90+.13*n+.07*m; }
else if(gT==5){ float n=texture2D(uNoise,q*1.7+vWp.xz*.1).r; alb*=.72+.5*n; gH=n; }
else if(gT==6){ vec2 g=q*vec2(13.,15.)+(texture2D(uNoise,q*.8).rg-.5)*.9; float r=floor(g.y); g.x+=.5*mod(r,2.); vec2 f=fract(g)-vec2(.5,.0); float d=length(vec2(f.x*1.1,f.y-.25)); float s=smoothstep(.78,.30,d); float ba=texture2D(uNoise,q*vec2(9.,1.6)).g; alb*=.90+.11*s+.10*(ba-.5); gH=s*.5+ba*.2; }
else if(gT==8){ float n=texture2D(uNoise,q*2.1+vOp.xz).r, m=texture2D(uNoise,vOp.xz*9.+vOp.y*5.).g; alb*=mix(vec3(.80,.70,.58),vec3(1.12,1.06,.98),n)*(.86+.22*m); gH=n+m*.6; }
else if(gT==9){ float m=texture2D(uNoise,q*3.4).g; alb*=.90+.2*m; gH=m*.25; }
else if(gT==13){ float s=texture2D(uNoise,vec2(q.x*1.7,q.y*.16)).g, l=texture2D(uNoise,vec2(q.x*.7,q.y*.10)).r; alb*=.72+.34*s+.26*l; gH=l; }
else if(gT==15){ float a=sin(q.x*34.),r=q.y*26.; float o=mod(floor(r),2.)*2.-1.; float w=.5+.5*a*o; float e=abs(fract(r)-.5)*2.; float h=w*(1.-e*e*.8); alb*=.50+.66*h; gH=h*1.5; }
#endif
#ifdef P_FACE
{ vec4 f=texture2D(uFace,vUvw*vec2(.25,.5)+uFaceO); if(gT==10) alb=mix(alb,f.rgb,f.a);
#ifdef P_PRIN
 if(gT==2&&vM.w>.1) alb=dressPat(alb,vOp,vM.w);
#endif
}
#endif
#ifdef P_TINT
if(gT==6) alb=mix(alb,uTint*(alb.g*1.2+.15),.92);
#endif
#ifdef P_LEVEL
if(vOp.y>uLevel) discard;
#endif
diffuseColor.rgb=alb;
`;
const FNORM = /*glsl*/`
#ifndef P_LITE
if(gT==3){ vec2 a=vWp.xz*.075+vWp.yy*vec2(.05,.031), b=vWp.xz*.27+vWp.yy*vec2(.19,.11); float e=.012; float n0=texture2D(uNoise,a).b, nx=texture2D(uNoise,a+vec2(e,0.)).b, nz=texture2D(uNoise,a+vec2(0.,e)).b, m0=texture2D(uNoise,b).r, mx=texture2D(uNoise,b+vec2(e*2.,0.)).r, mz=texture2D(uNoise,b+vec2(0.,e*2.)).r; vec3 g=vec3(n0-nx,0.,n0-nz)*2.0+vec3(m0-mx,0.,m0-mz)*.55; g.y=(g.x+g.z)*.3; normal=normalize(normal+(viewMatrix*vec4(g,0.)).xyz*.75); }
float bf=1.-smoothstep(5.,18.,vViewPosition.z);
if(gT!=3&&gH!=0.&&bf>0.) normal=bump(normal,gH,bf*(gT==4?.03:gT==1?.012:gT==15?.012:gT==13?.004:gT==6?.0016:gT==5?.02:.005));
#endif
`;
const FEND = /*glsl*/`
{ vec3 V=normalize(vViewPosition); float nv=clamp(dot(normal,V),0.,1.); vec3 sunV=normalize((viewMatrix*vec4(uSunDir,0.)).xyz); float ns=dot(normal,sunV); float ao=vC.a; vec3 aoc=mix(vec3(.34,.30,.52),vec3(1.),ao);
 reflectedLight.indirectDiffuse*=aoc; reflectedLight.indirectSpecular*=ao*ao; reflectedLight.directDiffuse*=mix(.72,1.,ao);
 vec3 ex=vec3(0.);
 if(gT==3&&gMd<.99){ float w=clamp(ns*.55+.45,0.,1.)*(1.-gMd*.75); ex+=diffuseColor.rgb*(uSunCol*w*w*.16+uSkyZ*.05)*aoc; ex+=skyCol(normalize(vec3(-V.x,.1,-V.z)))*pow(1.-nv,3.)*.10; }
 else if(gT==5){ float tr=clamp(-ns*.6+.4,0.,1.); ex+=diffuseColor.rgb*vec3(1.25,1.2,.5)*uSunCol*tr*.22*ao; }
 else if(gT==2||gT==6){ float tr=clamp(-ns*.5+.5,0.,1.); ex+=diffuseColor.rgb*uSunCol*tr*.09*ao; }
 else if(gT==7||gT==11){ float tr=clamp(-ns*.65+.45,0.,1.); vec3 c=diffuseColor.rgb; ex+=c*uSunCol*tr*tr*.75+c*c*(1.-nv)*.3; float fr=pow(1.-nv,3.); ex+=mix(uSkyH,vec3(1.),.3)*fr*.5; }
 else if(gT==12||gT==10){ float w=clamp(ns*.6+.4,0.,1.); ex+=diffuseColor.rgb*vec3(1.,.55,.42)*uSunCol*w*.10+vec3(1.,.62,.5)*pow(1.-nv,2.5)*uSunCol*.05; }
 else if(gT==9){ ex+=diffuseColor.rgb*uSunCol*pow(1.-nv,2.)*.10; }
 reflectedLight.indirectDiffuse+=ex;
#ifdef P_GLASS
 reflectedLight.directDiffuse*=.4; diffuseColor.a=mix(.10,.80,pow(1.-abs(dot(normal,V)),2.2)); reflectedLight.indirectSpecular*=2.2;
#endif
 totalEmissiveRadiance+=diffuseColor.rgb*vM.z*(.35+uGlow*2.5);
#ifdef P_GOODS
 totalEmissiveRadiance+=diffuseColor.rgb*vHop*.35;
#endif
#ifdef P_PULSE
 { float b=exp(-pow((length(vWp-vec3(0.,0.,0.))-uPulse.x)*.55,2.)); totalEmissiveRadiance+=vec3(.35,.85,1.)*b*uPulse.y; }
#endif
}`;
export function patch(m, defs = {}, unis = {}) {
  m.defines = { ...(m.defines || {}), ...defs }; const key = JSON.stringify(defs) + m.type;
  m.customProgramCacheKey = () => key; m.userData.u = unis;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, unis); const depth = m.isMeshDepthMaterial;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VDECL).replace('#include <skinning_vertex>', depth ? '#include <skinning_vertex>\n' + VPOS : '#include <skinning_vertex>\n' + VPOS).replace('#include <project_vertex>', PROJ).replace('#include <worldpos_vertex>', WPOS);
    if (depth) s.vertexShader = s.vertexShader.replace('void main() {', 'void main() {\n vec3 _u=vec3(0.);');
    if (depth) return;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FDECL).replace('#include <color_fragment>', FCOL)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(rgh,.04,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gT==14?.55:0.;')
      .replace('#include <normal_fragment_maps>', FNORM).replace('#include <aomap_fragment>', FEND).replace('#include <fog_fragment>', 'gl_FragColor.rgb=applyFog(gl_FragColor.rgb,vWp,cameraPosition);');
  };
  return m;
}
export const uber = (defs = {}, unis = {}, o = {}) => patch(new THREE.MeshStandardMaterial({ envMapIntensity: 1, ...o }), defs, unis);
export const depthMat = (defs = {}, unis = {}) => patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), defs, unis);
// 静止物
const S = { m: null, d: null };
export function staticMesh(g, o = {}) { S.m ||= uber({ P_SWAY: 1 }); S.d ||= depthMat({ P_SWAY: 1 }); const x = new THREE.Mesh(g, S.m); x.customDepthMaterial = S.d; x.castShadow = o.cast ?? true; x.receiveShadow = true; return x; }
// 順番に組み上がる物。open 0→1
export function popMesh(g, span = .35, o = {}) { const u = { uOpen: { value: o.open ?? 0 }, uSpan: { value: span } }; const d = { P_POP: 1, P_SWAY: 1 }; const x = new THREE.Mesh(g, uber(d, u)); x.customDepthMaterial = depthMat(d, u); x.castShadow = x.receiveShadow = true; x.frustumCulled = true; x.open = u.uOpen; return x; }
export let noiseAt = null;
// 草はらの広がりやすさ（シェーダの式と同じもの）。uMoss を下げると広がる
export const mossAt = (x, z) => noiseAt(x * .030, z * .030, 3) * .75 + noiseAt(x * .11, z * .11, 0) * .25 + .34 * Math.exp(-(x * x + z * z) / 110);
export function makeNoise() {
  const N = 256, r = Math.random; let seed = 1337; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const lat = {}; const L = f => lat[f] ||= Float32Array.from({ length: f * f }, rnd);
  const vn = (x, y, f) => { const a = L(f), X = x * f, Y = y * f, i = X | 0, j = Y | 0; let u = X - i, v = Y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const g = (p, q) => a[((q % f + f) % f) * f + ((p % f + f) % f)]; return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; };
  const d = new Uint8Array(N * N * 4), st = (v, k) => Math.max(0, Math.min(255, 255 * ((v - .5) * k + .5)));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N, i = (y * N + x) * 4; let a = 0, A = .5; for (let f = 4; f <= 64; f *= 2) { a += A * vn(u, v, f); A *= .5; } a /= .97; const b = vn(u, v, 64) * .5 + vn(u, v, 128) * .5; let c = 0; A = .5; for (let f = 6; f <= 96; f *= 2) { c += A * (1 - Math.abs(2 * vn(u, v, f) - 1)); A *= .5; } let e = 0; A = .5; for (let f = 2; f <= 32; f *= 2) { e += A * vn(v, u, f); A *= .5; } d[i] = st(a, 1.9); d[i + 1] = st(b, 1.5); d[i + 2] = st(c / .97, 1.4); d[i + 3] = st(e / .97, 1.9); }
  noiseAt = (u, v, c) => { const x = ((u % 1) + 1) % 1 * N - .5, y = ((v % 1) + 1) % 1 * N - .5, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, g = (p, q) => d[(((q + N) % N) * N + ((p + N) % N)) * 4 + c] / 255; return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b; };
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; U.uNoise.value = t; return t;
}
