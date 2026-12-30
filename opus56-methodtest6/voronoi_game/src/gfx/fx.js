// 粉・きらめき・光の輪・軌跡・花びら。煙・火・火花は使わない（WORLDVIEW 第4節）
// CPU は「生まれた粒の行」を書くだけ。動きは全部、頂点シェーダが生まれた時刻と初速から計算する
import * as THREE from 'three';
import { mat } from './shared.js';
import { oklch } from './color.js';
import { rng } from '../core/rng.js';

// 輪番の置き場。parts に分けて、軌跡がきらめきを追い出さないようにする
class Pool {
  constructor(stride, parts) {
    this.n = parts.reduce((a, b) => a + b, 0); this.stride = stride; this.arr = new Float32Array(this.n * stride);
    this.buf = new THREE.InstancedInterleavedBuffer(this.arr, stride, 1); this.buf.setUsage(THREE.DynamicDrawUsage);
    let o = 0; this.parts = parts.map((n) => { const p = { o, n, head: 0, sent: 0, r: [{ start: 0, count: 0 }, { start: 0, count: 0 }] }; o += n; return p; });
    this.buf.onUpload(() => { for (const p of this.parts) p.sent = p.head; });
    this.until = -1; for (let i = 0; i < this.n; i++) this.arr[i * stride + 3] = -1e6;
  }
  row(k, t, life) { const p = this.parts[k], i = p.o + (p.head++ % p.n); if (t + life > this.until) this.until = t + life; return i * this.stride; }
  // 書いた行だけを次の描画で送る
  mark() {
    const R = this.buf.updateRanges, s = this.stride; R.length = 0;
    for (const p of this.parts) {
      const c = p.head - p.sent; if (c <= 0) continue;
      if (c >= p.n) { p.r[0].start = p.o * s; p.r[0].count = p.n * s; R.push(p.r[0]); continue; }
      const a = p.sent % p.n, e = Math.min(c, p.n - a); p.r[0].start = (p.o + a) * s; p.r[0].count = e * s; R.push(p.r[0]);
      if (c > e) { p.r[1].start = p.o * s; p.r[1].count = (c - e) * s; R.push(p.r[1]); }
    }
    if (R.length) this.buf.needsUpdate = true;
  }
  attrs(g, names) { names.forEach((nm, i) => g.setAttribute(nm, new THREE.InterleavedBufferAttribute(this.buf, 4, i * 4))); g.instanceCount = this.n; return g; }
}

const HEAD = /* glsl */ `uniform float uT; uniform vec3 uSun,uSunCol,uAmb[6]; uniform float uCave; uniform vec4 uFog;
float h1(float n){ return fract(sin(n*12.9898)*43758.5453); }
vec3 qrot(vec4 q, vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
vec4 aq(vec3 a,float t){ return vec4(a*sin(t*.5),cos(t*.5)); }
float near(float d){ return smoothstep(.22,.95,d); }
#define DEAD {gl_Position=vec4(2.,2.,2.,1.); return;}
`;
const G = 6.8; // 乾いた木の実の軽さ。本物の重力より少しゆっくり

