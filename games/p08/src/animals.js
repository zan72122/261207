// Harbour cats and gulls. Real behaviour only: walk, sit, wash, stretch, curl up; perch, preen, shuffle, fly.
// One draw per animal. Bind rotations are identity, so the rigs work directly with model-space positions/quaternions.
import * as THREE from 'three';
import { material } from './shared.js';
import { SHADOW_GLSL, SU } from './shadows.js';
import { loadPack } from './meshpack.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), QT = () => new THREE.Quaternion();
const { sin, cos, PI, abs, min, max, hypot, atan2, random, floor, sqrt, exp } = Math;
const cl = (x, a, b) => x < a ? a : x > b ? b : x, sat = x => cl(x, 0, 1), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const wrap = a => { a = (a + PI) % (2 * PI); return a < 0 ? a + PI : a - PI; };
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _m = new THREE.Matrix4(), _q = QT(), _q2 = QT(), _E = new THREE.Euler();

// ------------------------------------------------------------------------------------------------ materials
const VERT = /* glsl */`
#include <skinning_pars_vertex>
in vec4 aReg; in vec4 aX; out vec3 vP,vN,vR,vRN; out vec2 vUv; out vec4 vReg,vX;
void main(){ mat4 sk=skinWeight.x*getBoneMatrix(skinIndex.x)+skinWeight.y*getBoneMatrix(skinIndex.y)+skinWeight.z*getBoneMatrix(skinIndex.z)+skinWeight.w*getBoneMatrix(skinIndex.w);
 vec4 w=modelMatrix*(sk*vec4(position,1.)); vP=w.xyz; vN=normalize(mat3(modelMatrix)*(mat3(sk)*normal)); vR=position; vRN=normal; vUv=uv; vReg=aReg; vX=aX; gl_Position=projectionMatrix*viewMatrix*w; }`;
const COMMON = SHADOW_GLSL + /* glsl */`
in vec3 vP,vN,vR,vRN; in vec2 vUv; in vec4 vReg,vX; uniform float uBaseY,uSeed;
float h31(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float vn(vec3 p){ vec3 i=floor(p),f=p-i; f=f*f*(3.-2.*f); vec2 e=vec2(0,1);
 return mix(mix(mix(h31(i),h31(i+e.yxx),f.x),mix(h31(i+e.xyx),h31(i+e.yyx),f.x),f.y),mix(mix(h31(i+e.xxy),h31(i+e.yxy),f.x),mix(h31(i+e.xyy),h31(i+1.),f.x),f.y),f.z); }
float band(float x,float w){ float a=abs(fract(x)-.5)*2.; float e=fwidth(x)*2.+.10; return smoothstep(1.-w-e,1.-w+e,a); }
vec3 bump(vec3 N,float h,float k){ vec3 dx=dFdx(vP),dy=dFdy(vP); float hx=dFdx(h),hy=dFdy(h); vec3 r1=cross(dy,N),r2=cross(N,dx); float det=dot(dx,r1); vec3 g=(r1*hx+r2*hy)*sign(det); return normalize(abs(det)*N-k*g); }
`;
const CATFRAG = COMMON + /* glsl */`
uniform float uBlink,uMouth; uniform int uCoat;
void main(){ if(vP.y<uClipY) discard; vec3 V=normalize(cameraPosition-vP),n0=normalize(vN); float mt=vReg.x;
 float mv=probeMoon(vP,uBaseY)*dynMoonShadow(vP,n0), sk=probeSky(vP), ls=dynLampShadow(vP,n0);
 float hd=vReg.y,lg=vReg.z,tl=vReg.w; vec3 r=vR; vec3 q=(r-vec3(0,.318,.216))/1.24; float ax=abs(r.x);
 // fur strands: anisotropic noise along the coat, z for body/tail/head, y for the legs
 float px=length(fwidth(r)); float f1=430.; vec3 pz=vec3(r.x*f1,r.y*f1+r.z*120.,r.z*52.), py=vec3(r.x*f1,r.y*60.,r.z*f1); float s=mix(vn(pz),vn(py),lg); float s2=mix(vn(pz*vec3(.33,.33,.6)+7.),vn(py*vec3(.33,.6,.33)+7.),lg); float det=exp(-px*px*f1*f1*.35), det2=exp(-px*px*f1*f1*.04); float st=(s-.5)*det+(s2-.5)*det2*.9;
 float lod=max(det2,.15);
 // coats
 vec3 al; float wob=vn(r*vec3(38.,30.,38.)+uSeed)-.5, w2=vn(r*95.+uSeed)-.5; float edge=st*.012;
 float dors=smoothstep(.185,.262,r.y+edge);           // back vs belly
 if(uCoat==0){ // ginger tabby
  vec3 base=mix(vec3(.58,.30,.12),vec3(.46,.180,.048),dors), dark=vec3(.195,.052,.011), wh=vec3(.72,.64,.54);
  float body=band(r.z*19.+(r.y-.2)*5.5*sign(r.z+.06)*.0+wob*1.15+cos(r.y*28.)*.18,.40)*smoothstep(.140,.195,r.y)*(1.-hd);
  body=max(body,smoothstep(.013,.004,ax+w2*.008)*step(.2,r.y)*(1.-hd)*(1.-step(.001,tl)));
  float legs=band(r.y*27.+wob*.8,.34)*smoothstep(.03,.07,r.y), tail=band(tl*8.5+wob*.35,.42);
  float m=smoothstep(.004,.018,q.y)*smoothstep(-.02,.02,q.z+.012); float hs=band(abs(q.x)*82.+.02+q.z*7.*sign(abs(q.x)-.01)+w2*.5,.38)*m; hs=max(hs,band((q.y+.004)*58.+abs(q.x)*22.+w2*.4,.34)*smoothstep(.024,.034,abs(q.x))*smoothstep(.028,.0,q.z)*step(q.y,.02)); hs=max(hs,band(q.x*70.+.5,.40)*smoothstep(.0,-.02,q.z)*step(0.,q.y));
  float t=mix(mix(body,legs,lg*(1.-dors)),tail,step(.001,tl)*smoothstep(0.,.06,tl)); t=mix(t,hs,hd); al=mix(base,dark,t*.85); al=mix(al,dark,smoothstep(.86,.97,tl)*.8);
  float w=smoothstep(.030,.012,length((q-vec3(0,-.019,.036))*vec3(.85,1.25,.8))+edge)*hd; w=max(w,smoothstep(.175,.150,r.y+edge*2.+wob*.03)*smoothstep(.10,.135,r.z)*(1.-lg)); w=max(w,smoothstep(.040,.026,r.y+wob*.02+edge)*step(tl,.001)); w=max(w,smoothstep(.0,.03,r.z-.115)*smoothstep(.275,.225,r.y+edge)*(1.-hd)*.85); al=mix(al,wh,w*.9);
  al=mix(al,wh*.85,hd*smoothstep(.0055,.002,abs(length((q.xy*vec2(sign(q.x),1.)-vec2(.0185,.006))*vec2(.92,1.1))-.0165))*step(.0,q.z-.01)*.35);
 } else if(uCoat==1){ // black and white
  vec3 bk=vec3(.020,.019,.021)+vec3(.018,.012,.008)*dors, wh=vec3(.74,.71,.66);
  float w=smoothstep(.206,.196,r.y+wob*.050+edge*1.4+.018*sin(r.z*21.+uSeed)); w=max(w,smoothstep(.092,.106,r.z+wob*.05+edge-(r.y-.235)*.35)*smoothstep(.300,.280,r.y)*(1.-hd)); w*=step(tl,.001);
  w=max(w,smoothstep(.118,.104,r.y+wob*.03+edge)*step(tl,.001)); float blaze=smoothstep(.0,.004,.0045+max(0.,.010-q.y)*.95-abs(q.x+.0015)+edge*.4+w2*.004)*step(.0,q.z+.01); float hw=max(blaze,smoothstep(-.010,-.017,q.y+edge*.5+w2*.006)); w=mix(w,hw,hd); w=max(w,smoothstep(.93,.95,tl+w2*.03)); al=mix(bk,wh,w);
 } else { // blue-grey
  vec3 g0=vec3(.150,.165,.190), g1=vec3(.095,.104,.122); al=mix(g0*1.25,g0,dors); float t=band(r.z*20.+wob*1.4,.36)*smoothstep(.15,.2,r.y)*(1.-hd)*(1.-step(.001,tl)); t=max(t,band(tl*8.+wob*.3,.4)*step(.02,tl)); t=max(t,band(r.y*26.+wob,.3)*lg*.8); t=max(t,band(abs(q.x)*80.+w2*.5,.36)*hd*smoothstep(.006,.02,q.y)); al=mix(al,g1,t*.55); al=mix(al,vec3(.42,.43,.44),smoothstep(.026,.014,length((q-vec3(0,-.022,.038))*vec3(.9,1.2,.9)))*hd*.75); al=mix(al,vec3(.36,.37,.39),smoothstep(.10,.14,r.z)*smoothstep(.24,.19,r.y)*(1.-hd)*(1.-lg)*.6);
 }
 al*=1.+st*(uCoat==1?.55:.85); vec3 N=n0; float ro=.62, fur=1., tr=0.; vec3 spec=vec3(0), add=vec3(0);
 if(mt<.5){
  vec3 earIn=vec3(.46,.235,.20)*(.75+.5*s2); al=mix(al,earIn,vX.y*.85*smoothstep(-.1,.35,.5+st)); tr=vX.w;
  al=mix(al,uCoat==0?vec3(.52,.21,.17):uCoat==1?vec3(.40,.17,.155):vec3(.10,.075,.08),vX.z); fur=1.-.9*vX.z; ro=mix(ro,.32,vX.z);
  // philtrum, mouth line, eye rims
  float mo=0.; if(hd>.5&&q.z>.02){ float phil=smoothstep(.0011,.0004,abs(q.x))*smoothstep(-.0085,-.011,q.y)*smoothstep(-.0215,-.0195,q.y); float yy=-.0203-.0026*sin(min(abs(q.x)/.0135,1.)*1.9); float line=smoothstep(.0012,.0004,abs(q.y-yy))*smoothstep(.0150,.0110,abs(q.x)); mo=max(phil*.7,line*.85); float op=uMouth*.0085; float in_=smoothstep(0.,.0010,op-abs(q.y-yy+op*.55))*smoothstep(.0125,.0105,abs(q.x)); al=mix(al,vec3(.10,.020,.020),in_); al=mix(al,vec3(.36,.11,.11),in_*smoothstep(.0062,.004,abs(q.x))*smoothstep(yy-op*.6,yy-op*1.0,q.y)); mo*=1.-in_;
   vec2 ed=vec2(abs(q.x)-.0183,q.y-.0050); float rim=smoothstep(.0134,.0118,length(ed*vec2(1.,1.10))); al=mix(al,vec3(.018,.012,.010),rim*step(.018,q.z)*(uCoat==0?.55:.9));
   vec2 pad=vec2(abs(q.x)-.0100,q.y+.0165); float dots=smoothstep(.0009,.0004,length(fract(pad/.0042)-.5)*.0042)*step(length(pad),.0075)*step(.0375,q.z); al*=1.-dots*.5; }
  al=mix(al,vec3(.03,.016,.014),mo*lod*.9);
  if(r.y<.020&&lg>.3){ float ty=band((ax-.0335)*160.+.5,.16)*step(.0,vRN.z)*smoothstep(.016,.010,r.y); al*=1.-ty*.6*lod; }
  N=bump(n0,((s-.5)*det*.5+(s2-.5)*det2)*.0013*fur,1.);
  float nv=sat(dot(n0,V)); float fz=mix(s,s2,.35); if(fur>.5&&nv<.26*fz*det2*(1.-vX.w)) discard;
 } else if(mt<1.5){ // eye: night pupil wide and round, thin iris, moon and lamp glints
  float d=length(vUv); float lidT=mix(.74,-.50,uBlink), lidB=mix(-.84,-.52,uBlink); float yy=vUv.y, xx=vUv.x; float top=lidT*(1.-xx*xx*.50)+xx*.20, bot=lidB*(1.-xx*xx*.50)+xx*.20; float lid=max(smoothstep(-.02,.05,yy-top),smoothstep(-.02,.05,bot-yy));
  vec3 iris=uCoat==0?vec3(.62,.40,.06):uCoat==1?vec3(.36,.50,.10):vec3(.62,.34,.05); float pup=smoothstep(.60,.55,d); vec3 ec=mix(iris*(.55+.6*smoothstep(.55,.95,d))*(.8+.4*vn(vec3(atan(vUv.y,vUv.x)*7.,d*4.,uSeed))),vec3(.004,.005,.007),pup); ec=mix(ec,vec3(.012,.009,.008),smoothstep(.92,1.02,d)); 
  vec3 Lh=normalize(uLan.xyz-vP); add=mix(vec3(.10,.30,.17),vec3(.25,.30,.08),float(uCoat==0))*pup*pow(sat(dot(V,Lh)),6.)*min(length(uLanC),1.5)*lampAtt(length(uLan.xyz-vP),uLan.w)*1.2*pow(sat(dot(n0,V)),2.); // eyeshine of the carried lantern
  float lidline=smoothstep(.13,.03,min(abs(yy-top),abs(bot-yy))); vec3 lc=uCoat==0?vec3(.42,.20,.08):uCoat==1?vec3(.022,.020,.022):vec3(.13,.14,.16); al=mix(ec*1.3,mix(lc,vec3(.015,.010,.009),lidline),lid); ro=mix(.10,.7,lid); fur=lid*.4; add*=1.-lid;
  vec3 R=reflect(-V,n0); vec3 g=uMoonCol*7.*smoothstep(.985,.996,dot(R,uMoonDir))*mv+uSkyCol*1.1*smoothstep(-.1,.7,R.y); for(int i=0;i<NL;i++){ vec3 L=uLP[i].xyz-vP; float dl=length(L); g+=uLC[i]*lampAtt(dl,uLP[i].w)*9.*smoothstep(.965,.99,dot(R,L/dl)); } { vec3 L=uLan.xyz-vP; float dl=length(L); g+=uLanC*lampAtt(dl,uLan.w)*8.*smoothstep(.95,.985,dot(R,L/dl)); } add+=g*(1.-lid)*.35;
 } else { al=vec3(.62,.60,.58); fur=.2; }
 float ao=mix(.30,1.,vX.x); float ndl=dot(N,uMoonDir);
 vec3 E=uMoonCol*sat((ndl+.18)/1.18)*mv*mix(ao,1.,.5)+(uSkyCol*sk*(.62+.38*N.y)+uBounceCol*.05*(1.-.5*N.y)*sk)*ao; E+=(lampsDiffuse(vP,N,.28)*ls+lanternDiffuse(vP,N,.32))*mix(ao,1.,.4);
 E+=vec3(1.1,.42,.30)*tr*(uMoonCol*sat(-ndl*.8+.1)*mv*.35+lampsDiffuse(vP,-N,.1)*ls*.5+lanternDiffuse(vP,-N,.1)*.5);   // thin ears let light through
 vec3 c=al*E+add; float nv=sat(dot(n0,V));
 // rim: light caught in the tips of the coat
 float rim=pow(1.-nv,2.6)*(.55+.9*s2)*fur; vec3 rl=uMoonCol*mv*sat(ndl*.65+.45)*.50+uSkyCol*sk*.9+lampsDiffuse(vP,n0,.6)*ls*.42+lanternDiffuse(vP,n0,.6)*.35; c+=rim*rl*(al*.75+.10)*mix(ao,1.,.3);
 c+=(uMoonCol*ggx(N,V,uMoonDir,ro)*mv*.45+lampsSpec(vP,N,V,ro)*ls*.35)*(mt>.5&&mt<1.5?.6:.55)*mix(1.,.5,float(uCoat!=1)*fur); outColor=vec4(applyFog(c,vP),1.); }`;
