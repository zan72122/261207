// 岩・かけら・水晶・宝石の見た目
import * as THREE from 'three';
import { U, mat, depthMat } from './shared.js';
import { OCT } from '../core/rockshape.js';

const XF = /* glsl */ `uniform sampler2D tXf; vec3 qrot(vec4 q, vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }\n`;

// ---- 岩の「深さ」の表（1つの岩につき1枚）
export const LAYERS = 40;
const octData = new Uint8Array(OCT * OCT * LAYERS).fill(160);
export const octTex = new THREE.DataArrayTexture(octData, OCT, OCT, LAYERS);
octTex.format = THREE.RedFormat; octTex.type = THREE.UnsignedByteType; octTex.minFilter = octTex.magFilter = THREE.LinearFilter; octTex.unpackAlignment = 1; octTex.needsUpdate = true;
export function setOct(layer, table) { octData.set(table, layer * OCT * OCT); octTex.addLayerUpdate(layer); octTex.needsUpdate = true; }

const ROCK_SURF = /* glsl */ `
uniform sampler2D tRamp; uniform sampler2DArray tOct;
uniform float uLayer, uPal, uRad, uKind; uniform vec3 uSc, uOff, uRA, uRB, uRC, uGlow; uniform vec4 uHit; uniform vec2 uCrack;
vec4 ramp(float t){ vec4 c=texture(tRamp,vec2(clamp(t,.002,.998),(uPal+.5)/8.)); return vec4(c.rgb*c.rgb,c.a); }
float octR(vec3 d){ d/=abs(d.x)+abs(d.y)+abs(d.z); vec2 u=d.y>=0.?d.xz:(1.-abs(d.zx))*vec2(d.x>=0.?1.:-1.,d.z>=0.?1.:-1.); return texture(tOct,vec3(u*.5+.5,uLayer)).r*1.6; }
float depthOf(vec3 r){ vec3 q=r/uSc; float l=length(q); return l/max(octR(q/max(l,1e-4)),.05); }
// 粒の面が光をはね返す、細かいきらめき
float glints(vec3 r, vec3 N, vec3 V, float s){
  float fw=length(fwidth(r))*s*32.; float vis=1.-smoothstep(.55,1.6,fw); if(vis<=0.) return 0.;
  vec4 f=texture(tFacet,r*s); vec3 g=normalize(N*.75+(f.rgb*2.-1.)); vec3 H=normalize(uSun+V);
  float a=pow(sat(dot(g,H)),220.)*9.+pow(sat(dot(g,normalize(V+vec3(0.,1.,0.)))),260.)*2.; return a*vis*step(.55,f.a);
}
void outer(vec3 r, vec3 wp, float edge, float ao, inout Surf s){
  vec3 p=r/uRad;
  vec4 a=nz(p*.13+uOff), b=nz(p*.46+uOff.yzx), c=nz(p*1.7+uOff.zxy), d=nz(p*6.1);
  vec4 st=nz(vec3(p.x*.06,p.y*(uKind>1.5?.3:.62),p.z*.06)+uOff*2.+a.xyz*.012);
  float m=smoothstep(-.45,.45,a.a+b.a*.5);
  vec3 col=mix(uRA,uRB,m); col=mix(col,uRC,smoothstep(.05,.42,st.a)*.62);
  col*=1.+.22*b.a+.17*c.a+.12*d.a;
  float pit=smoothstep(-.12,-.6,b.a+c.a*.55); col*=mix(vec3(1.),vec3(.5,.46,.56),pit*.85);
  vec4 ce=texture(tCell,p*.9+uOff); float grain=step(.8,ce.b)*smoothstep(.42,.28,ce.r); col=mix(col,ce.a>.5?col*1.45:col*.58,grain*.45);
  s.N=bump(s.N,b.xyz*.32+c.xyz*.34+d.xyz*.24+st.xyz*vec3(.1,.35,.1),uKind<.5?.72:.5);
  float top=smoothstep(.35,.9,s.N.y);
  if(uKind<.5){ // 砂岩：上の面に日焼けと、うすい地衣類
    col=mix(col,{oklch(.83,.055,78)},top*.28*smoothstep(-.3,.4,c.a+.2));
    vec4 li=texture(tCell,p*.32+uOff.zyx); float lm=smoothstep(.62,.3,li.r+c.a*.22)*step(.66,li.b)*smoothstep(-.1,.45,s.N.y); col=mix(col,mix({oklch(.72,.075,112)},{oklch(.80,.05,95)},li.a)*(1.+.25*d.a),lm*.75);
    s.rough=.86;
  } else if(uKind<1.5){ // ぬれた青灰色の石
    float wet=smoothstep(.55,.05,wp.y-uWater)*.8+.2; s.rough=mix(.72,.24,wet*(.65+.35*b.a)); col*=mix(1.,.72,wet);
    vec4 li=texture(tCell,p*.3+uOff.zyx); float lm=smoothstep(.62,.25,li.r+c.a*.3)*step(.6,li.b)*top; col=mix(col,{oklch(.58,.085,142)}*(1.+.3*d.a),lm*.8); s.rough=mix(s.rough,.85,lm*.8);
  } else { s.rough=.62; float mi=step(.86,ce.b)*smoothstep(.4,.25,ce.r); col=mix(col,{oklch(.86,.05,310)},mi*.5); }
  // 中の色をそっと教える細い筋
  if(uLayer>=0.){ float v=nz(p*.17+uOff*3.1).a+c.a*.035; float vein=1.-smoothstep(.006,.026,abs(v)); vein*=smoothstep(-.25,.2,b.a); vec3 vc=ramp(.3).rgb*.85+ramp(.72).rgb*.15; col=mix(col,vc,vein*.85); s.rough=mix(s.rough,.3,vein); }
  s.ao=min(s.ao,1.-pit*.35); s.alb=col; s.f0=.035; s.trans=vec3(0.);
}
void inner(vec3 r, float edge, float type, inout Surf s, vec3 V){
  vec3 p=r/uRad; vec4 b=nz(p*.42+uOff), c=nz(p*1.6+uOff.yzx), d=nz(p*5.3);
  float t=1.-depthOf(r)+b.a*.045+c.a*.012; vec4 k=ramp(t);
  float rind=smoothstep(.052,.03,t); vec3 col=mix(k.rgb,mix(uRA,uRB,.4)*.8*(1.+.3*c.a),rind);
  float cr=type>1.5?1.:k.a*(1.-rind);
  // 石英の部分は粒でできている：粒ごとに向きと明るさを変える
  vec4 ce=texture(tCell,p*.85+uOff+b.xyz*.02); vec3 fv=vec3(ce.b,ce.a,fract(ce.b*7.3+ce.a*3.1))*2.-1.;
  s.N=bump(s.N,b.xyz*.42+c.xyz*.22+d.xyz*.07,.55*(1.-cr*.4)); s.N=normalize(s.N+fv*cr*.42);
  col*=1.+cr*(ce.b-.45)*.5; col*=mix(1.,.72,cr*smoothstep(.12,.0,ce.g));
  s.alb=col; s.rough=mix(mix(.3,.2,cr),.8,rind); s.f0=.055; s.wrap=.32; s.trans=col*.8*(1.-rind);
  float g=glints(r/uRad,s.N,V,.95)*mix(.12,1.,cr)*(1.-rind); s.emit+=g*(uSunCol*.14+uAmb[2]*.25)*mix(vec3(1.),col*1.6,.5);
}
`;