// ---- かけらの粒：8面のひしゃげた形。2回だけはねて、すっと小さくなる
const CHIP_VS = `${HEAD}
in vec4 iA,iB,iC,iD,iE; in vec3 aTri; out vec3 vW,vN; flat out vec3 vC;
vec3 K(int i){ vec3 p=i==0?vec3(1.,0.,0.):i==1?vec3(-1.,0.,0.):i==2?vec3(0.,.8,0.):i==3?vec3(0.,-.8,0.):i==4?vec3(0.,0.,1.):vec3(0.,0.,-1.);
  float s=iE.w+float(i)*3.7; p=p*mix(.45,1.25,h1(s))+(vec3(h1(s+1.),h1(s+2.),h1(s+3.))-.5)*.62; return p*vec3(1.,mix(.5,1.,h1(iE.w+31.)),mix(.55,1.,h1(iE.w+37.))); }
void main(){ float a=uT-iA.w; if(a<0.||a>iB.w) DEAD
  float t1=iD.x,t2=iD.y,e=.38; vec3 p=iA.xyz; vec2 vh=iB.xz; float r=iC.w*.42, spin=(5.+9.*h1(iE.w+5.)), ang;
  if(a<t1){ p.xz+=vh*a; p.y+=iB.y*a-${(G / 2).toFixed(2)}*a*a; ang=spin*a; }
  else if(a<t2){ float q=a-t1; float vy=.5*${G.toFixed(2)}*(t2-t1); p.xz+=vh*(t1+q*.5); p.y=mix(iD.z,iD.w,q/(t2-t1))+r+vy*q-${(G / 2).toFixed(2)}*q*q; ang=spin*(t1+q*.55); }
  else { float q=a-t2, s=(1.-exp(-7.*q))/7.; p.xz+=vh*(t1+(t2-t1)*.5+s*.22); p.y=iD.w+r; ang=spin*(t1+(t2-t1)*.55+s*.4); }
  vec3 ax=normalize(vec3(h1(iE.w+11.),h1(iE.w+12.),h1(iE.w+13.))-.5+vec3(.001)); vec4 Q=aq(ax,ang+iE.w);
  float sz=iC.w*.5*smoothstep(0.,.05,a)*smoothstep(iB.w,iB.w-.28,a)*smoothstep(.2,.6,distance(p,cameraPosition));
  vec3 k0=K(int(aTri.x)),k1=K(int(aTri.y)),k2=K(int(aTri.z)); vec3 n=normalize(cross(k1-k0,k2-k0)); if(dot(n,k0+k1+k2)<0.) n=-n;
  vN=qrot(Q,n); vW=p+qrot(Q,k0)*sz; float f=h1(iE.w+aTri.x*1.3+aTri.y*2.1+aTri.z*3.3); vC=mix(iC.rgb,iE.rgb,step(.72,f))*mix(.86,1.12,h1(iE.w+f*9.));
  gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`;
const CHIP_FS = `in vec3 vW,vN; flat in vec3 vC; void main(){ vec3 V=normalize(cameraPosition-vW), N=normalize(vN); Surf s; vec4 z=nz(vW*9.); s.N=bump(N,z.xyz,.25); s.alb=vC*(1.+.25*z.a); s.rough=.62; s.f0=.045; s.ao=aoAt(vW); s.wrap=.45; s.trans=vC*.9; s.emit=vec3(0.); oC=vec4(fogged(shade(s,vW,V,N),vW),1.); }`;

// ---- 花びら状の粒：うすくて日が透ける。ふわっと上がり、くるくる落ちて地面に寝る
const PETAL_VS = `${HEAD}
in vec4 iA,iB,iC,iD; out vec3 vW,vN; out vec2 vU; flat out vec3 vC;
void main(){ float a=uT-iA.w; if(a<0.||a>iB.w) DEAD
  float s=iD.x, k=1.9, e=(1.-exp(-k*a))/k, fall=mix(.34,.62,h1(s+1.)); vec3 p=iA.xyz+iB.xyz*e; p.y-=fall*(a-e);
  float fl=(2.2+2.*h1(s+2.)), am=.16*smoothstep(.3,1.4,a); vec2 fd=vec2(cos(s*7.),sin(s*7.)); p.xz+=fd*sin(a*fl+s)*am; p.y+=abs(cos(a*fl+s))*am*.22;
  float gap=p.y-iD.y, lay=smoothstep(.16,.01,gap); p.y=max(p.y,iD.y+.012);
  float tw=mix(a,min(a,iD.z),step(iD.z,a)); vec4 q1=aq(vec3(0.,1.,0.),s*6.+tw*(1.4+2.5*h1(s+3.))), q2=aq(vec3(fd.y,0.,-fd.x),mix(sin(a*fl+s+1.2)*1.15+tw*(1.5+3.*h1(s+4.)),0.,lay));
  float sz=iC.w*smoothstep(0.,.12,a)*smoothstep(iB.w,iB.w-.6,a)*smoothstep(.25,.8,distance(p,cameraPosition));
  float cup=mix(.5,.22,lay); vec3 l=vec3(position.x*.62,cup*(position.x*position.x*.5+position.z*position.z*.42)-.05,position.z), n=normalize(vec3(-cup*position.x*1.2,1.,-cup*position.z*.84));
  vW=p+qrot(q1,qrot(q2,l))*sz; vN=qrot(q1,qrot(q2,n)); vU=position.xz; vC=iC.rgb; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`;