const GULLFRAG = COMMON + /* glsl */`
void main(){ if(vP.y<uClipY) discard; vec3 V=normalize(cameraPosition-vP),n0=normalize(vN); if(dot(n0,V)<0.) n0=-n0; float mt=vReg.x; float mv=probeMoon(vP,uBaseY)*dynMoonShadow(vP,n0),sk=probeSky(vP),ls=dynLampShadow(vP,n0);
 vec3 wh=vec3(.80,.80,.79), gr=vec3(.235,.265,.305), bk=vec3(.022,.022,.025), al=wh; float ro=.7,h=0.,tr=0.,em=0.; vec3 r=vR; float px=length(fwidth(r)); vec3 add=vec3(0);
 if(mt<.5){ // body: soft overlapping feathers
  float bill=smoothstep(.35,.65,vReg.z); vec2 g=vec2(atan(r.x,r.y+.004)*6.5+(vn(r*44.)-.5)*.9,r.z*62.+(vn(r*37.+3.)-.5)*1.7); float row=floor(g.y); g.x+=.5*mod(row,2.); vec2 f=vec2(fract(g.x)-.5,fract(g.y)); float sc=length(vec2(f.x*1.1,f.y-.05)); float k=exp(-px*px*9000.); h=(smoothstep(.95,.2,sc)*.6+vn(vec3(r.xy*500.,r.z*90.))*.4)*k; al=mix(wh,gr,smoothstep(.4,.6,vReg.y+(h-.4)*.25)); al*=.95+.08*h; float hb=smoothstep(.02,.0,abs(r.z-.125))*smoothstep(.05,.09,r.y); al*=1.-.10*hb*vn(r*vec3(260.,200.,90.));
  vec3 by=mix(vec3(.62,.44,.10),vec3(.34,.38,.13),smoothstep(.200,.182,r.z)); al=mix(al,by,bill); al=mix(al,vec3(.05,.03,.02),bill*smoothstep(.0013,.0004,abs(r.y-(.0655-smoothstep(.185,.225,r.z)*.0055)))*.9); al=mix(al,vec3(.02),bill*smoothstep(.0016,.0008,length(vec2((r.z-.1975)*.45,r.y-.0705)))); ro=mix(ro,.28,bill); h*=1.-bill;
 } else if(mt<1.5){ // folded wing: coverts, tertials, primaries
  float u=vUv.x,v=vUv.y; vec2 g=vec2(u*17.+v*1.2,v*4.5+floor(u*17.+v*1.2)*.5); vec2 f=vec2(fract(g.x),fract(g.y)-.5); float k=exp(-px*px*6000.); float cov=smoothstep(.55,.45,u); h=mix(sin((v*.6+u*.35)*42.)*.5+.5,smoothstep(1.,.3,length(vec2(f.x,f.y*1.15))),cov)*k; al=gr*(.86+.22*h); float tert=smoothstep(.028,.0,abs(u-.60-v*.06)); al=mix(al,wh*.95,tert); float pr=smoothstep(.62,.66,u-v*.05); al=mix(al,bk,pr); float sp=0.; for(int i=0;i<3;i++) sp=max(sp,smoothstep(.016,.010,length(vec2(u-(.745+float(i)*.085),(v-.35)*.045)))); al=mix(al,wh,sp*pr); al=mix(al,wh*.9,smoothstep(-.80,-.95,v)*(1.-pr)*.8);
 } else if(mt<2.5){ // spread wing
  float u=vUv.x,c=vUv.y; float fe=u<.50?u*46.:23.+(u-.5)*22.; float sk2=(u>.5?c*2.2*(u-.5):0.); float fx=fract(fe-sk2)-.5; if(c>.955+.045*(1.-4.*fx*fx)) discard; float k=exp(-px*px*2500.); h=(1.-smoothstep(.36,.5,abs(fx)))*smoothstep(.35,.5,c)*k; float cv=smoothstep(.5,.4,c); h+=cv*k*(.5+.5*sin(c*46.+cos(fe*3.14)*1.6)); vec3 up=mix(gr*(.88+.18*h),wh,smoothstep(.86,.90,c)*step(u,.66)); up=mix(up,wh*.95,smoothstep(.05,.02,c)); float tip=smoothstep(.0,.02,u-(.80+.10*smoothstep(1.,.1,c)-.03*fx)); up=mix(up,bk,tip); up=mix(up,wh,smoothstep(.030,.022,length(vec2(u-.915,(c-.45)*.05)))); up=mix(up,wh,smoothstep(.985,.99,u)); vec3 dn=mix(wh*(.80+.18*h),vec3(.10,.105,.115),tip*.9); dn=mix(dn,vec3(.52,.55,.60),smoothstep(.55,.75,c)*.5); al=mix(up,dn,step(.5,vX.y)); tr=.55*smoothstep(.25,.7,c)*(1.-tip*.8);
 } else if(mt<3.5){ float fx=fract(vUv.x*5.5)-.5; if(vUv.y>.955+.045*(1.-4.*fx*fx)) discard; h=(1.-smoothstep(.36,.5,abs(fx)))*exp(-px*px*2500.); al=wh*(.86+.14*h); tr=.5; }
 else if(mt<4.5){ al=mix(vec3(.42,.37,.13),vec3(.36,.30,.11),vReg.y*3.)*(.8+.35*vn(r*vec3(300.,420.,300.))); ro=.42; }
 else { float d=length(vUv); al=mix(vec3(.030,.018,.010),vec3(.003),smoothstep(.75,.65,d)); al=mix(al,vec3(.30,.10,.06),smoothstep(1.02,1.10,d)); ro=.1; vec3 R=reflect(-V,n0); add=uMoonCol*6.*smoothstep(.96,.985,dot(R,uMoonDir))*mv+uSkyCol*.6*smoothstep(0.,.8,R.y); vec3 L=uLan.xyz-vP; float dl=length(L); add+=uLanC*lampAtt(dl,uLan.w)*6.*smoothstep(.93,.97,dot(R,L/dl)); for(int i=0;i<NL;i++){ vec3 L2=uLP[i].xyz-vP; float d2=length(L2); add+=uLC[i]*lampAtt(d2,uLP[i].w)*6.*smoothstep(.95,.98,dot(R,L2/d2)); } add*=.35; }
 vec3 N=mt<3.5?bump(n0,h*.0011,1.):n0; float ao=mix(.35,1.,vX.x),ndl=dot(N,uMoonDir);
 vec3 E=uMoonCol*sat((ndl+.10)/1.10)*mv+(uSkyCol*sk*(.62+.38*N.y)+uBounceCol*.05*(1.-.5*N.y)*sk)*ao+(lampsDiffuse(vP,N,.2)*ls+lanternDiffuse(vP,N,.25))*mix(ao,1.,.4); E+=tr*(uMoonCol*sat(-ndl)*mv*.7+lampsDiffuse(vP,-N,.1)*ls*.6+lanternDiffuse(vP,-N,.1)*.6);
 vec3 c=al*E+add; float nv=sat(dot(n0,V)); c+=pow(1.-nv,3.)*(uMoonCol*mv*sat(ndl*.6+.45)*.35+uSkyCol*sk*.7+lampsDiffuse(vP,n0,.5)*ls*.25)*(al*.8+.05)*step(mt,3.5); c+=(uMoonCol*ggx(N,V,uMoonDir,ro)*mv*.5+lampsSpec(vP,N,V,ro)*ls*.5)*(mt>4.5?.3:1.); outColor=vec4(applyFog(c,vP),1.); }`;

