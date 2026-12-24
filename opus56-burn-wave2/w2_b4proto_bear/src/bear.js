// bear.js — the mountain that is a sleeping white bear: how it breathes, twitches and sneezes, and how its hair and the snow on it are lit
import * as THREE from 'three';
import { mat, consts } from './b4/glsl.js';
import { oklch } from './b4/color.js';
const C = (l, c, h) => consts.v3(oklch(l, c, h)), v3 = a => `vec3(${a.map(x => x.toFixed(5)).join(',')})`;
// what the bear is doing right now; everything is set from main.js once per frame
export const B = {
  mB: { value: new THREE.Matrix4() }, uBr: { value: new THREE.Vector2() } /* chest, belly: 0 out … 1 in, more for the big breath */, uHd: { value: new THREE.Vector4() } /* head: pitch, yaw, roll, lift */, uEar: { value: new THREE.Vector2() }, uFace: { value: new THREE.Vector4() } /* jaw, wrinkled nose, eyes open, eyes squeezed */,
  uRip: { value: new THREE.Vector4(-99, 0, 0, 0) } /* the jolt that runs through the body: place, size, puffed-up hair, - */, uCov: { value: new THREE.Vector4(1, -99, 0, 0) } /* snow lying on the bear: amount, front that shakes it off */, uTch: { value: new THREE.Vector4(0, 0, 0, 0) }, uTd: { value: new THREE.Vector3() }, uLook: { value: new THREE.Vector2() }
};
let J, POSE;
const setup = j => { J = j; POSE = /* glsl */`
uniform mat4 mB;uniform vec2 uBr,uEar;uniform vec4 uHd,uFace,uRip,uCov,uTch;uniform vec3 uTd;
const vec3 HC=${v3(j.HC)},HX=${v3(j.HX)},HY=${v3(j.HY)},HZ=${v3(j.HZ)};const float HS=${j.HS.toFixed(4)};
vec3 toH(vec3 p){p-=HC;return vec3(dot(p,HX),dot(p,HY),dot(p,HZ))/HS;} vec3 frH(vec3 h){return HC+(HX*h.x+HY*h.y+HZ*h.z)*HS;} vec3 frHd(vec3 h){return HX*h.x+HY*h.y+HZ*h.z;} vec3 toHd(vec3 h){return vec3(dot(h,HX),dot(h,HY),dot(h,HZ));}
void rotZ(inout vec3 p,float a){float s=sin(a),c=cos(a);p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);} void rotX(inout vec3 p,float a){float s=sin(a),c=cos(a);p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);} void rotY(inout vec3 p,float a){float s=sin(a),c=cos(a);p.xz=vec2(p.x*c+p.z*s,p.z*c-p.x*s);}
float opened(vec3 p){vec3 h=toH(p);return smoothstep(.17,.46,uHd.w+.25*uFace.x)*smoothstep(3.9,2.4,length(h-vec3(.2,-1.2,0.)))*smoothstep(.3,-.5,h.y);}
float cover(vec3 p,vec3 n){float up=smoothstep(.30,.78,n.y+.45*(vnoise3(p*.9)-.5)+.25*(vnoise3(p*2.3+7.)-.5));vec3 h=toH(p);float hd=smoothstep(3.6,2.6,length(h-vec3(.6,0.,0.)));up*=1.-hd*smoothstep(-.9,.1,h.x+.7*(vnoise3(p*1.9+3.)-.5));float d=length(p-frH(vec3(3.,0.,0.)));return up*mix(uCov.x,uCov.z,smoothstep(1.2,-1.2,d-uCov.y));}
// p: resting place, W: head, jaw, ear, muzzle. n and f are turned along with it
vec3 pose(vec3 p,vec4 W,inout vec3 n,inout vec3 f){vec3 p0=p;
 if(W.x>.004){vec3 h=toH(p),hn=toHd(n),hf=toHd(f);float sd=h.z<0.?-1.:1.;
  if(W.y>.004){vec3 pv=vec3(.1,-.95,0.);float a=-uFace.x*W.y;h-=pv;rotZ(h,a);rotZ(hn,a);h+=pv;}
  if(W.w>.004){float w=W.w*uFace.y;h.y+=.10*w*smoothstep(-1.2,.2,h.y);h.x-=.08*w;h.z*=1.+.07*w;}
  float br=uFace.w*exp(-dot((h.xy-vec2(1.6,.95))*vec2(1.,1.5),(h.xy-vec2(1.6,.95))*vec2(1.,1.5)))*smoothstep(1.9,.8,abs(h.z));h.y-=.20*br;h.x+=.06*br; // the brows come down in the squeeze
  if(W.z>.004){float a=(sd<0.?uEar.x:uEar.y);vec3 pv=vec3(-.35,1.05,sd*1.35);h-=pv;float k=W.z;rotX(h,sd*a*k);rotX(hn,sd*a*k);rotX(hf,sd*a*k);rotY(h,-sd*a*.55*k);rotY(hn,-sd*a*.55*k);h+=pv;}
  p=mix(p,frH(h),W.x);n=mix(n,frHd(hn),W.x);f=mix(f,frHd(hf),W.x);
  vec3 N=vec3(3.7,3.2,-.5);vec3 q=p-N,qn=n,qf=f;q=vec3(dot(q,HX),dot(q,HY),dot(q,HZ));qn=toHd(qn);qf=toHd(qf);float a=uHd.x*W.x,b=uHd.y*W.x,c=uHd.z*W.x;rotZ(q,a);rotY(q,b);rotX(q,c);rotZ(qn,a);rotY(qn,b);rotX(qn,c);rotZ(qf,a);rotY(qf,b);rotX(qf,c);p=N+frHd(q);n=frHd(qn);f=frHd(qf);p.y+=uHd.w*W.x;}
 // breathing: the ribs widen first, then the belly
 float w=smoothstep(.2,4.,p0.y)*(1.-W.x);float ch=exp(-pow((p0.x-1.6)/3.6,2.)),be=exp(-pow((p0.x+3.4)/4.6,2.));float s=(ch*uBr.x*.75+be*uBr.y);p+=vec3((p0.x+1.)*.022,.62*smoothstep(0.,8.,p0.y)+.06,(p0.z)*.055)*s*w;
 // the jolt of the sneeze runs from the nose to the tail
 float dn=length(p0-frH(vec3(2.5,0.,0.)));float x=dn-uRip.x;float r=uRip.y*exp(-x*x*.42)*smoothstep(0.,1.2,p0.y);p+=n*r*.42+vec3(.10,-.05,.12)*r;
 if(uTch.w>.001){vec3 d=p0-uTch.xyz;float k=uTch.w*exp(-dot(d,d)*.9);p-=n*k*.16;}
 return p;}
vec3 rest(vec4 q){return vec3(${j.lo.map(x => x.toFixed(3)).join(',')})+q.xyz*${j.sz.toFixed(3)};}`; };
// the light on the bear: evening sun, sky, and the warm town at its feet
const LIT = /* glsl */`
vec3 bearLight(vec3 w,vec3 n,vec3 pl,float ao,float sv,float wrap){vec3 a=ambient(n)*(.10+1.02*ao)*vec3(1.02,1.,1.03);float ns=dot(n,uSun);vec3 s=uSunC*uSunK*sv*max(vec3(0.),(vec3(ns)+wrap*vec3(1.25,1.,.85))/(1.+wrap))/PI;float g=exp(-max(0.,pl.y)*.62)*smoothstep(-.95,.65,-n.y*.8+n.z*.55);vec3 t=uLampC*uP*(.115*g*(.35+.65*ao)+.012)*(1.+.05*sin(uTime*.9));return a+s*1.08+t;}
const vec3 FUR=${C(.955, .010, 90)},ROOT=${C(.74, .045, 285)},SNOW=${C(.965, .014, 244)};
float blush(vec3 h){vec3 a=vec3(h.x,h.y,abs(h.z))-vec3(1.15,-.52,1.75);return exp(-dot(a*vec3(.8,1.7,1.25),a*vec3(.8,1.7,1.25))*1.5);}
float innerEar(vec3 h){vec3 a=vec3(h.x,h.y,abs(h.z))-vec3(-.02,1.74,1.66);return smoothstep(.80,.40,length(a.yz))*smoothstep(-.35,.05,a.x+.25*a.y);}
vec3 coat(vec3 h,float wh,float er){vec3 c=FUR;if(wh>.5){c=mix(c,${C(.80, .105, 18)},.40*blush(h));c=mix(c,${C(.76, .085, 20)},.60*smoothstep(.45,.85,er)*innerEar(h));}return c;}
`;
// ---------------------------------------------------------------- the skin under the hair, with the sleeping face drawn on it as curves
const skin = kind => mat({ uniforms: B, vs: POSE + /* glsl */`
in vec4 aN,aF,aW;out vec3 vW,vN,vP,vH;out vec4 vX;out float vCv,vO,vM;
void main(){vec3 p=rest(position4),n=normalize(aN.xyz),f=aF.xyz;vP=p;vH=toH(p);vec3 n0=n;float cv=${kind ? '0.' : 'cover(p,n)'};vec3 q=pose(p,aW,n,f);q+=n*cv*.20;vCv=cv;vec4 w=mB*vec4(q,1.);vW=w.xyz;vN=mat3(mB)*n;vO=opened(vP);vX=vec4(mix(max(0.,aF.w),max(.46,aF.w),vO),mix(max(0.,aN.w),max(.65,aN.w),vO),aW.x,aW.z);vM=smoothstep(.10,-.10,dot(toHd(n0),normalize((vH-vec3(2.,-1.42,0.))/vec3(2.4,.30,.81))));gl_Position=projectionMatrix*viewMatrix*w;}`.replace('position4', 'vec4(position,1.)'), fs: LIT + /* glsl */`in vec3 vW,vN,vP,vH;in vec4 vX;in float vCv,vO,vM;uniform vec4 uFace;uniform vec2 uLook;
float seg(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r0,r1,h);}
void main(){vec3 n=normalize(vN),V=normalize(cameraPosition-vW);vec3 h=vH;float st=vO*smoothstep(.02,.30,vX.z*(1.-vX.z)*2.);float ao=mix(vX.x,.58,st),sv=vX.y*(1.-st);vec3 c;
${kind === 'nose' ? /* glsl */`
 vec3 a=vec3(h.x-3.42,h.y+.05,abs(h.z)-.25);float hole=smoothstep(1.35,.75,length(a/vec3(.20,.10,.135)));vec3 alb=mix(${C(.30, .035, 330)},${C(.17, .03, 320)},hole);float gr=vnoise3(h*38.);vec3 nn=normalize(n+(gr-.5)*.10);vec3 L=bearLight(vW,nn,vP,ao,max(sv,.35),.1);vec3 R=reflect(-V,nn);float F=.05+.55*pow(1.-sat(dot(nn,V)),4.);c=alb*L+(envRef(R,4.)*F*.9+uSunC*uSunK*max(sv,.4)*pow(sat(dot(nn,normalize(V+uSun))),26.)*.22+ambient(normalize(R+vec3(0.,.4,0.)))*.16*smoothstep(.2,.9,R.y))*(1.-smoothstep(0.,.35,hole));`
  : kind === 'tongue' ? /* glsl */` c=${C(.74, .115, 14)}*bearLight(vW,n,vP,.62,.22,.5);`
  : /* glsl */`
 vec3 alb=coat(h,vX.z,vX.w);float g=vnoise3(vP*vec3(7.,16.,16.))*.6+vnoise3(vP*vec3(17.,33.,33.))*.4;alb*=.86+.20*g;alb=mix(alb,SNOW,vCv);if(vCv>.05){float e=.05;vec3 q=vP*vec3(1.1,2.4,2.4);float a0=vnoise3(q)+.5*vnoise3(q*2.7),ax=vnoise3(q+vec3(e,0.,0.))+.5*vnoise3((q+vec3(e,0.,0.))*2.7),ay=vnoise3(q+vec3(0.,e,0.))+.5*vnoise3((q+vec3(0.,e,0.))*2.7),az=vnoise3(q+vec3(0.,0.,e))+.5*vnoise3((q+vec3(0.,0.,e))*2.7);n=normalize(n-(vec3(ax,ay,az)-a0)/e*.30*vCv);alb*=.93+.10*a0;}
 float mouth=${kind === 'jaw' ? 'smoothstep(-1.02,-.92,h.y)*smoothstep(.1,.5,h.x)*step(.4,n.y)' : 'step(.35,h.x)*smoothstep(1.13,1.0,length((h-vec3(2.,-1.42,0.))/vec3(1.55,.55,.90)))*vX.z*vM'};alb=mix(alb,${C(.50, .105, 14)},mouth);
 float sm=smoothstep(.60,.36,length(vec2(h.y-.30,(abs(h.z)-1.02)*.7)))*step(.7,h.x)*vX.z;vec3 L=bearLight(vW,n,vP,mix(ao,max(ao,.85),sm),sv,.24);c=alb*L;
 // under tufts the skin is in their shade, except on the bare lids
 c*=mix(vec3(.80,.80,.86),vec3(1.),max(sm,vCv));
 ${kind === 'jaw' ? '' : /* glsl */`if(vX.z>.5&&h.x>.75&&abs(h.y-.3)<.75){vec2 e=vec2((abs(h.z)-1.02)/.46,(h.y-.30)/.46);float aa=fwidth(e.x)+fwidth(e.y)+1e-4;float op=uFace.z,sq=uFace.w;
  // asleep: one soft curve with three lashes; squeezed: a tight arrow; half awake: a dark, shining eye between two lids
  float yc=-.42+.62*e.x*e.x;float cl=abs(e.y-yc)/sqrt(1.+1.54*e.x*e.x)-mix(.085,.035,abs(e.x));cl=max(cl,abs(e.x)-.97);for(int i=0;i<3;i++){float x=.55+.20*float(i);vec2 a=vec2(x,-.42+.62*x*x);cl=min(cl,seg(e,a,a+vec2(.15+.05*float(i),-.20+.045*float(i)),.045,.012));}
  float gt=min(seg(e,vec2(.80,.42),vec2(-.62,-.03),.055,.095),seg(e,vec2(.80,-.48),vec2(-.62,-.03),.055,.095));float ln=mix(cl,gt,smoothstep(.35,.65,sq));vec3 ink=${C(.27, .05, 30)};
  if(op>.02){vec2 o=e-vec2(0.,.10);float R=.56,disc=R-length(o*vec2(1.02,1.));float lidY=mix(-.60,.80,op)-.34*e.x-.42*e.x*e.x;float in_=min(disc,lidY-e.y);float m=smoothstep(-aa,aa,in_);vec2 g2=o-vec2(uLook.x,uLook.y);float hy=min(.20,mix(-.72,.46,op));
   vec3 ec=mix(${C(.15, .025, 35)},${C(.36, .055, 48)},smoothstep(-.02,-.52,g2.y)*smoothstep(.55,.36,length(g2)))*(L*.8+.12);ec+=smoothstep(.20,.46,op)*(smoothstep(.18,.135,length(g2-vec2(-.15,hy)))*vec3(1.,.97,.92)*1.15+smoothstep(.09,.055,length(g2-vec2(.18,-.13)))*vec3(1.,.93,.86)*.75);
   c=mix(c,ec,m);float lid=max(abs(e.y-lidY)/sqrt(1.+pow(.34+.84*e.x,2.))-.05,length(o)-R-.05);float ring=max(abs(disc)-.028,e.y-lidY);float on=smoothstep(.02,.22,op);ln=mix(ln,min(lid,ring),on);}
  c=mix(c,ink*(L*.55+.02),smoothstep(aa,-aa,ln)*.93);}`}`}
 oC=vec4(haze(c,vW),1.);}` });