const PETAL_FS = `in vec3 vW,vN; in vec2 vU; flat in vec3 vC; void main(){ vec3 V=normalize(cameraPosition-vW), N=normalize(vN); if(dot(N,V)<0.) N=-N;
  float vein=.5+.5*cos(vU.x*26.+vU.y*2.), th=sat(1.-length(vU)*.75); Surf s; s.N=N; s.alb=mix(vC,vC*.55+.42*{oklch(.95,.02,80)},.22+.18*vein*th+.2*(1.-th)); s.rough=.34; s.f0=.04; s.ao=1.; s.wrap=.35; s.emit=vec3(0.);
  float back=sat(-dot(N,uSun)); s.trans=vC*.8; vec3 c=shade(s,vW,V,N); c+=uSunCol*vC*back*.2*(1.-uCave*.5); oC=vec4(fogged(c,vW),1.); }`;

// ---- 明るい粉：日を受けた桃色・乳白。球のような丸みで光を受け、こまかい粒になってほどける
const PUFF_VS = `${HEAD}
in vec4 iA,iB,iC,iD; out vec2 vU; out vec3 vW; flat out vec4 vC; flat out vec3 vS; flat out vec3 vR,vF,vUp;
void main(){ float a=uT-iA.w; if(a<0.||a>iB.w) DEAD
  float k=a/iB.w, e=(1.-exp(-4.5*a))/4.5; vec3 p=iA.xyz+iB.xyz*e+vec3(0.,.05*a,0.); float R=iC.w*mix(.42,1.,1.-pow(1.-k,2.6));
  vR=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]); vUp=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); vF=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
  vU=position.xy; vW=p+(vR*position.x+vUp*position.y)*R; float d=distance(p,cameraPosition);
  vC=vec4(iC.rgb,smoothstep(0.,.06,a)*pow(1.-k,1.5)*iD.z*near(d)); vS=vec3(iD.x,iD.y,k); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`;
const PUFF_FS = `in vec2 vU; in vec3 vW; flat in vec4 vC; flat in vec3 vS; flat in vec3 vR,vF,vUp;
void main(){ float r2=dot(vU,vU); if(r2>1.) discard; vec4 a=nz(vec3(vU*.17+vS.x,vS.x*3.1+vS.z*.12)), b=nz(vec3(vU*.55+vS.x*1.7,vS.x+vS.z*.2));
  float d=1.-r2+a.a*.75+b.a*.35-vS.z*.55; d=smoothstep(.12,1.25,d)*(1.-r2)*(1.-r2);
  vec3 n=normalize(vR*(vU.x+a.x*.5)+vUp*(vU.y+a.y*.5)+vF*sqrt(max(1.-r2,.05)));
  float gr=texture(tCell,vec3(vU*.62+vS.x*2.3,vS.x*5.+vS.z*.05)).r; float grain=smoothstep(.2,.06,gr)*smoothstep(1.,.3,r2);
  float al=(d*.52+grain*.34)*vC.a*smoothstep(-.02,.16,vW.y-vS.y);
  float lit=mix(1.,.55,uCave); vec3 V=normalize(cameraPosition-vW); float ph=.22+.5*pow(sat(dot(-V,uSun)*.5+.5),3.);
  vec3 c=vC.rgb*(uSunCol*lit*(sat(dot(n,uSun)*.5+.5)*.24+ph*.24)+ambient(n)*.8)*(1.+grain*.7);
  oC=vec4(fogged(c,vW)*al,al); }`;

// ---- 光（加算）：0 きらめき・1 軌跡の帯・2 光のにじみ を、1回の描画でまとめて
const LIGHT_VS = `${HEAD}
in vec4 iA,iB,iC,iD; out vec2 vU; flat out vec4 vC; out float vB; flat out vec3 vP;
void main(){ float a=uT-iA.w, ty=iD.x; vec3 cam=cameraPosition; vP=vec3(ty,iD.y,0.);
  vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), Up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
  if(ty<.5){ if(a<0.||a>iB.w) DEAD
    float k=a/iB.w, e=(1.-exp(-3.*a))/3.; vec3 p=iA.xyz+iB.xyz*e-vec3(0.,.05*a*a,0.); float d=distance(p,cam);
    float x=(k-iD.z)/.085, y=(k-iD.w)/.06, b=exp(-x*x)+(iD.w>0.?.6*exp(-y*y):0.); b+=.05*smoothstep(0.,.1,k)*smoothstep(1.,.8,k);
    float s=max(iC.w,d*.016)*(.55+.45*min(b,1.)); vP.z=d*1.6/(s*900.); vB=b*near(d)*min(1.,iC.w/(d*.016)*1.4);
    p+=(cam-p)/d*min(.05,d*.2); vU=position.xy; vC=iC; gl_Position=projectionMatrix*viewMatrix*vec4(p+(R*position.x+Up*position.y)*s,1.); return; }
  if(ty<1.5){ if(uT-iD.w>iB.w) DEAD
    float g=uT-(position.x<0.?iA.w:iD.w), k=clamp(1.-g/iB.w,0.,1.); vec3 p=position.x<0.?iA.xyz:iB.xyz, v=iB.xyz-iA.xyz, w=cam-p; float d=length(w); vec3 sd=cross(v,w); sd*=1./max(length(sd),1e-5);
    vB=k*k*near(d); vU=vec2(0.,position.y); vC=iC; gl_Position=projectionMatrix*viewMatrix*vec4(p+sd*position.y*max(iC.w,d*.004)*(.25+.75*k),1.); return; }
  if(a<0.||a>iB.w) DEAD
  float k=a/iB.w; vec3 w=cam-iA.xyz; float d=length(w), pull=min(iC.w*.75,d*.45); vec3 p=iA.xyz+w/d*pull; float s=iC.w*(.62+.38*(1.-pow(1.-k,3.)))*(d-pull)/d;
  vB=smoothstep(0.,.14,k)*pow(1.-k,1.7)*near(d-pull*.6); vU=position.xy; vC=iC; gl_Position=projectionMatrix*viewMatrix*vec4(p+(R*position.x+Up*position.y)*s,1.); }`;