const ROCK_VS = /* glsl */ `${XF}
uniform float uBase; in float aEdge; in vec4 aId; out vec3 vR,vW,vN,vC; out float vE; flat out float vT; flat out vec4 vF;
void main(){ int row=int(uBase+aId.x+.5); vec4 a=texelFetch(tXf,ivec2(0,row),0), q=texelFetch(tXf,ivec2(1,row),0), c=texelFetch(tXf,ivec2(2,row),0);
  vec3 l=position-c.xyz; vR=position; vN=qrot(q,normal); vC=qrot(q,normalize(l+vec3(1e-5))); vW=a.xyz+qrot(q,l*a.w); vE=aEdge; vT=aId.y; vF=vec4(c.w,texelFetch(tXf,ivec2(3,row),0).yzw); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`;
const ROCK_FS = /* glsl */ `
in vec3 vR,vW,vN,vC; in float vE; flat in float vT; flat in vec4 vF;
${ROCK_SURF}
void main(){
  vec3 V=normalize(cameraPosition-vW), gN=normalize(vN); Surf s; s.N=gN; s.ao=1.; s.wrap=0.; s.trans=vec3(0.); s.emit=vec3(0.); s.rough=.8; s.f0=.04; s.alb=vec3(.5);
  bool solid=uLayer<0.; float free=solid?0.:step(.001,vF.x);
  float gap=min(aoAt(vW),1.); float h=smoothstep(0.,.35*uRad,vW.y-uHit.y*0.);
  // 角のまるみ：切り口のふちに近いほど、かけら全体の丸い向きへ寄せる
  float w=.05*uRad, bev=1.-smoothstep(0.,w,vE+nz(vR*.9/uRad).a*w*.45); if(free<.5) bev=0.;
  s.N=normalize(mix(s.N,normalize(vC),bev*.72)); vec3 bN=s.N;
  if(vT<.5) outer(vR,vW,vE,1.,s); else inner(vR,vE,vT,s,V);
  if(bev>0.){ s.alb=mix(s.alb,s.alb*1.25+.03,bev*.6); }
  // 地面に近い所は暗く（まわりにさえぎられる光）
  s.ao*=mix(.42,1.,smoothstep(-.05,.5*uRad+.12,vW.y-vF.w+max(s.N.y,0.)*.25));
  // ひびからもれる光
  if(uCrack.x>0.){
    float rr=distance(vR,uHit.xyz)+nz(vR*.5/uRad).a*.12*uRad, on=smoothstep(uHit.w,uHit.w-.22*uRad,rr); float ww=uCrack.x*(.75+.6*nz(vR*2.1/uRad).a)*on;
    float ln=1.-smoothstep(ww*.35,ww+.0005,vE); float halo=exp(-vE/(.0001+uCrack.x*2.4))*on;
    if(vT<.5){ s.alb=mix(s.alb,uGlow,ln*.8); s.emit+=uGlow*(ln*3.4+halo*.55)*uCrack.y; }
  }
  s.emit+=uGlow*vF.x*step(.5,vT)*.9*smoothstep(.0,1.,vF.x);
  oC=vec4(fogged(shade(s,vW,V,normalize(mix(gN,bN,bev))),vW),1.);
}`;