// ------------------------------------------------------------------------------------------------ rig
class Rig {
  constructor(ctx, pack, name, mat, scale) {
    const { geometry, extra } = pack.get(name); this.def = extra.bones; const n = this.n = this.def.length; this.id = {}; this.par = []; this.bind = []; this.off = [];
    this.def.forEach((b, i) => { this.id[b.name] = i; const p = b.parent == null ? -1 : this.id[b.parent]; this.par.push(p); const v = V(...b.pos); this.bind.push(v); this.off.push(p < 0 ? v.clone() : v.clone().sub(this.bind[p])); });
    this.P = this.bind.map(v => v.clone()); this.Q = this.bind.map(QT); this.S = new Float32Array(n).fill(1);
    const bones = this.def.map(() => { const b = new THREE.Bone(); b.matrixAutoUpdate = false; return b; }); const sk = this.sk = new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4())); sk.computeBoneTexture(); sk.update = () => {};   // matrices are written by flush()
    const m = this.mesh = new THREE.SkinnedMesh(geometry, mat); m.bindMode = THREE.DetachedBindMode; m.bind(sk, new THREE.Matrix4()); m.boundingSphere = new THREE.Sphere(V(0, .2, 0), name === 'gull' ? .75 : .62); m.computeBoundingSphere = () => {}; m.scale.setScalar(scale); m.name = name; m.userData.noReflect = true; this.scale = scale; ctx.scene.add(m); ctx.casters?.push(m);
  }
  fk(i, q) { const p = this.par[i]; this.P[i].copy(this.off[i]).applyQuaternion(this.Q[p]).add(this.P[p]); this.Q[i].copy(this.Q[p]); if (q) this.Q[i].multiply(q); }
  /** rotation that takes the bind direction (and bend plane) of a bone to a new one */
  aim(i, d0, n0, d1, n1) { basis(_m1, d0, n0); basis(_m2, d1, n1); _m2.multiply(_m1.transpose()); this.Q[i].setFromRotationMatrix(_m2); }
  /** two-bone chain a->b->c. target for c, pole = side towards which the middle joint bends (model space) */
  ik2(a, b, c, target, pole) {
    const A = this.P[a], l1 = this.bind[a].distanceTo(this.bind[b]), l2 = this.bind[b].distanceTo(this.bind[c]); const T = _a.copy(target).sub(A); let L = T.length(); const Lm = (l1 + l2) * .9985; if (L > Lm) { T.multiplyScalar(Lm / L); L = Lm; } const mn = abs(l1 - l2) + .008; if (L < mn) { T.multiplyScalar(mn / L); L = mn; }
    const dir = _b.copy(T).divideScalar(L), x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = sqrt(max(l1 * l1 - x * x, 1e-9)); const up = _c.copy(pole).addScaledVector(dir, -pole.dot(dir)).normalize(); this.P[b].copy(A).addScaledVector(dir, x).addScaledVector(up, h); const cc = this.P[c].copy(A).add(T);
    const k = this.ikc[a] ||= (() => { const d0 = V().copy(this.bind[b]).sub(this.bind[a]).normalize(), d1 = V().copy(this.bind[c]).sub(this.bind[b]).normalize(); return { d0, d1, n: V().crossVectors(d0, d1).normalize() }; })();
    _d.copy(this.P[b]).sub(A).normalize(); _e.copy(cc).sub(this.P[b]).normalize(); const nn = V().crossVectors(_d, _e); if (nn.lengthSq() < 1e-10) nn.crossVectors(_d, up).negate(); nn.normalize(); this.aim(a, k.d0, k.n, _d, nn); this.aim(b, k.d1, k.n, _e, nn);
  }
  ikc = {};
  flush() { const M = this.sk.boneMatrices; for (let i = 0; i < this.n; i++) { const q = this.Q[i], s = this.S[i], p = this.P[i], b = this.bind[i], x = q.x, y = q.y, z = q.z, w = q.w, o = i * 16; const a = (1 - 2 * (y * y + z * z)) * s, e = 2 * (x * y - z * w) * s, f = 2 * (x * z + y * w) * s, g = 2 * (x * y + z * w) * s, h = (1 - 2 * (x * x + z * z)) * s, j = 2 * (y * z - x * w) * s, k = 2 * (x * z - y * w) * s, l = 2 * (y * z + x * w) * s, m = (1 - 2 * (x * x + y * y)) * s;
      M[o] = a; M[o + 1] = g; M[o + 2] = k; M[o + 3] = 0; M[o + 4] = e; M[o + 5] = h; M[o + 6] = l; M[o + 7] = 0; M[o + 8] = f; M[o + 9] = j; M[o + 10] = m; M[o + 11] = 0; M[o + 12] = p.x - (a * b.x + e * b.y + f * b.z); M[o + 13] = p.y - (g * b.x + h * b.y + j * b.z); M[o + 14] = p.z - (k * b.x + l * b.y + m * b.z); M[o + 15] = 1; } this.sk.boneTexture.needsUpdate = true; }
}
const _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _x = V(), _y = V(), _z = V();
function basis(m, d, n) { _x.copy(d); _z.copy(n).addScaledVector(d, -n.dot(d)).normalize(); _y.crossVectors(_z, _x); return m.makeBasis(_x, _y, _z); }
const eul = (x, y = 0, z = 0) => QT().setFromEuler(_E.set(x, y, z, 'YXZ'));

// ------------------------------------------------------------------------------------------------ cat poses
// All angles are local per joint (radians). x+ = nose down, y+ = turn left, z+ = lean right side up.
// feet: [x, y, z, tilt] in model units for the left side; right mirrors x unless given
const base = () => ({ py: .226, pz: -.150, px: 0, pp: 0, pr: 0, pw: 0, tr: 0, s1: 0, s2: 0, ch: 0, y1: 0, y2: 0, y3: 0, r1: 0, nk: 0, ny: 0, hp: 0, hy: 0, hr: 0, jw: 0, bl: 0, ea: 0, et: 0,
  flx: .031, fly: 0, flz: .094, flt: 0, frx: -.031, fry: 0, frz: .094, frt: 0, hlx: .035, hly: 0, hlz: -.180, hlt: 0, hrx: -.035, hry: 0, hrz: -.180, hrt: 0, kn: .25, el: 0,
  t0: .10, t1: .10, t2: -.10, ty: 0, tw: .10, tg: .012 });