// ---------------------------------------------------------------- the hair: solid curved tufts, each a little ridge with two flanks
const tuftGeo = () => { const R = [0, .42, .78, 1], W = [.85, 1, .60, 0], p = [], ix = []; for (let r = 0; r < 4; r++) { if (r < 3) for (const x of [-1, 0, 1]) p.push(x * W[r], R[r], x ? 0 : .5 * W[r]); else p.push(0, 1, 0); } for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { const a = r * 3 + c; ix.push(a, a + 1, a + 4, a, a + 4, a + 3); } ix.push(6, 7, 9, 7, 8, 9); return [p, ix]; };
const hair = () => mat({ uniforms: B, opts: { side: THREE.DoubleSide }, vs: POSE + /* glsl */`
in vec4 tP,tN,tF,tW,tX;out vec3 vW,vN,vNb,vP,vH;out vec4 vX;out vec2 vU;out float vR,vCv,vE,vL;
void main(){vec3 b=rest(tP),n=normalize(tN.xyz),f=normalize(tF.xyz);float L=tX.x*1.6,wd=tX.y*.35,rnd=tX.z,v=position.y;vec3 n0=n;float cv=cover(b,n);
 float dn=length(b-frH(vec3(2.5,0.,0.)));float puff=uRip.z*smoothstep(1.,-1.,dn-uRip.x-1.5);float x=dn-uRip.x;puff+=uRip.y*.6*exp(-x*x*.5);L*=(1.-.80*cv)*(1.+.28*puff);
 f+=.05*vec3(sin(uTime*1.1+b.x*2.+b.y),0.,cos(uTime*.9+b.x*1.7))*v;if(uTch.w>.001){vec3 d=b-uTch.xyz;float k=uTch.w*exp(-dot(d,d)*.7);f=normalize(f+uTd*1.6*k);n0=normalize(n0-n*k*.2);}
 vec3 s=normalize(cross(n,f));vec3 dir=normalize(f+n*(.40+.95*puff+.18*(rnd-.5)));float cr=.34*(1.-.7*puff);
 vec3 p=b-n*.02+dir*v*L-n*v*v*L*cr+vec3(0.,-.10*v*v*L,0.)+s*position.x*wd+n*position.z*wd;vec3 nn=normalize(n+s*position.x*.26+f*.20*v),ff=f,nb=n;
 vP=b;vH=toH(p);vec3 q=pose(p,tW,nn,ff);vec4 w=mB*vec4(q,1.);vW=w.xyz;mat3 R=mat3(mB);vN=R*nn;vNb=R*nb;{float o=opened(b),st=o*4.*tW.x*(1.-tW.x);vX=vec4(mix(max(0.,tF.w),mix(max(.50,tF.w),.34,st),o),mix(max(0.,tN.w),max(.65,tN.w),o)*(1.-.8*st),tW.x,puff);}vU=vec2(position.x,v);vR=rnd;vCv=cv;vE=tW.z;vL=smoothstep(.10,.75,tX.x*1.6);gl_Position=projectionMatrix*viewMatrix*w;}`, fs: LIT + /* glsl */`in vec3 vW,vN,vNb,vP,vH;in vec4 vX;in vec2 vU;in float vR,vCv,vE,vL;
void main(){vec3 n=normalize(vN),V=normalize(cameraPosition-vW);float v=vU.y;float st=vnoise(vec2(vU.x*5.5+vR*57.,v*1.6+vR*9.));float fw=fwidth(vU.x);st=mix(st,.5,smoothstep(.25,.7,fw));
 vec3 alb=coat(vH,vX.z,vE);alb=mix(alb*mix(mix(vec3(.93,.92,.95),ROOT*1.12,vL),vec3(1.),smoothstep(0.,.62,v)),alb*1.03,smoothstep(.55,1.,v));alb*=.90+.12*st+.06*(vR-.5);alb=mix(alb,SNOW,vCv*.9);
 vec3 L=bearLight(vW,n,vP,vX.x*mix(mix(.90,.66,vL),1.,smoothstep(0.,.7,v)),vX.y,.22);vec3 c=alb*L;
 // light shines through the thin tips against the sky
 float rim=pow(1.-sat(dot(n,V)),2.2)*smoothstep(.3,1.,v);c+=alb*rim*(ambient(vec3(0.,1.,0.))*.34*vX.x+uSunC*uSunK*vX.y*.05);
 // frost in the hair
 {vec3 g=floor(vP*9.+vec3(vU*3.,vR*40.));float s=hash3(g);float tw=step(.972,s)*pow(sat(.5+.5*sin(uTime*(1.2+2.4*hash3(g+3.))+s*900.)),14.);c+=(uSunC*uSunK*vX.y*.22+ambient(vec3(0.,1.,0.))*.30)*tw*step(.5,v)*(1.+3.*uFest);}
 oC=vec4(haze(c,vW),1.);}` });