export function rockMaterial(look) {
  const V = (a) => ({ value: new THREE.Vector3(...a) });
  return mat({
    uniforms: { tOct: { value: octTex }, uBase: { value: 0 }, uLayer: { value: -1 }, uPal: { value: 0 }, uRad: { value: 1 }, uKind: { value: look.kind }, uSc: V([1, 1, 1]), uOff: V([0, 0, 0]), uRA: V(look.a), uRB: V(look.b), uRC: V(look.c), uGlow: V([1, 0.7, 0.4]), uHit: { value: new THREE.Vector4(0, 0, 0, 0) }, uCrack: { value: new THREE.Vector2(0, 1) } },
    vs: ROCK_VS, fs: ROCK_FS,
  });
}
export const rockDepth = (u) => depthMat(`${XF} uniform float uBase; in vec4 aId; void main(){ int row=int(uBase+aId.x+.5); vec4 a=texelFetch(tXf,ivec2(0,row),0), q=texelFetch(tXf,ivec2(1,row),0), c=texelFetch(tXf,ivec2(2,row),0); gl_Position=projectionMatrix*viewMatrix*vec4(a.xyz+qrot(q,(position-c.xyz)*a.w),1.); }`, { uBase: u.uBase });

// 動かない大岩（谷のかべ・門の石）。同じ岩の計算を、世界の座標で使う
export function staticRockMaterial(look, scale = 1.6) {
  const V = (a) => ({ value: new THREE.Vector3(...a) });
  return mat({
    uniforms: { tOct: { value: octTex }, uLayer: { value: -1 }, uPal: { value: 0 }, uRad: { value: scale }, uKind: { value: look.kind }, uSc: V([1, 1, 1]), uOff: V([0.31, 0.77, 0.13]), uRA: V(look.a), uRB: V(look.b), uRC: V(look.c), uGlow: V([0, 0, 0]), uHit: { value: new THREE.Vector4() }, uCrack: { value: new THREE.Vector2() } },
    vs: 'in float aAO; out vec3 vW,vN; out float vA; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=mat3(modelMatrix)*normal; vA=aAO; gl_Position=projectionMatrix*viewMatrix*w; }',
    fs: `in vec3 vW,vN; in float vA; ${ROCK_SURF}
    void main(){ vec3 V=normalize(cameraPosition-vW), gN=normalize(vN); Surf s; s.N=gN; s.ao=1.; s.wrap=0.; s.trans=vec3(0.); s.emit=vec3(0.); s.rough=.85; s.f0=.03; s.alb=vec3(.5);
      outer(vW,vW,1.,1.,s); s.ao*=vA*mix(1.,aoAt(vW),smoothstep(.6,.0,abs(gN.y-1.))); oC=vec4(fogged(shade(s,vW,V,gN),vW),1.); }`,
  });
}
export const staticDepth = (side) => depthMat('void main(){ gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }', {}, side);