const mk = o => Object.assign(base(), o);
const sitO = { py: .078, pz: -.095, pp: -.88, s1: .10, s2: .22, ch: .18, nk: .08, hp: .32, hlx: .052, hrx: -.052, hlz: -.030, hrz: -.030, hlt: 1.28, hrt: 1.28, kn: .75, flz: .104, frz: .104, flx: .021, frx: -.021, t0: .50, t1: .12, t2: .05, ty: .36, tw: .05 };
const POSE = {
  stand: mk({}), walk: mk({ nk: .10, hp: -.04, t0: -.25, t1: -.12, t2: -.10, tw: .10 }), tailup: mk({ nk: -.16, hp: .10, t0: -1.25, t1: -.05, t2: .18, tw: .10 }),
  sit: mk(sitO),
  lick: mk({ ...sitO, nk: .42, hp: .52, hy: -.30, ny: -.16, hr: .12, bl: .72, frx: -.020, fry: .196, frz: .172, frt: -1.9, s2: .20, ch: .20 }),
  bow: mk({ py: .243, pz: -.150, pp: .40, s1: .16, s2: .02, ch: -.10, nk: -.62, hp: -.02, flz: .222, frz: .216, flx: .040, frx: -.040, el: -.2, t0: -1.35, t1: -.10, t2: .25, bl: .80, tw: .05, hlt: -.05, hrt: -.05 }),
  arch: mk({ py: .240, pp: -.18, s1: .10, s2: .30, ch: .18, nk: .10, hp: .22, flz: .060, frz: .060, hlz: -.140, hrz: -.140, t0: -1.1, t1: -.1, t2: .3 }),
  rub: mk({ py: .230, pp: -.04, nk: -.02, hp: .20, hr: .50, hy: .35, ny: .25, y3: .16, r1: .08, bl: .75, t0: -1.30, t1: .05, t2: .35, tw: .16 }),
  curl: mk({ py: .062, pz: -.020, px: -.075, pp: 0, tr: .95, pw: -.75, s1: 0, s2: 0, ch: .04, y1: .70, y2: .74, y3: .72, nk: .62, ny: .70, hp: .05, hy: .62, hr: .30, bl: 1, ea: .25,
    flx: .012, flz: -.005, frx: .024, frz: .010, hlx: .004, hlz: -.022, hrx: .016, hrz: -.030, flt: .9, frt: .9, hlt: 1.1, hrt: 1.1, kn: .2, t0: .55, t1: .04, t2: .02, ty: -.66, tw: .012 }),
  crouch: mk({ py: .175, pp: .10, nk: -.05, hp: .02, t0: .25, t1: .05, t2: -.1 }),
};
const KEYS = Object.keys(base()); const sm = {};
class Cat {
  constructor(ctx, pack, i, o) {
    this.coat = o.coat; this.mat = material({ vert: VERT, frag: CATFRAG, uniforms: { ...SU, uBaseY: { value: 1.2 }, uSeed: { value: o.seed }, uBlink: { value: 0 }, uMouth: { value: 0 }, uCoat: { value: o.coat } } }); const r = this.r = new Rig(ctx, pack, 'cat', this.mat, o.scale); this.bF = pack.get('cat').extra.ball.front; this.mesh = this.obj = r.mesh; this.i = i; this.kind = 'cat'; this.mesh.userData.pick = this;
    this.pos = V(...o.home); this.home = V(...o.home); this.spot = V(...o.spot); this.yaw = o.yaw; this.v = 0; this.w = 0; this.gait = random(); this.t = random() * 20; this.cur = { ...POSE.sit }; this.vel = {}; KEYS.forEach(k => this.vel[k] = 0); this.pose = 'sit'; this.poseT = 0; this.walkW = 0; this.awake = false; this.idleT = 0; this.act = null; this.blinkT = 2 + random() * 3; this.lookY = 0; this.lookP = 0; this.slope = 0; this.bend = 0;
    this.feet = ['fl', 'fr', 'hl', 'hr'].map((k, j) => ({ k, front: j < 2, s: j % 2 ? -1 : 1, plant: V(), from: V(), down: true, ph: 0, sw: 0, m: V() })); this.feet.forEach(f => this.homeFoot(f, f.plant)); this.hx = 0; this.acc = 0; this.tail = Array.from({ length: 9 }, () => 0); this.dest = null; this.apply(0);
  }
  homeFoot(f, out, lead = 0) { const z = (f.front ? .094 : -.180) + lead / this.r.scale, x = f.s * (f.front ? .026 : .029), s = this.r.scale, c = cos(this.yaw), n = sin(this.yaw); return out.set(this.pos.x + (x * c + z * n) * s, 0, this.pos.z + (-x * n + z * c) * s); }
  ground(x, z, y) { return y; }
  setPose(n) { if (this.pose !== n) { this.pose = n; this.poseT = 0; } }
  /** advance the rig. dt in seconds; all behaviour has already set v, yaw, pose, act */
  apply(dt) {
    const r = this.r, c = this.cur, T = POSE[this.pose], s = r.scale, id = r.id, t = this.t += dt; this.poseT += dt; const moving = this.v > .03; this.walkW = cl(this.walkW + (moving ? 5 : -3.2) * dt, 0, 1); const ww = ss(0, 1, this.walkW);
    const rate = this.pose === 'curl' || c.pr < -.2 ? 1.9 : this.pose === 'sit' ? 3.4 : 4.2, om = rate * 1.5; for (const k of KEYS) { let g = T[k]; if (dt > .2 || !this.init) { c[k] = g; this.vel[k] = 0; } else { const n = max(1, Math.ceil(dt / .02)), h = dt / n; for (let i = 0; i < n; i++) { this.vel[k] += (om * om * (g - c[k]) - 2 * om * this.vel[k]) * h; c[k] += this.vel[k] * h; } } } this.init = true;
    // gait: LH LF RH RF, fore-hind lag moves from a walk (.25) to a trot (.5)
    const sp = this.v / s, stride = .29 + .15 * min(sp, 3), trot = ss(.55, 1.15, sp), lag = mix(.25, .5, trot), duty = mix(.66, .50, trot) - .08 * ss(1.1, 2.0, sp) - .07 * ss(2, 3.2, sp); if (moving) this.gait = (this.gait + dt * sp / stride) % 1; const G = this.gait * 2 * PI;
    const br = sin(t * 1.9) * .5 + .5, breathe = (this.pose === 'curl' ? .0035 : .0018) * br;
    // trunk
    const P = r.P, Q = r.Q, bob = ww * (.0045 * cos(2 * G + .6) * (1 + trot)), roll = ww * .035 * sin(G), yawP = ww * .060 * sin(G + .8) * (1 - .4 * trot); this.bend = mix(this.bend, cl(this.w * .16, -.32, .32), 1 - exp(-dt * 6)); const bd = this.bend;
    P[0].set(c.px, c.py + bob + breathe * .4 - ww * .003, c.pz); // the spine follows a path; c.tr rolls the trunk about that path (lying on one side)
    const rz = QT().setFromAxisAngle(Z, c.tr), ri = rz.clone().conjugate(), tw = (b, q, k = 1) => { const p = r.par[b]; P[b].copy(r.off[b]).applyQuaternion(Q[p]).add(P[p]); if (k === 1) Q[b].copy(Q[p]).multiply(ri).multiply(q).multiply(rz); else Q[b].copy(Q[p]).multiply(ri).multiply(q).multiply(_q.setFromAxisAngle(Z, c.tr * k)); };
    Q[0].copy(eul(c.pp - this.slope * ww, c.pw + yawP - bd * .9, c.pr + roll)).multiply(rz); tw(id.sp1, eul(c.s1, c.y1 - yawP * .8 + bd * .6)); tw(id.sp2, eul(c.s2, c.y2 - yawP * .8 + bd * .6, c.r1 - roll)); tw(id.chest, eul(c.ch, c.y3 - yawP * .6 + bd * .6, c.r1 - roll * .8));
    const act = this.act; let nod = 0, jaw = c.jw, hx = 0, hyw = 0, hr = 0, bl = c.bl;
    if (this.pose === 'lick' && this.poseT > .7) { const p = (t * 1.25) % 1; nod = -.30 * sin(p * 2 * PI) * (p < .5 ? 1 : .5); jaw += .30 * ss(.0, .2, p) * ss(.62, .4, p); hyw = .06 * sin(p * 2 * PI); }
    if (act?.n === 'meow') { const p = act.t / 1.15, o = ss(.08, .24, p) * ss(.86, .50, p); jaw += o * 1.0; nod -= .34 * ss(0, .2, p) * ss(1, .7, p); bl = max(bl, o * .62); }
    const live = this.pose === 'curl' ? 0 : 1; tw(id.neck, eul(c.nk + nod * .4 + this.lookP * .35 * live - c.pp * 0 + ww * .02 * cos(2 * G), c.ny + this.lookY * .45 * live + bd * .5, 0), .4); { const p = id.neck, h = id.head; P[h].copy(r.off[h]).applyQuaternion(Q[p]).add(P[p]); Q[h].copy(Q[p]).multiply(_q.setFromAxisAngle(Z, -c.tr * .4)).multiply(eul(c.hp + nod * .6 + hx + this.lookP * .65 * live - ww * .025 * cos(2 * G), c.hy + hyw + this.lookY * .55 * live, c.hr + hr)); } r.fk(id.jaw, eul(jaw * .22)); this.mat.uniforms.uMouth.value = jaw;
    this.earT = (this.earT ?? 3) - dt; if (this.earT < 0) { this.earT = 2 + random() * 6; this.earS = random() < .5 ? 0 : 1; this.earK = 1; } this.earK = max(0, (this.earK || 0) - dt * 3.5); const ek = sin((this.earK || 0) * PI) * .35; r.fk(id.earL, eul(-c.ea * .3, -.05 + (this.earS ? 0 : ek) + c.ea, -c.ea * .8)); r.fk(id.earR, eul(-c.ea * .3, .05 - (this.earS ? ek : 0) - c.ea, c.ea * .8));
    this.blinkT -= dt; if (this.blinkT < -.22) this.blinkT = 2.2 + random() * 5; const bk = this.blinkT < 0 ? sin(sat(-this.blinkT / .22) * PI) : 0; this.mat.uniforms.uBlink.value = max(bl, bk);
    // feet
    const cy = cos(this.yaw), sy = sin(this.yaw); const off = [lag, .5 + lag, 0, .5];   // LF RF LH RH
    this.feet.forEach((f, j) => { const ph = (this.gait + 1 - off[j] % 1 + 1) % 1; f.lift = 0; f.tilt = 0;
      if (ww > 0) { if (ph < duty || !moving) { if (!f.down) { f.down = true; f.plant.y = 0; } f.tilt = moving ? ss(duty * .62, duty, ph) * (f.front ? -.55 : -.45) : 0; if (!moving) { this.homeFoot(f, _a); f.plant.lerp(_a, 1 - exp(-dt * 7)); } } else { if (f.down) { f.down = false; f.from.copy(f.plant); } const u = (ph - duty) / (1 - duty), e = u * u * (3 - 2 * u); this.homeFoot(f, _a, this.v * duty * stride * s / max(this.v, .05) * .5 * min(1, this.v / .1)); f.plant.lerpVectors(f.from, _a, e); f.lift = sin(PI * Math.pow(u, .8)) * (f.front ? .030 : .022) * (1 + .5 * trot); f.tilt = f.front ? -1.15 * sin(PI * min(1, u * 1.15)) : -.55 * sin(PI * u) * (1 - u) * 1.4 + .20 * sin(PI * u) * u; } }
      if (ww <= 0) this.homeFoot(f, f.plant);
      const dx = f.plant.x - this.pos.x, dz = f.plant.z - this.pos.z; const lx = (dx * cy - dz * sy) / s, lz = (dx * sy + dz * cy) / s; const k = f.k; const gy = moving && this.nav ? (this.hAt(f.plant.x, f.plant.z) - this.pos.y) / s : 0;
      f.m.set(mix(c[k + 'x'], lx, ww), mix(c[k + 'y'], cl(gy, -.05, .05) + f.lift, ww), mix(c[k + 'z'], lz, ww)); f.tl = mix(c[k + 't'], f.tilt, ww); });
    // front limbs: the shoulder blade slides, then a two-bone chain to the wrist
    const chQ = Q[id.chest];
    for (const f of this.feet) { const S = f.s > 0 ? 'L' : 'R';
      if (f.front) { const sc = id['scap' + S], ar = id['arm' + S], fo = id['fore' + S], pa = id['paw' + S]; r.fk(sc); _a.copy(f.m).sub(P[sc]); const loc = _a.applyQuaternion(_q.copy(chQ).invert()); const sw = cl(atan2(loc.z - .012, -loc.y), -1.1, 1.1); r.Q[sc].copy(chQ).multiply(eul(-sw * .30)); r.fk(ar); const bw = r.bind[pa], ball = this.bF; _q2.copy(eul(-f.tl, this.pose === 'curl' ? c.pw + 1.6 : 0)); const wr = V(bw.x * 0, bw.y - 0, bw.z - ball[2]).applyQuaternion(_q2); wr.add(f.m); const pole = V(f.s * (.12 + c.el), -.25, -1).applyQuaternion(chQ); if (this.pose === 'bow' || c.pp > .2) pole.set(f.s * .25, -.10, -1); r.ik2(ar, fo, pa, wr, pole); Q[pa].copy(_q2).normalize(); if (P[pa].distanceTo(wr) > .001 && f.tl > -.9) f.over = 1; else f.over = 0; }
      else { const th = id['thigh' + S], sh = id['shin' + S], me = id['meta' + S], to = id['toe' + S]; r.fk(th); const b0 = r.bind[to], m0 = r.bind[me]; const yaw0 = this.pose === 'curl' || c.pw < -.2 ? c.pw * -1.4 : f.s * .06 + (c.kn - .25) * f.s * .35; _q2.copy(eul(-f.tl, yaw0)); const ball = V(f.m.x, f.m.y + b0.y, f.m.z); const hk = V(0, m0.y - b0.y, m0.z - b0.z).applyQuaternion(_q2).add(ball); const pole = V(f.s * c.kn, .12, 1).applyQuaternion(Q[0]); if (c.pp < -.3) pole.set(f.s * c.kn, .75, .8); r.ik2(th, sh, me, hk, pole);
        _b.copy(P[me]).sub(hk); ball.add(_b); Q[me].copy(_q2); P[to].copy(ball); _q.copy(eul(max(0, -f.tl) * .75 * 0, yaw0)); Q[to].copy(_q); }
    }
    // tail: each joint has its own pitch, the wave runs outwards; it may rest on the ground but never go through it
    const pq = QT().copy(Q[0]).multiply(ri); const wag = c.tw * (this.pose === 'curl' ? .3 : 1), hz = this.pose === 'sit' || this.pose === 'lick' ? .55 : 1.0; let yaw = 0;
    for (let i = 0; i < 9; i++) { const b = id['tail' + i], u = i / 8; const pit = i === 0 ? c.t0 + min(0, c.pp) * .75 : (i < 5 ? c.t1 : c.t2) * (i < 5 ? .55 : .9); const w = wag * (.25 + u * 1.0) * sin(t * 2 * PI * .42 * hz - i * .55) * (1 + .4 * sin(t * .37 + this.i)); if (i === 0) { r.fk(b); } else P[b].copy(r.off[b]).applyQuaternion(Q[b - 1]).add(P[b - 1]);
      pq.multiply(eul(pit * -1, c.ty * (i === 0 ? .8 : 1) * (c.pp < -.3 || this.pose === 'curl' ? .62 : 1) + w - bd * .25)); const d = _a.copy(TDIR).applyQuaternion(pq), len = TSEG; const yE = P[b].y + d.y * len, lim = .013; if (yE < lim) { const want = cl((lim - P[b].y) / len, -.96, .96), hh = hypot(d.x, d.z) || 1e-4, kk = sqrt(1 - want * want) / hh; _b.set(d.x * kk, want, d.z * kk); _q.setFromUnitVectors(d.normalize(), _b); pq.premultiply(_q); } Q[b].copy(pq); }
    this.mesh.position.copy(this.pos); this.mesh.rotation.y = this.yaw; r.flush(); this.mat.uniforms.uBaseY.value = this.pos.y;
  }
  /** cheap stand-in for apply() while nobody can see the cat */
  relax(dt) { const T = POSE[this.pose], k = 1 - exp(-dt * 4.5), c = this.cur; this.t += dt; this.poseT += dt; for (const n of KEYS) { c[n] += (T[n] - c[n]) * k; this.vel[n] = 0; } const m = this.v > .03; this.walkW = cl(this.walkW + (m ? 5 : -3.2) * dt, 0, 1); for (const f of this.feet) { this.homeFoot(f, f.plant); f.down = true; } }
  hAt(x, z) { const h = this.nav?.height?.(x, z); return h == null || !isFinite(h) || abs(h - this.pos.y) > .45 ? this.pos.y : h; }
}
const TDIR = V(0, -.22, -1).normalize(), TSEG = .285 / 9;