export function build(box) {
  setup(box); const g = new THREE.Group(); let tris = 0; for (const k of ['body', 'jaw', 'nose', 'tongue']) { const m = new THREE.Mesh(box.m[k].g, skin(k === 'body' ? '' : k)); m.frustumCulled = false; m.name = k; g.add(m); tris += box.m[k].tris; }
  const t = box.m.tufts.g, [p, ix] = tuftGeo(); t.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); t.setIndex(ix); const m = new THREE.Mesh(t, hair()); m.frustumCulled = false; m.name = 'tufts'; g.add(m); tris += box.m.tufts.n * ix.length / 3; g.tris = tris; return g; }
export const poseGLSL = () => POSE;
// the same movement for a few points on the CPU: the tip of the nose, for the breath and the sneeze
const V = THREE.Vector3; export function nosePoint(o, h = [3.45, -.08, 0]) { const f = B.uFace.value, H = B.uHd.value, X = new V(...J.HX), Y = new V(...J.HY), Z = new V(...J.HZ), N = new V(3.7, 3.2, -.5); const p = new V(...J.HC).addScaledVector(X, h[0] * J.HS).addScaledVector(Y, (h[1] + .1 * f.y) * J.HS).addScaledVector(Z, h[2] * J.HS).sub(N); const q = new V(p.dot(X), p.dot(Y), p.dot(Z)); q.applyAxisAngle(new V(0, 0, 1), H.x).applyAxisAngle(new V(0, 1, 0), H.y).applyAxisAngle(new V(1, 0, 0), H.z); o.copy(N).addScaledVector(X, q.x).addScaledVector(Y, q.y).addScaledVector(Z, q.z); o.y += H.w; return o.applyMatrix4(B.mB.value); }
export const headWorld = (o, h) => o.set(...J.HC).addScaledVector(new V(...J.HX), h[0] * J.HS).addScaledVector(new V(...J.HY), h[1] * J.HS).addScaledVector(new V(...J.HZ), h[2] * J.HS).applyMatrix4(B.mB.value);