// ---- 水晶（空洞の内側に生えるもの・ほらあなの壁のもの）
export function crystalGeometry(tip = 0.32) {
  const p = [], n = [], h = [], ring = (r, y, t) => Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * 6.283185 + t; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
  const A = ring(0.86, 0, 0), B = ring(1, 1 - tip, 0.0), T = [0.12, 1, 0.06];
  const face = (...v) => { const [a, b, c] = v, u = b.map((q, i) => q - a[i]), w = c.map((q, i) => q - a[i]); const m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...m) || 1; for (let i = 1; i < v.length - 1; i++) for (const q of [v[0], v[i], v[i + 1]]) { p.push(...q); n.push(m[0] / l, m[1] / l, m[2] / l); h.push(q[1]); } };
  for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; face(A[i], B[i], B[j], A[j]); face(B[i], T, B[j]); }
  return { p: new Float32Array(p), n: new Float32Array(n) };
}
const CRY_FS = /* glsl */ `
in vec3 vW,vN,vL; in vec3 vCol; in float vG;
void main(){
  vec3 V=normalize(cameraPosition-vW), N=normalize(vN); vec4 a=nz(vL*vec3(.22,.05,.22)+vCol*3.); N=bump(N,a.xyz,.1);
  float h=vL.y; vec3 base=vCol, tint=mix(vec3(dot(base,vec3(.33))*1.5+.12),base,smoothstep(-.05,.75,h));
  vec3 sun=sunAt(vW,N); float nl=sat(dot(N,uSun)*.6+.4);
  vec3 R=reflect(-V,N), T=refract(-V,N,.68); float F=.05+.95*pow(1.-sat(dot(N,V)),5.);
  vec3 bent=envAt(normalize(T+vec3(0.,.15,0.)),.35);
  float facet=pow(sat(dot(N,normalize(uSun+V))),90.)*7.;
  vec3 c=tint*(sun*nl*.34+ambient(N)*.62+bent*.5)*mix(.55,1.05,h)+envAt(R,.08)*F+sun*facet*.35+sun*tint*pow(sat(dot(-V,uSun)),4.)*.5;
  c+=tint*vG*(.6+1.2*h);
  for(int i=0;i<4;i++){ vec3 l=uPt[i].xyz-vW; float q=dot(l,l); l*=inversesqrt(q); c+=uPtC[i]/(q+uPt[i].w)*tint*(sat(dot(N,l)*.5+.5)*.3+pow(sat(dot(N,normalize(l+V))),80.)*1.5); }
  oC=vec4(fogged(c,vW),1.);
}`;
// 破片にくっついて動く水晶
export function druseMaterial(u) {
  return mat({
    uniforms: { uBase: u.uBase, uGlowC: { value: 0 } },
    vs: `${XF} uniform float uBase,uGlowC; in vec3 iPos,iDir,iCol; in vec4 iS; out vec3 vW,vN,vL,vCol; out float vG;
    void main(){ int row=int(uBase+iS.x+.5); vec4 a=texelFetch(tXf,ivec2(0,row),0), q=texelFetch(tXf,ivec2(1,row),0), c=texelFetch(tXf,ivec2(2,row),0);
      vec3 y=iDir, x=normalize(cross(abs(y.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),y)), z=cross(x,y); float s=sin(iS.w),k=cos(iS.w); vec3 X=x*k+z*s, Z=z*k-x*s;
      vec3 l=iPos+(X*position.x+Z*position.z)*iS.y+y*(position.y*iS.z-.12*iS.z); vL=position; vCol=iCol; vG=c.w*.5+uGlowC; vN=qrot(q,normalize(X*normal.x*iS.z+Z*normal.z*iS.z+y*normal.y*iS.y));
      vW=a.xyz+qrot(q,(l-c.xyz)*a.w); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
    fs: CRY_FS,
  });
}
// 壁や床に生えた、動かない水晶（iG = 目ざめの明るさ）
const WCRY = `in vec3 iPos,iDir,iCol; in vec4 iS; out vec3 vW,vN,vL,vCol; out float vG; uniform vec4 uWake;
    void main(){ vec3 y=iDir, x=normalize(cross(abs(y.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),y)), z=cross(x,y); float s=sin(iS.w),k=cos(iS.w); vec3 X=x*k+z*s, Z=z*k-x*s;
      float d=distance(iPos,uWake.xyz), wk=smoothstep(uWake.w,uWake.w-2.5,d), pul=exp(-abs(uWake.w-1.2-d)*1.1)*step(.01,uWake.w); float g=mix(.55,1.,iS.x)*(1.+pul*.1);
      vW=iPos+((X*position.x+Z*position.z)*iS.y+y*position.y*iS.z)*g; vL=position; vCol=iCol; vG=wk*.16+pul*1.1; vN=normalize(X*normal.x*iS.z+Z*normal.z*iS.z+y*normal.y*iS.y); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`;
export const wallCrystalMaterial = () => mat({ uniforms: { uWake: { value: new THREE.Vector4(0, 0, 0, 0) } }, vs: WCRY, fs: CRY_FS });
export const wallCrystalDepth = (u) => depthMat(WCRY, u, THREE.FrontSide, 'in vec3 vW,vN,vL,vCol; in float vG; void main(){}');
export function instanced(base, attrs, count) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(base.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(base.n, 3));
  if (base.i) g.setIndex(new THREE.BufferAttribute(base.i, 1));
  for (const k in attrs) g.setAttribute(k, new THREE.InstancedBufferAttribute(attrs[k][0], attrs[k][1]));
  g.instanceCount = count; return g;
}