// ------------------------------------------------------------------------------------------------ gull rig
class Gull {
  constructor(ctx, pack, i, mat, scale) {
    const r = this.r = new Rig(ctx, pack, 'gull', mat, scale); this.mesh = this.obj = r.mesh; this.kind = 'gull'; this.i = i; this.mesh.userData.pick = this; this.pos = V(); this.yaw = 0; this.pitch = 0; this.bank = 0; this.t = random() * 30; this.fold = 1; this.flap = 0; this.amp = 1; this.crouch = 0; this.legs = 1; this.bp = -.42; this.hy = 0; this.hyT = 0; this.hp = 0; this.hr = 0; this.hrT = 0; this.preen = 0; this.preenT = 0; this.headT = 1; this.step = 0; this.stepT = 6 + random() * 9; this.side = random() < .5 ? 1 : -1; this.air = 0; this.nk = 0; this.state = 'perch'; this.idle = 0; this.acc = 0;
  }
  apply(dt) {
    const r = this.r, id = r.id, P = r.P, Q = r.Q, t = this.t, f = this.fold, per = 1 - this.air; const br = sin(t * 2.3) * .5 + .5;
    const st = this.step, sway = sin(st * PI * 2) * .012 * (st > 0 ? 1 : 0); const cr = this.crouch;
    // body hangs over the feet when perched; in the air it is the origin
    const bp = this.bp; P[0].set(sway * per, (.1518 - .012 - cr * .045 + br * .0012) * per + .03 * (1 - per) * 0, .010 * per); Q[0].copy(eul(bp, 0, sway * 1.5));
    const comp = -bp; r.fk(id.neck, eul(comp * .55 - cr * .3 + this.nk - .10 * per + this.preen * .55, this.hy * .5 + this.preen * this.side * 1.05, 0)); r.fk(id.head, eul(comp * .45 + cr * .3 - this.nk + .10 * per + this.hp + this.preen * .75, this.hy * .5 + this.preen * this.side * 1.05, this.hr)); r.fk(id.jaw); r.fk(id.tail, eul(-.10 * per * 0 + this.tailP * 1, 0, 0));
    for (const s of [1, -1]) { const S = s > 0 ? 'L' : 'R'; const fs = ss(.62, .96, f), wsS = ss(1.0, .70, f), i0 = id['fold' + S], a = id['wing1' + S], b = id['wing2' + S], c = id['wing3' + S];
      r.fk(i0, eul(0, 0, this.preen > 0 && s === this.side ? -s * .10 * this.preen : 0)); r.S[i0] = max(fs, .001);
      const ph = this.flap, A = this.amp, down = cos(ph), up = max(0, sin(ph)); const a1 = mix(.16, .16 + .66 * down, A), a2 = mix(-.04, .02 + .30 * cos(ph - .55) - .22 * up, A), a3 = mix(-.12, .02 + .42 * cos(ph - 1.15) - .15 * up, A); const y1 = mix(.02, -.05 + .10 * up, A), y2 = mix(-.05, -.10 - .28 * up, A), y3 = mix(.16, .10 + .55 * up, A), tw = -.10 - A * .24 * sin(ph);
      const k = ss(0, .85, f); const q = (i, x, y, z) => { const p = r.par[i]; P[i].copy(r.off[i]).multiplyScalar(i === a ? 1 : wsS).applyQuaternion(Q[p]).add(P[p]); Q[i].copy(Q[p]).multiply(eul(x, y * s, z * s)); r.S[i] = max(wsS, .001); };
      q(a, tw * (1 - k), mix(y1, 1.18, k), mix(a1, .12, k)); q(b, 0, mix(y2, -2.30, k), mix(a2, .10, k)); q(c, tw * .5 * (1 - k), mix(y3, 2.45, k), mix(a3, -.05, k));
      const L = id['leg' + S], K = id['shank' + S], F = id['foot' + S]; r.fk(L); if (per > .5 || this.legs > .75) { const lift = st > 0 ? max(0, sin((st * 2 + (s > 0 ? 0 : .5)) * 2 * PI)) * .012 : 0; const rel = per > .5 ? 0 : 1; const tgt = V(s * .026, .0058 + lift, -.002 + .010); if (rel) { tgt.copy(r.bind[F]).sub(r.bind[L]); tgt.z += .03; tgt.add(P[L]); } r.ik2(L, K, F, tgt, V(0, .1, -1)); Q[F].copy(eul(rel ? .5 : 0, s * .16)); }
      else { const e = 1 - this.legs; r.fk(L, eul(1.25 * e + .2, 0, 0)); r.fk(K, eul(.30 * e, 0, 0)); r.fk(F, eul(1.0 * e, 0, 0)); } }
    const m = this.mesh; m.position.copy(this.pos); m.rotation.set(this.pitch, this.yaw, this.bank, 'YXZ'); r.flush();
  }
  /** small habits on the perch */
  perchLife(dt) {
    this.idle += dt; this.headT -= dt; if (this.headT < 0) { this.headT = .5 + random() * random() * 4; this.hyT = (random() * 2 - 1) * (random() < .25 ? 1.9 : 1.0); this.hpT = (random() - .35) * .28; this.hrT = random() < .18 ? (random() - .5) * .5 : 0; }
    const k = 1 - exp(-dt * 16); this.hy += ((this.preenT > 0 ? 0 : this.hyT) - this.hy) * k; this.hp += ((this.hpT || 0) - this.hp) * k; this.hr += (this.hrT - this.hr) * k;
    this.preenIn = (this.preenIn ?? 5 + random() * 14) - dt; if (this.preenIn < 0) { this.preenT = 3.2 + random() * 3; this.preenIn = 14 + random() * 20; this.side = random() < .5 ? 1 : -1; } this.preenT -= dt; const pk = this.preenT > 0 ? 1 + .10 * sin(this.t * 17) * (sin(this.t * 2.6) > -.2 ? 1 : 0) : 0; this.preen += (pk - this.preen) * (1 - exp(-dt * 6));
    this.stepT -= dt; if (this.stepT < 0 && this.preenT < 0) { this.stepT = 7 + random() * 12; this.step = .0001; this.yT = this.yaw + (random() - .5) * 1.1; } if (this.step > 0) { this.step += dt / 1.1; this.yaw += wrap(this.yT - this.yaw) * (1 - exp(-dt * 3)); if (this.step >= 1) this.step = 0; }
    this.tailP = (this.tailP || 0) * (1 - min(1, dt * 5)) + (random() < dt * .25 ? .18 : 0);
  }
  tailP = 0;
}
const bez = (o, a, b, c, d, t) => { const u = 1 - t; return o.set(0, 0, 0).addScaledVector(a, u * u * u).addScaledVector(b, 3 * u * u * t).addScaledVector(c, 3 * u * t * t).addScaledVector(d, t * t * t); };
const dbez = (o, a, b, c, d, t) => { const u = 1 - t; return o.set(0, 0, 0).addScaledVector(a, -3 * u * u).addScaledVector(b, 3 * u * u - 6 * u * t).addScaledVector(c, 6 * u * t - 3 * t * t).addScaledVector(d, 3 * t * t); };