const LIGHT_FS = `in vec2 vU; flat in vec4 vC; in float vB; flat in vec3 vP;
float hh(float n){ return fract(sin(n*12.9898)*43758.5453); }
void main(){ float r=length(vU); vec3 c=vec3(0.);
  if(vP.x<.5){ if(r>1.) discard; float win=(1.-r*r); win*=win; float w0=.013, w=max(w0,vP.z*.8);
    float core=.0045/(r*r+.0022+vP.z*vP.z*.35); vec3 ray=vec3(0.);
    for(int i=0;i<3;i++){ float fi=float(i), an=vP.y*6.283+fi*1.0472+.12*(hh(vP.y*7.+fi)-.5), L=mix(.38,1.,hh(vP.y*13.+fi*2.)); if(i==0) L=1.;
      vec2 q=vec2(cos(an)*vU.x+sin(an)*vU.y,cos(an)*vU.y-sin(an)*vU.x); float al=abs(q.x)/L; float I=exp(-q.y*q.y/(w*w))*(w0/w)*smoothstep(1.,.15,al)/(1.+al*al*22.);
      ray+=I*(1.+.55*al*cos(abs(q.x)*19.+vec3(0.,2.1,4.2))); }
    c=(mix(vC.rgb,vec3(1.,.96,.88)*max(vC.r,max(vC.g,vC.b)),.28)*core*win+mix(vC.rgb,vec3(1.,.96,.88),.3)*ray*2.2*win)*vB*6.; }
  else if(vP.x<1.5){ float y=vU.y*vU.y; c=vC.rgb*(exp(-y*4.5)*(1.-y)*.55+exp(-y*70.)*1.1)*vB; }
  else { if(r>1.) discard; float an=atan(vU.y,vU.x); float sh=.86+.14*sin(an*5.+vP.y*9.)*sin(an*3.-vP.y*4.); float q=1.-r*r; c=vC.rgb*exp(-r*r*3.4*(2.-sh))*q*vB; }
  oC=vec4(c,0.); }`;