// perches: tops of real bollards, pier piles and the lighthouse rail (measured from the world mesh of gen_world.py)
const PERCH = [
  [-33, 1.72, 4.9], [-26.5, 1.72, 4.9], [-13.5, 1.72, 4.9], [-7, 1.72, 4.9], [3, 1.72, 4.9], [15.5, 1.72, 4.9], [23.5, 1.72, 4.9], [33, 1.72, 4.9],
  [-24.2, 1.57, 24.7], [-24.2, 1.57, 28.2], [-20, 1.57, 28.2], [-15.8, 1.57, 24.7], [-15.8, 1.57, 28.2],
  [-21.63, 1.53, 12.2], [-21.60, 1.509, 17.4], [-21.63, 1.514, 22.6], [-18.365, 1.536, 9.6], [-18.38, 1.527, 17.4], [-18.34, 1.492, 20.0],
  [26.696, 1.502, 12.2], [26.68, 1.511, 14.8], [29.724, 1.578, 9.6], [29.746, 1.571, 14.8], [29.714, 1.531, 17.4], [29.715, 1.576, 7.0],
  ...[2.2, 3.5, 4.8].map(a => [60.4 + 2.14 * sin(a), 16.292, 31.4 + 2.14 * cos(a), a])];
const GULL_AT = [12, 16, 1, 4, 23, 26];