// ---- うすい光の輪：地面の起伏にそって広がる。高さは生まれた時に地面から写し取る
const RA = 48, RR = 10, RN = 6;
const RING_VS = `${HEAD}
in vec4 iA,iB,iC,iD; uniform highp sampler2D tH; out vec3 vW; out vec2 vU; flat out vec4 vC;
float H(int a,int r){ return texelFetch(tH,ivec2(a%${RA},int(iD.y)*${RR}+min(r,${RR - 1})),0).r; }
void main(){ float a=uT-iA.w; if(a<0.||a>iB.w) DEAD
  float k=a/iB.w, R=iC.w*mix(.12,1.,1.-pow(1.-k,2.4)), wd=iC.w*mix(.16,.3,k), rr=max(R-wd*(1.-position.y),0.); float an=position.x*6.2831853; vec3 p;
  if(iD.x>.5){ float q=min(rr/iC.w,1.)*${(RR - 1).toFixed(1)}; int i=int(q); float aa=position.x*${RA}.; int j=int(aa); float fa=aa-float(j); p=iA.xyz+vec3(cos(an)*rr,0.,sin(an)*rr); p.y=mix(mix(H(j,i),H(j+1,i),fa),mix(H(j,i+1),H(j+1,i+1),fa),fract(q))+.028; }
  else { vec3 n=iB.xyz, x=normalize(cross(abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),n)), z=cross(n,x); p=iA.xyz+(x*cos(an)+z*sin(an))*rr+n*.03; }
  float d=distance(p,cameraPosition); vU=vec2(position.x,position.y); vC=vec4(iC.rgb,smoothstep(0.,.08,k)*pow(1.-k,1.5)*near(d)); vW=p; p+=(cameraPosition-p)/d*.02; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
const RING_FS = `in vec3 vW; in vec2 vU; flat in vec4 vC;
void main(){ float v=vU.y, e=(v-.84)/.075, w=nz(vW*.7).a; float edge=exp(-e*e)*(.8+.5*w), in_=pow(v,3.)*smoothstep(1.,.8,v)*.42; float g=(edge+in_)*vC.a; oC=vec4(vC.rgb*g*1.15,g*.16); }`;

const quad = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
const chipGeo = () => { // 8面×3頂点。各頂点が自分の面の3つの角の番号を知っている
  const F = [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [4, 3, 0], [1, 3, 4], [5, 3, 1], [0, 3, 5]], t = [], g = new THREE.InstancedBufferGeometry();
  for (const [a, b, c] of F) t.push(a, b, c, b, c, a, c, a, b); g.setAttribute('aTri', new THREE.BufferAttribute(new Float32Array(t), 3)); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(72), 3)); return g;
};
const petalGeo = () => { // 先がすこし細い、ゆがんだ楕円
  const Z = [[-1, 0.1], [-0.55, 0.72], [0.15, 1], [0.72, 0.74], [1, 0.22]], p = [], I = [], g = new THREE.InstancedBufferGeometry();
  Z.forEach(([z, w], i) => { p.push(-w, 0, z, w * 0.06, 0, z * 1.03, w * 0.94, 0, z - 0.04); if (i) for (let k = 0; k < 2; k++) { const a = i * 3 + k; I.push(a - 3, a, a - 2, a - 2, a, a + 1); } });
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setIndex(I); return g;
};
const ringGeo = () => { const p = [], I = [], g = new THREE.InstancedBufferGeometry(), V = [0, 0.5, 0.78, 1], m = V.length; for (let i = 0; i <= RA; i++) for (const v of V) p.push(i / RA, v, 0); for (let i = 0; i < RA; i++) for (let k = 0; k < m - 1; k++) { const a = i * m + k; I.push(a, a + 1, a + m, a + m, a + 1, a + m + 1); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setIndex(I); return g; };

const PEACH = oklch(0.9, 0.05, 48), CREAM = oklch(0.94, 0.03, 82), STONE = oklch(0.74, 0.06, 68), INNER = oklch(0.84, 0.07, 25), WARM = oklch(0.92, 0.06, 80), UP = [0, 1, 0], NONE = {};
const GEMS = [[0.62, 0.21, 18], [0.76, 0.16, 68], [0.68, 0.15, 158], [0.62, 0.16, 252], [0.6, 0.19, 305], [0.72, 0.17, 350]].map((c) => oklch(...c));
const isList = (c) => Array.isArray(c) && Array.isArray(c[0]);

export function createFx(ctx) {
  const f = rng(90210), group = new THREE.Group(); group.name = 'fx'; const uT = { value: 0 }; let now = 0;
  const chipP = new Pool(20, [240]), petalP = new Pool(16, [220]), puffP = new Pool(16, [96]), lightP = new Pool(16, [360, 480, 24]), ringP = new Pool(16, [RN]);
  const hData = new Float32Array(RA * RR * RN), tH = new THREE.DataTexture(hData, RA, RR * RN, THREE.RedFormat, THREE.FloatType); tH.minFilter = tH.magFilter = THREE.NearestFilter; tH.needsUpdate = true;
  const PRE = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
  const add = (name, pool, geo, names, o, order) => { const m = new THREE.Mesh(pool.attrs(geo, names), mat({ ...o, uniforms: { uT, ...(o.uniforms || {}) } })); m.frustumCulled = false; m.visible = false; m.name = name; m.renderOrder = order; m.matrixAutoUpdate = false; group.add(m); return { m, pool }; };
  const N4 = ['iA', 'iB', 'iC', 'iD'];
  const L = [
    add('fx-chips', chipP, chipGeo(), [...N4, 'iE'], { vs: CHIP_VS, fs: CHIP_FS, side: THREE.DoubleSide }, 1),
    add('fx-petals', petalP, petalGeo(), N4, { vs: PETAL_VS, fs: PETAL_FS, side: THREE.DoubleSide }, 1),
    add('fx-ring', ringP, ringGeo(), N4, { vs: RING_VS, fs: RING_FS, uniforms: { tH: { value: tH } }, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6, ...PRE }, 20),
    add('fx-puff', puffP, quad(), N4, { vs: PUFF_VS, fs: PUFF_FS, ...PRE }, 21),
    add('fx-light', lightP, quad(), N4, { vs: LIGHT_VS, fs: LIGHT_FS, ...PRE, blendDst: THREE.OneFactor, side: THREE.DoubleSide }, 22),
  ];
  const show = (i) => { const l = L[i]; l.pool.mark(); l.m.visible = true; };
  const gh = (x, z) => ctx.ground.h(x, z);
  // 画面（カメラ）へ向かう速さだけを弱める。顔へ飛んでこないように
  const v = [0, 0, 0], away = (x, y, z) => { const c = ctx.cam?.position; if (!c) return; let a = c.x - x, b = c.y - y, e = c.z - z; const l = Math.hypot(a, b, e) || 1; a /= l; b /= l; e /= l; const d = v[0] * a + v[1] * b + v[2] * e; if (d > 0) { const k = d * 0.75; v[0] -= a * k; v[1] -= b * k * 0.4; v[2] -= e * k; } };
  const rnd = (k) => { const z = f() * 2 - 1, a = f() * 6.2832, r = Math.sqrt(1 - z * z) * k; v[0] = Math.cos(a) * r; v[1] = z * k; v[2] = Math.sin(a) * r; };
  const grain = (x, y, z, c, size, life, vx, vy, vz, two, gain) => {
    const A = lightP.arr, i = lightP.row(0, now, life); A[i] = x; A[i + 1] = y; A[i + 2] = z; A[i + 3] = now; A[i + 4] = vx; A[i + 5] = vy; A[i + 6] = vz; A[i + 7] = life; A[i + 8] = c[0] * gain; A[i + 9] = c[1] * gain; A[i + 10] = c[2] * gain; A[i + 11] = size; A[i + 12] = 0; A[i + 13] = f();
    A[i + 14] = two ? 0.14 + f() * 0.3 : 0.2 + f() * 0.55; A[i + 15] = two ? 0.58 + f() * 0.3 : -1;
  };
  // 軌跡：呼ぶ側は毎フレーム位置を渡すだけ。前の位置は、色と近さで見つける
  const heads = Array.from({ length: 32 }, () => ({ x: 0, y: 0, z: 0, t: -9, r: 0, g: 0, b: 0, acc: 0 }));
  const api = {
    group,
    chips(x, y, z, o = NONE) {
      const c = o.color || STONE, two = isList(c), ca = two ? c[0] : c, cb = o.color2 || (two ? c[1] : INNER), n = Math.min(o.n ?? 16, 80), sp = o.speed ?? 1.6, d = o.dir || UP, A = chipP.arr;
      for (let q = 0; q < n; q++) {
        rnd(0.75); const s = sp * (0.45 + f() * 0.7); v[0] = (v[0] + d[0] * 0.7) * s; v[1] = (Math.abs(v[1]) * 0.7 + d[1] * 0.6 + 0.35) * s; v[2] = (v[2] + d[2] * 0.7) * s; away(x, y, z);
        const size = (o.size ?? 0.05) * (0.45 + f() * f() * 1.3), r = size * 0.42, px = x + v[0] * 0.03, pz = z + v[2] * 0.03; let py = y, t1 = 0.4, g1 = gh(px, pz); if (py < g1 + r) py = g1 + r;
        for (let k = 0; k < 3; k++) { g1 = gh(px + v[0] * t1, pz + v[2] * t1); t1 = (v[1] + Math.sqrt(Math.max(0, v[1] * v[1] + 2 * G * (py - g1 - r)))) / G; }
        const vy = 0.38 * Math.max(0.2, G * t1 - v[1]), t2 = t1 + (2 * vy) / G, w = t1 + (t2 - t1) * 0.5, g2 = gh(px + v[0] * w, pz + v[2] * w), life = t2 + 0.25 + f() * 0.6;
        const i = chipP.row(0, now, life), a = f() < 0.42 ? cb : ca, b = a === ca ? cb : ca;
        A[i] = px; A[i + 1] = py; A[i + 2] = pz; A[i + 3] = now; A[i + 4] = v[0]; A[i + 5] = v[1]; A[i + 6] = v[2]; A[i + 7] = life; A[i + 8] = a[0]; A[i + 9] = a[1]; A[i + 10] = a[2]; A[i + 11] = size; A[i + 12] = t1; A[i + 13] = t2; A[i + 14] = g1; A[i + 15] = g2; A[i + 16] = b[0]; A[i + 17] = b[1]; A[i + 18] = b[2]; A[i + 19] = f() * 60;
      }
      show(0);
    },
    puff(x, y, z, o = NONE) {
      const n = Math.min(o.n ?? 7, 24), c = o.color, size = o.size ?? 0.34, A = puffP.arr;
      for (let q = 0; q < n; q++) {
        rnd(1); const s = size * (0.9 + f() * 1.6), life = 0.55 + f() * 0.4, w = c || (f() < 0.5 ? PEACH : CREAM), i = puffP.row(0, now, life), px = x + v[0] * size * 0.45, py = y + v[1] * size * 0.3, pz = z + v[2] * size * 0.45;
        v[0] *= s * 2.2; v[1] = (Math.abs(v[1]) * 0.8 + 0.25) * s * 1.7; v[2] *= s * 2.2; away(x, y, z);
        A[i] = px; A[i + 1] = py; A[i + 2] = pz; A[i + 3] = now; A[i + 4] = v[0]; A[i + 5] = v[1]; A[i + 6] = v[2]; A[i + 7] = life; A[i + 8] = w[0] * 0.75 + 0.22; A[i + 9] = w[1] * 0.75 + 0.2; A[i + 10] = w[2] * 0.75 + 0.18; A[i + 11] = size * (0.7 + f() * 0.6); A[i + 12] = f() * 20; A[i + 13] = gh(px, pz); A[i + 14] = 0.75 + f() * 0.35; A[i + 15] = 0;
      }
      show(3);
    },
    sparkle(x, y, z, o = NONE) {
      const n = Math.min(o.n ?? 10, 80), c = o.color || WARM, two = isList(c), sp = o.spread ?? 0.4, size = o.size ?? 0.13;
      for (let q = 0; q < n; q++) { rnd(1); const r = sp * Math.cbrt(f()), h = f() * f(); grain(x + v[0] * r, Math.max(y + v[1] * r, gh(x + v[0] * r, z + v[2] * r) + 0.02), z + v[2] * r, two ? c[q % c.length] : c, size * (0.45 + 0.95 * h), 0.7 + f() * 0.9, v[0] * sp * 0.35, 0.06 + f() * 0.16, v[2] * sp * 0.35, f() < 0.55, 0.55 + h * 0.7); }
      show(4);
    },
    ring(x, y, z, o = NONE) {
      const c = o.color || WARM, R = o.radius ?? 1.2, n = o.normal || UP, slot = ringP.parts[0].head % RN, life = o.life ?? 0.55 + R * 0.22, i = ringP.row(0, now, life), A = ringP.arr, flat = n[1] > 0.8;
      if (flat) { let k = slot * RR * RA; for (let r = 0; r < RR; r++) for (let a = 0; a < RA; a++) { const q = (a / RA) * 6.2831853, w = (R * r) / (RR - 1); hData[k++] = gh(x + Math.cos(q) * w, z + Math.sin(q) * w); } tH.needsUpdate = true; }
      A[i] = x; A[i + 1] = y; A[i + 2] = z; A[i + 3] = now; A[i + 4] = n[0]; A[i + 5] = n[1]; A[i + 6] = n[2]; A[i + 7] = life; A[i + 8] = c[0]; A[i + 9] = c[1]; A[i + 10] = c[2]; A[i + 11] = R; A[i + 12] = flat ? 1 : 0; A[i + 13] = slot; A[i + 14] = f(); A[i + 15] = 0; show(2);
    },
    trail(x, y, z, color) {
      const c = color || WARM; let b = null, bd = 0.81, old = heads[0];
      for (const h of heads) { if (h.t < old.t) old = h; if (now - h.t > 0.12 || h.r !== c[0] || h.g !== c[1] || h.b !== c[2]) continue; const d = (h.x - x) ** 2 + (h.y - y) ** 2 + (h.z - z) ** 2; if (d < bd) { bd = d; b = h; } }
      if (!b) { b = old; b.x = x; b.y = y; b.z = z; b.t = now; b.r = c[0]; b.g = c[1]; b.b = c[2]; b.acc = 0; return; }
      if (now <= b.t || bd < 1e-6) { b.t = now; return; }
      const life = 0.5, A = lightP.arr, i = lightP.row(1, now, life), len = Math.sqrt(bd); A[i] = b.x; A[i + 1] = b.y; A[i + 2] = b.z; A[i + 3] = b.t; A[i + 4] = x; A[i + 5] = y; A[i + 6] = z; A[i + 7] = life; A[i + 8] = c[0]; A[i + 9] = c[1]; A[i + 10] = c[2]; A[i + 11] = 0.034; A[i + 12] = 1; A[i + 13] = 0; A[i + 14] = 0; A[i + 15] = now;
      b.acc += len; let g = 0; while (b.acc > 0.07 && g++ < 3) { b.acc -= 0.07; const k = f(); rnd(0.03); grain(b.x + (x - b.x) * k + v[0], b.y + (y - b.y) * k + v[1], b.z + (z - b.z) * k + v[2], c, 0.035 + f() * f() * 0.07, 0.45 + f() * 0.55, v[0] * 3, -0.05 - f() * 0.1, v[2] * 3, false, 0.8); }
      if (b.acc > 0.3) b.acc = 0; b.x = x; b.y = y; b.z = z; b.t = now; show(4);
    },
    glowAt(x, y, z, o = NONE) {
      const c = o.color || WARM, life = o.life ?? 0.7, A = lightP.arr, i = lightP.row(2, now, life), m = Math.max(c[0], c[1], c[2], 1e-3), k = (o.gain ?? 0.95) / m;
      A[i] = x; A[i + 1] = y; A[i + 2] = z; A[i + 3] = now; A[i + 4] = A[i + 5] = A[i + 6] = 0; A[i + 7] = life; A[i + 8] = c[0] * k; A[i + 9] = c[1] * k; A[i + 10] = c[2] * k; A[i + 11] = o.size ?? 0.9; A[i + 12] = 2; A[i + 13] = f(); A[i + 14] = A[i + 15] = 0; show(4);
    },
    confettiArc(x, y, z, o = NONE) {
      const cs = o.colors && o.colors.length ? o.colors : GEMS, n = Math.min(o.n ?? 90, 220), A = petalP.arr;
      for (let q = 0; q < n; q++) {
        const a = f() * 6.2832, h = 1.1 + f() * 2.2, up = 3.4 + f() * 3.6; v[0] = Math.cos(a) * h; v[1] = up; v[2] = Math.sin(a) * h; away(x, y, z);
        const ex = x + v[0] / 1.9, ez = z + v[2] / 1.9, g = gh(ex, ez), s = f() * 9, H = y + v[1] / 1.9 - g, land = H / 0.48 + 0.5, life = Math.min(land + 0.8 + f() * 1.2, 7), i = petalP.row(0, now + f() * 0.12, life), c = cs[q % cs.length];
        A[i] = x; A[i + 1] = y; A[i + 2] = z; A[i + 3] = now + f() * 0.12; A[i + 4] = v[0]; A[i + 5] = v[1]; A[i + 6] = v[2]; A[i + 7] = life; A[i + 8] = c[0]; A[i + 9] = c[1]; A[i + 10] = c[2]; A[i + 11] = 0.036 + f() * 0.034; A[i + 12] = s; A[i + 13] = g; A[i + 14] = land; A[i + 15] = 0;
      }
      show(1);
    },
    update(dt, t) { now = t; uT.value = t; for (const l of L) if (l.m.visible && t > l.pool.until) l.m.visible = false; },
    // 一瞬の光と粉は「物」として数えない（意味マップの件数に入らない）
    semantics: () => [],
    stats: () => ({ calls: L.filter((l) => l.m.visible).length, tris: L.reduce((s, l) => s + (l.m.visible ? ((l.m.geometry.index ? l.m.geometry.index.count : l.m.geometry.attributes.position.count) / 3) * l.pool.n : 0), 0), maxTris: L.reduce((s, l) => s + ((l.m.geometry.index ? l.m.geometry.index.count : l.m.geometry.attributes.position.count) / 3) * l.pool.n, 0), grains: L.reduce((s, l) => s + l.pool.n, 0) }),
    warm(on = true) { for (const l of L) l.m.visible = on; }, // 最初の1回の引っかかりを避けるため、読みこみ中に一度描いておく
    dispose() { for (const l of L) { l.m.geometry.dispose(); l.m.material.dispose(); } tH.dispose(); group.removeFromParent(); },
  };
  return api;
}