// ------------------------------------------------------------------------------------------------ behaviour
export async function createAnimals(ctx, nav = null) {
  const url = ctx.animalsUrl || (ctx.base ?? ctx.assetRoot ?? '') + 'assets/animals.bin'; const pack = ctx.packs?.animals || await loadPack(url); const { bus, camera } = ctx; const hs = ctx.anchors?.houses, gr = hs?.granny || { inside: [-22.85, 1.2, -5.75], out: [-22.85, 1.2, -4.45], stand: [-22.85, 1.2, -3.65] };
  // hiding places and the way out of them (kept clear of the BLOCK shapes in gen_world.py)
  const H = [
    { coat: 0, seed: 3.1, scale: 1.20, home: gr.inside, yaw: 0, spot: [gr.stand[0] - 1.15, 1.2, gr.stand[2] + 1.05], out: [[gr.out[0] - .12, gr.out[2] - .15], [gr.out[0] - .80, gr.out[2] + .25]] },
    { coat: 1, seed: 8.7, scale: 1.16, home: [-35.45, 1.2, -4.0], yaw: .5, spot: [gr.stand[0] + 1.25, 1.2, gr.stand[2] + 1.15], out: [] },
    { coat: 2, seed: 5.3, scale: 1.12, home: [-17.65, 1.2, -6.1], yaw: .2, spot: [gr.stand[0] + .25, 1.2, gr.stand[2] + 2.0], out: [[-18.0, -5.1], [-18.6, -4.6]] }];
  const cats = H.map((o, i) => { const c = new Cat(ctx, pack, i, o); c.nav = nav; c.out = o.out; c.state = 'hide'; c.pose = i === 0 ? 'sit' : 'curl'; c.init = false; c.apply(0); return c; });
  const gmat = material({ vert: VERT, frag: GULLFRAG, side: THREE.DoubleSide, uniforms: { ...SU, uBaseY: { value: 1.02 }, uSeed: { value: 0 } } });
  const gulls = GULL_AT.map((p, i) => { const g = new Gull(ctx, pack, i, gmat, 1.06); g.perch = p; const q = PERCH[p]; g.pos.set(q[0], q[1], q[2]); g.yaw = q[3] ?? (random() - .5) * 2; g.apply(0); return g; });
  const moonGull = new Gull(ctx, pack, 6, gmat, 1.06); moonGull.state = 'away'; moonGull.mesh.visible = false; moonGull.wait = 14; moonGull.kind = 'moongull';
  const prin = V(0, -99, 0), pv = V(); let ranks = 0, pspd = 0, follow = true, awake = false; const trail = []; let tl = 0;   // trail of the princess: {x,y,z,s}
  const walk = (x, z) => !nav?.walkable || nav.walkable(x, z);
  const hgt = (x, z, y) => { const h = nav?.height?.(x, z); return h == null || !isFinite(h) || abs(h - y) > 1.2 ? y : h; };
  function crumb(p) { const l = trail[trail.length - 1]; if (!l) { if (walk(p.x, p.z)) trail.push({ x: p.x, y: p.y, z: p.z, s: tl }); return; } const d = hypot(p.x - l.x, p.z - l.z); if (d < .12) return; if (!walk(p.x, p.z)) { if (d > 1.2) lost(); return; } if (d > 1.6) { lost(); trail.push({ x: p.x, y: p.y, z: p.z, s: tl }); return; } tl += d; trail.push({ x: p.x, y: p.y, z: p.z, s: tl }); if (trail.length > 420) trail.splice(0, 100); }
  function lost() { trail.length = 0; tl += 100; for (const c of cats) if (c.state === 'follow') { c.state = 'rest'; c.v = 0; } }   // she boarded a boat: the cats wait on the shore
  const at = (s, o) => { let i = trail.length - 1; while (i > 0 && trail[i].s > s) i--; const a = trail[i], b = trail[min(i + 1, trail.length - 1)]; if (!a) return null; const u = b.s > a.s ? sat((s - a.s) / (b.s - a.s)) : 0; o.x = mix(a.x, b.x, u); o.y = mix(a.y, b.y, u); o.z = mix(a.z, b.z, u); const j = max(0, i - 2), k = min(trail.length - 1, i + 3), dx = trail[k].x - trail[j].x, dz = trail[k].z - trail[j].z, l = hypot(dx, dz) || 1; o.nx = dz / l; o.nz = -dx / l; o.on = trail.length > 1; return o; };
  const tp = {}, route = (a, b) => { const p = nav?.path?.({ x: a.x, y: a.y, z: a.z }, { x: b.x, y: b.y ?? a.y, z: b.z }); return p?.length ? p.map(q => [q.x ?? q[0], q.z ?? q[2]]) : [[b.x, b.z]]; };
  /** steer towards a point; returns remaining distance */
  function steer(c, x, z, vmax, dt, slow = .35) {
    const dx = x - c.pos.x, dz = z - c.pos.z, d = hypot(dx, dz); const want = atan2(dx, dz), e = wrap(want - c.yaw); const up = c.cur.py > .20 && c.cur.pp > -.25 && c.cur.pp < .16 && c.cur.tr < .15; if (!up && c.v < .05) { c.setPose('stand'); c.v = 0; c.w = 0; return d; }   // stand up first
    c.setPose(c.tailUp ? 'tailup' : 'walk'); const tv = min(vmax, d / slow * .6 + .05) * (abs(e) > 1.1 ? .35 : 1); c.v += cl(tv - c.v, -4.5 * dt, 2.6 * dt); const wt = cl(e * 5, -3.6, 3.6) * min(1, .4 + c.v); c.w += (wt - c.w) * (1 - exp(-dt * 9)); c.yaw = wrap(c.yaw + c.w * dt);
    let nx = c.pos.x + sin(c.yaw) * c.v * dt, nz = c.pos.z + cos(c.yaw) * c.v * dt; if (!walk(nx, nz) && walk(c.pos.x, c.pos.z)) { const a = want, x1 = nx, z1 = nz; nx = c.pos.x + sin(a) * c.v * dt; nz = c.pos.z + cos(a) * c.v * dt; if (!walk(nx, nz)) { const ax = abs(x1 - c.pos.x) > abs(z1 - c.pos.z); if (walk(ax ? x1 : c.pos.x, ax ? c.pos.z : z1)) { nx = ax ? x1 : c.pos.x; nz = ax ? c.pos.z : z1; } else if (walk(ax ? c.pos.x : x1, ax ? z1 : c.pos.z)) { nx = ax ? c.pos.x : x1; nz = ax ? z1 : c.pos.z; } } if (!walk(nx, nz)) { const q = nav.nearest?.(nx, nz); if (q) { nx = q.x ?? q[0]; nz = q.z ?? q[2] ?? q[1]; if (hypot(nx - c.pos.x, nz - c.pos.z) > .2) { nx = c.pos.x; nz = c.pos.z; } } } } c.jam = c.v > .25 && hypot(nx - c.pos.x, nz - c.pos.z) < c.v * dt * .4 ? (c.jam || 0) + dt : max(0, (c.jam || 0) - dt); c.pos.x = nx; c.pos.z = nz; return d;
  }
  /** walk round something she could step past but the cat could not */
  function detour(c, x, z, dt) { if (c.jam > .4 && nav?.path) { c.det = route(c.pos, { x, y: c.pos.y, z }); c.jam = 0; } const w = c.det?.[0]; if (!w) return false; if (steer(c, w[0], w[1], 2.4, dt, .12) < .42) c.det.shift(); if (c.jam > .4) { c.det = null; c.jam = 0; } return true; }
  function stop(c, dt) { c.v = max(0, c.v - 3.5 * dt); c.w *= exp(-dt * 8); if (c.v > 0) { const nx = c.pos.x + sin(c.yaw) * c.v * dt, nz = c.pos.z + cos(c.yaw) * c.v * dt; if (walk(nx, nz)) { c.pos.x = nx; c.pos.z = nz; } } }
  function idle(c, dt) {   // rest routine: stand, sit, wash, stretch, curl up
    c.idleT += dt; const p = c.pose; if (c.act?.n === 'bow') { c.setPose('bow'); return; } if (p === 'walk' || p === 'tailup' || p === 'stand' || p === 'rub' || p === 'arch' || (p === 'bow')) { if (p !== 'stand' && c.poseT > .1) c.setPose('stand'); if (c.pose === 'stand' && c.poseT > .5 + c.i * .45) { c.setPose('sit'); c.next = 3.5 + random() * 5; } return; }
    c.next -= dt; if (c.next > 0) return;
    if (p === 'sit') { const u = random(); if (u < .52) { c.setPose('lick'); c.next = 4 + random() * 4; } else if (u < .66) { c.act = { n: 'bow', t: 0, d: 2.4 }; c.next = 3; } else if (c.idleT > 12 + c.i * 5) { c.setPose('curl'); c.next = 16 + random() * 22; } else c.next = 3 + random() * 4; }
    else { c.setPose('sit'); c.next = 4 + random() * 6; }
  }
  function catStep(c, dt) {
    const dp = hypot(prin.x - c.pos.x, prin.z - c.pos.z), near = dp < 4.5 && abs(prin.y - c.pos.y) < 1.4; if (c.act) { c.act.t += dt; if (c.act.t > c.act.d) { c.act = null; if (c.pose === 'bow') c.setPose('stand'); } }
    c.tailUp = near && c.state !== 'hide' && c.i !== 2; const busy = c.act && c.act.n !== 'rub';
    if (c.state === 'hide') { c.poseT += 0; idleHidden(c, dt); }
    else if (c.state === 'out') { if (c.delay > 0) { c.delay -= dt; if (c.delay < .9) c.setPose('stand'); } else { c.idleT += dt; const w = c.way[0]; if (w && detour(c, c.spot.x, c.spot.z, dt)) { if (!c.det?.length) c.way.length = 0; } else if (!w) { c.state = 'rest'; c.idleT = 0; } else if (steer(c, w[0], w[1], c.i === 1 ? 1.5 : 1.05, dt, c.way.length > 1 ? .12 : .4) < (c.way.length > 1 ? .36 : .24)) c.way.shift(); if (c.idleT > 1.5 && c.way.length < 9 && dp > 4.2 && dp < 14 && pspd > .5 && follow) join(c); } }
    else if (c.act?.n === 'rub') { const a = c.act, r0 = a.phase | 0; if (pspd > .35 || dp > 3.5) { c.act = null; } else if (r0 === 0) { const sx = prin.x + a.ox, sz = prin.z + a.oz; if (steer(c, sx, sz, .9, dt, .3) < .12 || a.t > 6) { a.phase = 1; a.p = 0; a.d = a.t + 3.4; a.y0 = atan2(prin.x - c.pos.x, prin.z - c.pos.z) + (a.sd) * 1.15; } } else { c.setPose('rub'); a.p += dt; const e = wrap(a.y0 - c.yaw); c.w = cl(e * 3, -1.6, 1.6); c.yaw = wrap(c.yaw + c.w * dt); const v = a.p < 2.6 ? .16 : 0; c.v += cl(v - c.v, -dt, dt); const nx = c.pos.x + sin(c.yaw) * c.v * dt, nz = c.pos.z + cos(c.yaw) * c.v * dt; if (walk(nx, nz) && hypot(nx - prin.x, nz - prin.z) > .27) { c.pos.x = nx; c.pos.z = nz; } } }
    else if (yielding(c, dp)) { const l = c.yd, x = c.pos.x + l.x * .8, z = c.pos.z + l.z * .8; steer(c, x, z, 1.7, dt, .2); c.idleT = 0; c.going = false; if (c.state === 'follow') c.s = max(c.s, closest(c.pos)); }
    else if (busy) stop(c, dt);
    else if (c.state === 'follow' && follow) {
      const k = cats.filter(o => o.state === 'follow' && o.rank < c.rank).length; const goal = tl - (1.35 + 1.05 * k); c.s = max(c.s, trail[0]?.s ?? 0); c.ct = (c.ct ?? 0) - dt; if (c.ct < 0) { c.ct = .4; const q = min(closest(c.pos), goal); if (q > c.s + .5) c.s = q; } const gap = goal - c.s;
      if (!c.going && gap > .55) c.going = true; if (c.going && gap < .05) c.going = false;
      const look = .42 + c.v * .24; if (c.going && at(min(c.s + look, goal), tp) && detour(c, tp.x, tp.z, dt)) { c.idleT = 0; } else if (c.going && tp.on) { const lat = (c.i - 1) * .17; let x = tp.x + tp.nx * lat, z = tp.z + tp.nz * lat; if (!walk(x, z)) { x = tp.x; z = tp.z; }
        for (const o of cats) if (o !== c) { const ex = c.pos.x - o.pos.x, ez = c.pos.z - o.pos.z, d = hypot(ex, ez); if (d < .55 && d > .01) { x += ex / d * (.55 - d) * .9; z += ez / d * (.55 - d) * .9; } } if (dp < .7) { x += (c.pos.x - prin.x) / dp * (.7 - dp) * 1.3; z += (c.pos.z - prin.z) / dp * (.7 - dp) * 1.3; }
        const vm = cl(gap * 1.5, .35, max(gap > 1.4 ? 2.4 : 1.15, min(3.7, pspd * 1.25 + (gap > 1.4 ? 1.1 : .1)))); steer(c, x, z, vm, dt, gap < 1 ? .25 : .12); c.idleT = 0; const ds = hypot(tp.x - c.pos.x, tp.z - c.pos.z); if (ds < look + .5) c.s += (min(c.s + look, goal) - c.s) * sat(dt * max(c.v, .2) / look); else if (ds > 4) { c.s = min(goal, c.s + dt * 2); } }
      else { stop(c, dt); idle(c, dt); }
      if (dp > 24) { c.state = 'rest'; c.idleT = 0; } }
    else { stop(c, dt); if (c.state === 'rest' && awake && follow && (near || (dp < 11 && pspd > .5 && !c.met)) && c.idleT > .8) join(c); idle(c, dt); }
    if (dp < .34 && dp > .01 && c.state !== 'hide' && prin.y > -50) { const k = .34 - dp, x = c.pos.x + (c.pos.x - prin.x) / dp * k, z = c.pos.z + (c.pos.z - prin.z) / dp * k; if (walk(x, z)) { c.pos.x = x; c.pos.z = z; } }
    // keep bodies apart when standing
    for (const o of cats) if (o !== c && c.state !== 'hide' && o.state !== 'hide') { const ex = c.pos.x - o.pos.x, ez = c.pos.z - o.pos.z, d = hypot(ex, ez); if (d < .42 && d > .01 && c.v > .02) { const k = (.42 - d) * min(1, dt * 12); if (walk(c.pos.x + ex / d * k, c.pos.z + ez / d * k)) { c.pos.x += ex / d * k; c.pos.z += ez / d * k; } } }
    // looks at her when she is near, otherwise at the harbour
    c.lookT = (c.lookT ?? 1) - dt; if (c.lookT < 0) { c.lookT = 1.2 + random() * 3.5; c.lk = near && random() < .72 ? 1 : 0; c.ly = (random() - .5) * 1.3; c.lp = (random() - .5) * .25; } let ly = c.ly || 0, lp = c.lp || 0; if ((c.lk || c.act?.n === 'meow') && near) { ly = cl(wrap(atan2(prin.x - c.pos.x, prin.z - c.pos.z) - c.yaw), -1.25, 1.25); lp = -cl(atan2(prin.y + 1.05 - c.pos.y - .42, max(dp, .4)), -.2, .62); } if (c.v > .2) { ly *= .35; lp *= .3; } if (c.pose === 'lick' || c.pose === 'bow' || c.pose === 'rub') { ly = 0; lp = 0; } const kl = 1 - exp(-dt * 7); c.lookY += (ly - c.lookY) * kl; c.lookP += (lp - c.lookP) * kl;
    const gy = hgt(c.pos.x, c.pos.z, c.pos.y); c.pos.y += (gy - c.pos.y) * (1 - exp(-dt * 10)); const l = .16 * c.r.scale, sl = atan2(hgt(c.pos.x + sin(c.yaw) * l, c.pos.z + cos(c.yaw) * l, c.pos.y) - hgt(c.pos.x - sin(c.yaw) * l, c.pos.z - cos(c.yaw) * l, c.pos.y), 2 * l); c.slope += (cl(sl, -.6, .6) - c.slope) * (1 - exp(-dt * 6));
  }
  /** she is walking straight at this cat: step out of her way, to the side it already is on */
  function yielding(c, dp) {
    if (pspd < .4 || dp > 2.6 || (c.state !== 'follow' && c.state !== 'rest')) return false; const l = hypot(pv.x, pv.z) || 1, dx = pv.x / l, dz = pv.z / l, rx = c.pos.x - prin.x, rz = c.pos.z - prin.z, fw = rx * dx + rz * dz, sd = rx * dz - rz * dx; if (fw < -.1 || abs(sd) > .55) return false;
    let k = sd < 0 ? -1 : 1; if (!walk(c.pos.x + dz * k * .7, c.pos.z - dx * k * .7)) k = -k; c.yd = { x: dz * k, z: -dx * k }; return true;
  }
  function join(c) { c.state = 'follow'; c.rank = ++ranks; c.met = true; c.s = closest(c.pos); c.going = false; c.det = null; cats.filter(o => o.state === 'follow').sort((a, b) => b.s - a.s || a.rank - b.rank).forEach((o, i) => { o.rank = i; }); }
  function idleHidden(c, dt) { c.idleT += dt; }
  function closest(p) { let b = 1e9; for (const q of trail) b = min(b, hypot(q.x - p.x, q.z - p.z)); for (let i = trail.length - 1; i >= 0; i--) if (hypot(trail[i].x - p.x, trail[i].z - p.z) < b + .3) return min(trail[i].s, tl - 1.35); return tl - 1.35; }   // latest pass of the trail near this point

  // gulls -------------------------------------------------------------------------------------------
  function launch(g, why) {
    if (g.state !== 'perch') return false; const free = PERCH.map((q, i) => i).filter(i => i !== g.perch && !gulls.some(o => o.perch === i) && hypot(PERCH[i][0] - prin.x, PERCH[i][2] - prin.z) > 6); const sc = i => { const d = hypot(PERCH[i][0] - g.pos.x, PERCH[i][2] - g.pos.z); return abs(d - 11) + (d < 5 ? 30 : 0) + random() * 9 + (PERCH[i][1] > 10 ? 6 : 0); }; free.sort((a, b) => (a.k ?? 0) - 0); let best = -1, bs = 1e9; for (const i of free) { const q = sc(i); if (q < bs) { bs = q; best = i; } } if (best < 0) return false;
    g.perch = best; const q = PERCH[best]; g.A = g.pos.clone(); g.D = V(q[0], q[1], q[2]); const d = V().copy(g.D).sub(g.A), L = hypot(d.x, d.z); let away = why === 'far' ? V(d.x, 0, d.z).normalize() : V(g.A.x - prin.x, 0, g.A.z - prin.z); if (away.lengthSq() < .01) away.set(0, 0, 1); away.normalize(); if (g.A.y < 5) away.z = max(away.z, .35);   // out over the water, not into the houses
    away.normalize(); const side = V(d.z, 0, -d.x).normalize(); if (side.z < 0) side.negate(); const hi = 2.6 + min(L * .16, 5) + max(0, g.D.y - g.A.y) * .3; g.B = g.A.clone().addScaledVector(away, 2.5 + L * .22).addScaledVector(side, L * .22); g.B.y += hi; const ap = V(d.x, 0, d.z).normalize(); g.C = g.D.clone().addScaledVector(ap, -(3.0 + L * .16)).addScaledVector(side, L * .30 + 1.5); g.C.y = max(g.D.y + 1.6, mix(g.A.y, g.D.y, .8) + hi * .55); g.yaw0 = atan2(g.B.x - g.A.x, g.B.z - g.A.z); g.state = 'crouch'; g.st = 0; g.u = 0; g.spd = 2.2; g.preenT = 0; g.idle = 0; bus?.emit('gull', { i: g.i, why, pos: g.pos.clone() }); return true;
  }
  const dv = V(), dv2 = V();
  function gullStep(g, dt) {
    g.t += dt; g.st = (g.st || 0) + dt; const e = (k, v, r) => { g[k] += (v - g[k]) * (1 - exp(-dt * r)); };
    if (g.state === 'perch') { g.perchLife(dt); e('crouch', 0, 6); e('bp', -.42, 5); e('air', 0, 12); e('pitch', 0, 8); e('bank', 0, 8); g.fold = min(1, g.fold + dt * 2.3); g.legs = 1; e('nk', 0, 5); const d = hypot(prin.x - g.pos.x, prin.z - g.pos.z); if (d < 2.5 && abs(prin.y - g.pos.y) < 2.2 && g.idle > .3) launch(g, 'near'); else if (g.idle > (g.stay ||= 45 + random() * 70)) { g.stay = 45 + random() * 70; launch(g, 'far'); } return; }
    if (g.state === 'crouch') { e('crouch', 1, 16); e('preen', 0, 14); e('hy', 0, 12); e('bp', -.25, 10); g.yaw += wrap(g.yaw0 - g.yaw) * (1 - exp(-dt * 12)); g.fold = max(.45, 1 - g.st * 2.6); g.flap = -.4; g.amp = 1; if (g.st > .22) { g.state = 'fly'; g.st = 0; g.flap = -.5; } return; }
    if (g.state === 'fly' || g.state === 'cross') {
      const cross = g.state === 'cross'; g.fold = max(0, g.fold - dt * 5.5); e('air', 1, 14); e('crouch', 0, 10); dbez(dv, g.A, g.B, g.C, g.D, g.u); const len = max(dv.length(), .5); const rem = (1 - g.u) * len; const vt = cross ? 8.5 : min(2.6 + g.st * 5, 8.5, 1.9 + rem * .85); g.spd += cl(vt - g.spd, -9 * dt, 7 * dt); g.u = min(1, g.u + g.spd * dt / len); bez(g.pos, g.A, g.B, g.C, g.D, g.u); dbez(dv, g.A, g.B, g.C, g.D, min(g.u, .985));
      const ny = atan2(dv.x, dv.z), hv = hypot(dv.x, dv.z), slope = atan2(dv.y, hv); const wy = wrap(ny - g.yaw); const rr = wy * min(1, dt * 7); g.yaw = wrap(g.yaw + rr); const land = !cross && rem < 2.6 ? ss(2.6, .5, rem) : 0; e('bank', cl(-(rr / max(dt, 1e-3)) * .75, -.85, .85) * (1 - land), 5); e('bp', mix(-.06, -.85, land), 8); e('pitch', cl(-slope * .7, -.6, .45) * (1 - land), 6); e('legs', land > .15 || g.st < .25 ? 1 : 0, 7); e('hy', 0, 5); e('hp', 0, 5); e('nk', .16 * (1 - land), 4); g.tailP = mix(.02, .35, land);
      // beats: quick on take-off and landing, long glides when level or going down
      const climb = slope > .06 || g.st < 1.5 || land > .05 || g.spd < 4.5; g.glide = (g.glide ?? 0) - dt; if (!climb && g.glide < -2.4) g.glide = 1.2 + random() * 1.6; const gl = !climb && g.glide > 0; e('amp', gl ? 0 : land > .1 ? 1.12 : climb ? 1.08 : .72, gl ? 3 : 6); g.flap += dt * 2 * PI * (g.st < .9 ? 4.0 : land > .05 ? 3.8 : climb ? 3.1 : 2.6); g.pos.y += sin(g.flap) * .022 * g.amp * (1 - land);
      if (g.u >= 1) { if (cross) { g.state = 'away'; g.mesh.visible = false; g.wait = 26 + random() * 30; } else { g.pos.copy(g.D); g.state = 'perch'; g.st = 0; g.idle = 0; g.air = 0; g.crouch = .9; g.legs = 1; g.pitch = 0; g.flap = 1.2; g.amp = .5; } } return; }
    if (g.state === 'away') { g.wait -= dt; if (g.wait < 0 && camera && prin.y > -50) { // one bird crosses in front of the moon
      const M = ctx.U?.uMoonDir?.value || V(.429, .407, .807), D = 34, c = V().copy(camera.position).addScaledVector(M, D), sd = V(M.z, 0, -M.x).normalize().multiplyScalar(random() < .5 ? 1 : -1); g.A = c.clone().addScaledVector(sd, -26).add(V(0, -2.5, 0)); g.B = c.clone().addScaledVector(sd, -8).add(V(0, 1.0, 0)); g.C = c.clone().addScaledVector(sd, 8).add(V(0, .2, 0)); g.D = c.clone().addScaledVector(sd, 30).add(V(0, 3.5, 0)); g.u = 0; g.st = 2; g.spd = 8; g.state = 'cross'; g.fold = 0; g.air = 1; g.legs = 0; g.yaw = atan2(sd.x, sd.z); g.mesh.visible = true; } }
  }
  // rig updates are thinned out with distance; nothing is posed while out of view
  const fr = new THREE.Frustum(), pm = new THREE.Matrix4(), sph = new THREE.Sphere(); let frame = 0; const stats = { posed: 0 };
  function pose(a, dt, r) { a.acc += dt; if (!a.mesh.visible) return; let n = 1; if (camera) { const d = camera.position.distanceTo(a.pos); n = d > 55 ? 6 : d > 32 ? 4 : d > 18 ? 2 : 1; sph.center.copy(a.pos); sph.radius = r; if (!fr.intersectsSphere(sph)) { a.mesh.position.copy(a.pos); a.skip = true; a.relax?.(dt); a.acc = 0; return; } } if (a.skip) { a.skip = false; } else if ((frame + a.i) % n) { a.mesh.position.copy(a.pos); a.mesh.rotation.y = a.yaw; return; } a.apply(min(a.acc, .25)); a.acc = 0; stats.posed++; }
  const find = o => { if (!o) return null; if (o instanceof Cat || o instanceof Gull) return o; if (o.obj) return find(o.obj); let x = o; while (x) { if (x.userData?.pick) return x.userData.pick; x = x.parent; } return null; };
  const api = {
    cats, gulls, moonGull, stats, counts: { cats: cats.length, gulls: gulls.length },
    pickables: [...cats.map(c => ({ obj: c.mesh, radius: .42, kind: 'cat', animal: c })), ...gulls.map(g => ({ obj: g.mesh, radius: .40, kind: 'gull', animal: g }))],
    wakeCats() { if (awake) return; awake = true; cats.forEach((c, i) => { c.state = 'out'; c.delay = .5 + [.4, 1.6, 2.6][i]; c.way = [...c.out, ...route(c.out.length ? { x: c.out.at(-1)[0], y: 1.2, z: c.out.at(-1)[1] } : c.pos, c.spot)]; c.idleT = 0; }); },
    setFollow(b) { follow = !!b; if (!b) cats.forEach(c => { if (c.state === 'follow') { c.state = 'rest'; c.idleT = 0; } }); },
    /** back to the opening scene */
    reset() { awake = false; follow = true; ranks = 0; cats.forEach(c => { c.met = false; c.det = null; c.jam = 0; }); trail.length = 0; tl += 100; cats.forEach((c, i) => { c.state = 'hide'; c.pos.copy(c.home); c.yaw = H[i].yaw; c.v = c.w = 0; c.act = null; c.going = false; c.walkW = 0; c.pose = i === 0 ? 'sit' : 'curl'; c.init = false; c.slope = 0; c.feet.forEach(f => c.homeFoot(f, f.plant)); }); },
    /** put everyone in place at once (used when a later stage is opened directly) */
    settle(x, z) { awake = true; cats.forEach((c, i) => { c.state = 'rest'; if (x != null) { c.pos.set(x + (i - 1) * .9, c.pos.y, z + .3 * (i % 2)); const h = nav?.height?.(c.pos.x, c.pos.z); if (h != null && isFinite(h)) c.pos.y = h; } else c.pos.copy(c.spot); c.pose = 'sit'; c.next = 2; c.init = false; c.v = 0; c.feet.forEach(f => c.homeFoot(f, f.plant)); }); },
    poke(o) {
      const a = find(o); if (!a) return null; if (a.kind === 'gull') { launch(a, 'poke'); return 'fly'; } if (a.kind !== 'cat') return null; const dp = hypot(prin.x - a.pos.x, prin.z - a.pos.z); a.pk = (a.pk ?? a.i) + 1; let n = ['meow', 'bow', 'rub'][a.pk % 3]; if (a.state === 'hide' || a.state === 'out') n = 'meow'; if (n === 'rub' && (dp > 3 || pspd > .35)) n = 'meow'; if (a.pose === 'curl' && n === 'rub') n = 'bow';
      if (n === 'meow') { a.act = { n, t: 0, d: 1.25 }; if (a.pose === 'lick' || a.pose === 'curl') { a.setPose('sit'); a.act.t = -.45; a.next = 4; } } else if (n === 'bow') a.act = { n, t: 0, d: 2.7 }; else { const sd = random() < .5 ? 1 : -1, an = atan2(a.pos.x - prin.x, a.pos.z - prin.z); a.act = { n, t: 0, d: 10, sd, ox: sin(an) * .42, oz: cos(an) * .42 }; }
      bus?.emit('cat', { i: a.i, act: n, pos: a.pos.clone() }); return n;
    },
    /** nearest animal to a world point (for tap assist) */
    near(p, r = .6) { let b = r, x = null; for (const a of [...cats, ...gulls]) { const d = a.pos.distanceTo(p); if (d < b) { b = d; x = a; } } return x; },
    update(dt, princessPos, princessSpeed) {
      dt = min(dt, .1); frame++; stats.posed = 0; if (princessPos) { const d = hypot(princessPos.x - prin.x, princessPos.z - prin.z); pspd = princessSpeed ?? (prin.y < -50 ? 0 : mix(pspd, d / max(dt, 1e-3), .2)); if (d < 1) pv.lerp(_a.set((princessPos.x - prin.x) / max(dt, 1e-3), 0, (princessPos.z - prin.z) / max(dt, 1e-3)), .3); prin.copy(princessPos); crumb(prin); }
      if (camera) { pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); fr.setFromProjectionMatrix(pm); }
      for (const c of cats) { catStep(c, dt); pose(c, dt, 1.6); } for (const g of gulls) { gullStep(g, dt); pose(g, dt, 1.6); } gullStep(moonGull, dt); pose(moonGull, dt, 1.6);
    },
  };
  return api;
}

export const _dev = { Cat, Gull, POSE, Rig, VERT, GULLFRAG, PERCH };
