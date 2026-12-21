// プリンセス: 肌（擬似サブサーフェス）・目（角膜屈折つき）・まつげ/眉（1本ずつ立体）・髪・ドレス・骨格アニメ
import * as T from 'three';
import { mat, U } from './common.js';
import { O } from './color.js';
export const SK = /* glsl */`
#include <skinning_pars_vertex>
void skin(inout vec3 p,inout vec3 n){vec4 v=bindMatrix*vec4(p,1.);vec4 k=skinWeight/dot(skinWeight,vec4(1.));mat4 m=k.x*getBoneMatrix(skinIndex.x)+k.y*getBoneMatrix(skinIndex.y)+k.z*getBoneMatrix(skinIndex.z)+k.w*getBoneMatrix(skinIndex.w);m=bindMatrixInverse*m*bindMatrix;p=(m*vec4(p,1.)).xyz;n=mat3(m)*n;}
`;
const MORPH = `in vec3 mB,mS,mW,mO;uniform vec4 uMo;uniform vec4 uEL,uER;void morph(inout vec3 p,float lid){vec3 d=mB*uMo.x+mS*uMo.y+mW*uMo.z+mO*uMo.w;p+=d;if(lid>.02){vec4 e=p.x>0.?uEL:uER;vec3 q=p-e.xyz;float l=length(q),r=e.w*1.045;if(l<r&&uMo.x>.02)p=e.xyz+q/l*r;}}`;
export const SKINF = /* glsl */`
const vec3 H_ROOT=${O(.455, .068, 52)},H_MID=${O(.625, .092, 60)},H_TIP=${O(.765, .092, 70)};
const vec3 S_BASE=${O(.835, .052, 60)},S_RED=${O(.70, .120, 25)},S_LIP=${O(.70, .118, 14)},S_LIPD=${O(.47, .10, 18)},S_LID=${O(.52, .060, 38)};
// 擬似サブサーフェス: 波長ごとに回り込み幅を変え、影の縁に血色を残す
vec3 sssN(float nl,float cv){vec3 w=vec3(.42,.17,.10)*cv;vec3 x=clamp((vec3(nl)+w)/(1.+w),0.,1.);return x*x*(1.6-.6*x)*.62+x*.38;}
vec3 skinShade(vec3 p,vec3 n,vec3 gn,vec3 v,vec3 alb,float ao,float rough,float cv,float spk,float oc){vec3 sl;{float m=winMask(p);sl=m>.001?uSunCol*m*shIce(p):vec3(0.);}float sh=shOpaque(p+gn*.004,7.);vec3 shc=pow(vec3(sh),vec3(.62,.92,1.0));
 float a2=ao*oc;vec3 aoc=pow(vec3(max(a2,.02)),vec3(.62,.92,1.05)); // 遮蔽部は血色を帯びる
 vec3 E=vec3(irr(p,mix(n,gn,.8)).r*.5+irr(p,normalize(gn+v*.5)).r*.5,irr(p,n).g,irr(p,n).b);E=mix(E,lum(E)*vec3(1.12,.975,.918),.74); // 人物は寒色フィルを控えめに（肌の血色を保つ）
 vec3 c=alb*(E*aoc+sl*shc*sssN(dot(mix(n,gn,.5),uSun),cv));
 float nv=sat(dot(n,v));vec3 rf=reflect(-v,n);float so=sat(a2*1.3-.1);float F=.022+.34*pow(1.-nv,5.);
 float dn=smoothstep(-.55,.25,n.y)*mix(.35,1.,smoothstep(-.2,.45,rf.y));c+=(envR(p,rf,rough+.10)*.55+envR(p,rf,rough*.7)*.45)*F*so*spk*dn;
 c+=sl*sh*(specB(n,v,uSun,rough,.028)*.75+specB(n,v,uSun,rough*.62,.028)*.35)*spk;
 c+=irr(p,v)*alb*vec3(1.08,.96,.90)*pow(1.-nv,3.)*.30*a2*mix(.15,1.,dn); // 産毛の柔らかい縁
 return c;}
`;
export function buildPrincess(pk) {
  const R = pk.h.rig, root = new T.Group(), bones = [], by = {}, P = { root, by, mo: new T.Vector4(0, 0, 0, 0), gaze: new T.Vector2(0, 0), mats: [], shadow: [] };
  R.bones.forEach((n, i) => { const b = new T.Bone(); b.name = n; const pi = R.bones.indexOf(R.parent[n] ?? R.parent[i]); const j = R.J[i], pj = pi >= 0 ? R.J[pi] : [0, 0, 0]; b.position.set(j[0] - pj[0], j[1] - pj[1], j[2] - pj[2]); bones.push(b); by[n] = b; b.userData.rest = b.position.clone(); (pi >= 0 ? bones[pi] : root).add(b); });
  root.updateMatrixWorld(true); const skel = new T.Skeleton(bones); P.R = R; P.bones = bones;
  const eL = new T.Vector4(...R.eyes.l), eR = new T.Vector4(...R.eyes.r), mu = { uMo: { value: P.mo }, uEL: { value: eL }, uER: { value: eR } };
  const sg = (n, ex) => { const g = pk.geo(n, ex); if (pk.has(n + '.ji')) { g.setAttribute('skinIndex', new T.BufferAttribute(pk.arr(n + '.ji'), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(pk.arr(n + '.jw'), 4, true)); } else { const c = g.attributes.position.count, a = new Uint8Array(c * 4), w = new Uint8Array(c * 4), h = R.bones.indexOf('head'); for (let i = 0; i < c; i++) { a[i * 4] = h; w[i * 4] = 255; } g.setAttribute('skinIndex', new T.BufferAttribute(a, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(w, 4, true)); } return g; };
  const depthM = (vs, u = {}) => mat({ uniforms: u, vs, fs: 'void main(){oC=vec4(1.);}' , side: T.DoubleSide});
  const add = (g, m, cast) => { const s = new T.SkinnedMesh(g, m); s.frustumCulled = false; root.add(s); s.bind(skel, new T.Matrix4()); if (cast) { P.shadow.push({ src: s, mat: cast }); } return s; };
  P.add = add; P.sg = sg; P.depthM = depthM; P.skel = skel;
  const M4 = { m_blink: 'mB', m_smile: 'mS', m_brow: 'mW', m_open: 'mO' };
  // 肌
  const g = sg('skin', M4), mk = pk.f32('skin.mask'), n = mk.length / 7, A = new Float32Array(n * 4), B = new Float32Array(n * 3); for (let i = 0; i < n; i++) { for (let k = 0; k < 4; k++) A[i * 4 + k] = mk[i * 7 + k]; for (let k = 0; k < 3; k++) B[i * 3 + k] = mk[i * 7 + 4 + k]; } g.setAttribute('aK', new T.BufferAttribute(A, 4)); g.setAttribute('aA', new T.BufferAttribute(B, 3));
  const svs = `in vec4 aK;in vec3 aA;out vec3 vP,vN,vO;out vec4 vK;out vec3 vA;${SK}${MORPH}void main(){vec3 p=position,n=normal;vO=p;vK=aK;vA=aA;morph(p,aA.x);skin(p,n);vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const skinM = mat({ uniforms: mu, vs: svs, fs: SKINF + /* glsl */`in vec3 vP,vN,vO;in vec4 vK;in vec3 vA;void main(){vec3 v=normalize(cameraPosition-vP),gn=normalize(vN);vec3 n=gn;float d=length(cameraPosition-vP);float fd=smoothstep(3.2,.8,d);
 // 毛穴・きめ
 vec3 po=(n3(vO*52.).xyz-.5)*.10+(n3(vO*21.).xyz-.5)*.06;float lip=smoothstep(.30,.62,vK.x);float ln=n3(vec3(vO.x*130.,vO.y*9.,vO.z*30.)).x-.5;n=normalize(n+po*fd*(1.-lip)+vec3(ln*.30,0.,0.)*lip*fd);
 vec3 alb=S_BASE;float mo=n3(vO*7.).x-.5,mo2=n3(vO*19.).y-.5;alb*=1.+mo*.05+mo2*.035;alb=mix(alb,alb*vec3(1.05,.93,.90),sat(.35+mo*1.6)*.5);
 alb=mix(alb,S_RED,sat(vK.y)*.50);alb=mix(alb,S_RED,vK.w*.24);alb=mix(alb,alb*vec3(1.05,.95,.92),smoothstep(-.1,-.7,gn.y)*.8);
 alb=mix(alb,S_LID,sat(vK.z)*.42);
 float cr=sat((vK.x-.5)*2.);vec3 lc=mix(S_LIP,S_LIPD,pow(cr,6.)*.55);lc*=1.+ln*.18;alb=mix(alb,lc,lip*.80);
 {float hs=smoothstep(.02,.95,vA.z+(n3(vec3(vO.x*150.,vO.y*22.,vO.z*22.)).x-.5)*.55*smoothstep(.0,.25,vA.z));alb=mix(alb,mix(H_ROOT,H_MID,.35),hs*.92);} // 頭皮: 生え際は毛流れに沿ってまだらに薄まる
 float rough=mix(.52,.35,lip)-.05*vK.w;float oc=occl(vP,gn)*.0+1.;
 oC=vec4(skinShade(vP,n,gn,v,alb,vA.y,rough,1.,mix(1.,1.35,lip)*(1.-.92*smoothstep(.02,.4,vA.z)),oc),1.);}` });
  const DV = `${SK}${MORPH}in vec3 aA;void main(){vec3 p=position,n=normal;morph(p,aA.x);skin(p,n);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`;
  P.skin = add(g, skinM, depthM(DV, mu));
  // まつげ・眉
  const fm = mat({ uniforms: mu, vs: `in vec2 aK;out vec3 vP,vT;out vec2 vK;${SK}${MORPH}void main(){vec3 p=position,n=normal;vK=aK;morph(p,0.);skin(p,n);vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vT=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fs: /* glsl */`in vec3 vP,vT;in vec2 vK;void main(){vec3 v=normalize(cameraPosition-vP),t=normalize(vT);vec3 b=vK.x>.5?mix(${O(.42, .055, 50)},${O(.52, .062, 56)},vK.y):${O(.19, .035, 40)};vec3 n=normalize(v-t*dot(v,t));vec3 E=irr(vP,n);vec3 sl=sunLight(vP,4.);float th=dot(t,normalize(v+uSun));float sp=pow(sqrt(max(0.,1.-th*th)),60.);oC=vec4(b*(E+sl*.6)+(sl*sp*.12+E*.02),1.);}` });
  P.fine = add(sg('fine', { ...M4, k: 'aK' }), fm);
  // 眼球: 角膜の膨らみ・虹彩の奥行き・縁の環・涙の反射
  const eg = new T.SphereGeometry(1, 56, 40); eg.rotateX(Math.PI / 2); const eyeM = c => mat({ uniforms: { uE: { value: c }, uG: { value: P.gaze }, uMo: { value: P.mo }, uIvEye: { value: new T.Matrix3() } }, vs: `uniform vec4 uE;uniform vec2 uG;out vec3 vP,vN,vL;out vec3 vHd;mat3 rot(){float a=uG.x,b=uG.y;return mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a))*mat3(1.,0.,0.,0.,cos(b),-sin(b),0.,sin(b),cos(b));}
void main(){vec3 d=normalize(position);float c=smoothstep(.80,1.,d.z);vec3 q=d*(1.+.055*c);vL=q;mat3 R=rot();vec3 p=uE.xyz+R*q*uE.w*.992;vHd=R*d;vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*(R*normalize(d+vec3(d.xy*1.1*smoothstep(.80,.93,d.z),0.)));gl_Position=projectionMatrix*viewMatrix*w;}`,
    fs: /* glsl */`uniform vec4 uE,uMo;uniform vec2 uG;in vec3 vP,vN,vL,vHd;void main(){vec3 v=normalize(cameraPosition-vP),n=normalize(vN);
 // 視線を眼球座標へ: 微分から接空間を作らず、頂点補間のローカル座標の勾配で近似
 vec3 dx=dFdx(vP),dy=dFdy(vP),lx=dFdx(vL),ly=dFdy(vL);vec3 r=refract(-v,n,.75);float A=dot(dx,dx),B=dot(dx,dy),C=dot(dy,dy),D=dot(dx,r),E1=dot(dy,r),dt=max(A*C-B*B,1e-18);float s=(C*D-B*E1)/dt,t=(A*E1-B*D)/dt;vec3 rl=(lx*s+ly*t);vec3 gn=normalize(cross(dx,dy));if(dot(gn,v)<0.)gn=-gn;vec3 ln=normalize(vL);float rn=-dot(r,gn);rl=rl*uE.w-ln*max(rn,.2);rl=normalize(rl);
 float depth=max(vL.z-.835,0.);vec3 q=vL+rl*depth/max(-rl.z,.25);bool fr=vL.z>.80;vec2 iu=q.xy/.545;float ir=length(iu);float an=atan(iu.y,iu.x);
 vec3 scl=mix(${O(.915, .014, 70)},${O(.80, .055, 30)},smoothstep(.55,.95,abs(vL.x))*.35);float ve=n3(vec3(vL.xy*2.2,.3)).x;scl=mix(scl,${O(.72, .09, 25)},smoothstep(.10,.0,abs(ve-.5))*.10*smoothstep(.45,.9,abs(vL.x)));
 float f1=n3(vec3(cos(an)*.9,sin(an)*.9,ir*.10)).x,f2=n3(vec3(cos(an)*2.6,sin(an)*2.6,ir*.22+.4)).z,f3=n3(vec3(cos(an)*5.5,sin(an)*5.5,ir*.3)).y;float fb=f1*.4+f2*.35+f3*.35;
 vec3 ic=mix(${O(.36, .085, 218)},${O(.735, .092, 200)},smoothstep(.28,.78,fb)*mix(.75,1.15,smoothstep(.95,.45,ir)));ic=mix(ic,${O(.78, .105, 92)},smoothstep(.66,.44,ir+(fb-.5)*.30)*.30);
 float col_=smoothstep(.05,.0,abs(ir-.60-(f2-.5)*.10));ic*=1.-.22*col_;ic*=mix(1.,.20,smoothstep(.80,1.,ir+(f1-.5)*.05));ic*=.66+.95*smoothstep(-.7,.9,dot(normalize(iu+1e-4),-normalize(vec2(.35,.90))))*smoothstep(.22,.8,ir);
 float pu=.40;ic=mix(ic,${O(.10, .02, 290)},smoothstep(pu+.05,pu-.03,ir));float im=smoothstep(1.04,.93,ir)*(fr?1.:0.);vec3 alb=mix(scl,ic,im);
 // まぶたの落とす影
 float up=vHd.y;float lidA=smoothstep(.56-uMo.x*.9,.12-uMo.x*.9,up)*.66+.34;lidA*=mix(1.,.62,smoothstep(.35,.95,abs(vL.x)));lidA*=smoothstep(-.75,-.30,up)*.35+.65;
 vec3 E=irr(vP,normalize(n+v*.6));float sh=shOpaque(vP+n*.003,6.);float wm=winMask(vP);vec3 sl=uSunCol*wm*sh;float nl=max(dot(n,uSun),0.);vec3 c=alb*(E*lidA*mix(1.05,1.35,im)+sl*(nl*.8+.12)*lidA*mix(1.,1.3,im));
 vec3 rf=reflect(-v,n);float F=F_S(.03,sat(dot(n,v)));c+=envR(vP,rf,.06)*F*mix(.5,1.35,im)*lidA;c+=sl*specB(n,v,uSun,.07,.04)*1.2;
 // 窓のキャッチライト（室内の大窓の映り込みを確実に出す）
 vec3 Lc=normalize(v+vec3(0.,.55,0.)+normalize(cross(vec3(0.,1.,0.),v))*.42);vec3 hv=normalize(v+Lc);vec3 e1=normalize(cross(vec3(0.,1.,0.),hv)),e2=cross(hv,e1);vec2 cu=vec2(dot(n,e1),dot(n,e2));float cl=smoothstep(.085,.060,abs(cu.x))*smoothstep(.105,.080,abs(cu.y))*step(0.,dot(n,hv));cl*=.75+.25*smoothstep(.0,.012,abs(cu.x));c+=cl*(E*.95+.45)*(fr?1.:.25);
 float cl2=smoothstep(.05,.0,length(cu-vec2(-.20,-.22)));c+=cl2*E*.45*(fr?1.:0.);{float dl=length(iu-vec2(.0,-.52));c+=ic*E*smoothstep(.60,.0,dl)*im*.55;}
 // 下まぶたの縁の涙のすじ
 {float tl=smoothstep(.055,.0,abs(vHd.y+.335-.10*sq(vHd.x)));c+=E*tl*.16;}
 oC=vec4(c,1.);}` });
  P.eyes = [eL, eR].map(c => { const m = new T.Mesh(eg, eyeM(c)); m.frustumCulled = false; const h = by.head, i = R.bones.indexOf('head'); m.position.set(-R.J[i][0], -R.J[i][1], -R.J[i][2]); h.add(m); return m; });
  // 髪: 接線ベースの二重ハイライト（根元側の白い反射・毛先側の色づいた反射）＋透過
  P.hc = Array.from({ length: 72 }, () => new T.Vector3());
  const HV = `uniform vec3 uHC[72];vec3 sway(float az,float t){if(t<=.001)return vec3(0.);float x=fract(az)*12.;int i=int(x);float f=fract(x);float y=clamp(t,0.,1.)*5.;int j=min(int(y),4);float g=y-float(j);int i2=(i+1)%12;return mix(mix(uHC[i*6+j],uHC[i*6+j+1],g),mix(uHC[i2*6+j],uHC[i2*6+j+1],g),f);}`;
  P.px = { value: .001 }; const hu = { uHC: { value: P.hc }, uPx: P.px }, HVS = fine => `in vec3 aT;in vec4 aA;in vec2 aB;in float aC;out vec3 vP,vN,vT,vH;out vec4 vA;out vec4 vB;uniform float uPx;${SK}${HV}void main(){vec3 p=position,n=normal,t=aT;p+=sway(aA.x,aA.y);vec3 p2=p,t2=t,p3=p,h=p-vec3(0.,1.40,.005);h=normalize(mix(vec3(h.x,.02,h.z)*2.,h-vec3(0.,.07,.012),clamp((p.y-1.36)/.12,0.,1.)));skin(p,n);skin(p2,t2);skin(p3,h);vH=mat3(modelMatrix)*h;vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*n;vT=mat3(modelMatrix)*t2;vA=aA;float cov=1.;${fine ? `float d=length(cameraPosition-vP);float need=d*uPx*.55;float ex=max(0.,need-.00036);vP+=normalize(vN)*ex;cov=min(1.,.00036/need);w=vec4(vP,1.);` : ''}vB=vec4(aB,aC,cov);gl_Position=projectionMatrix*viewMatrix*w;}`;
  const HF = fine => SKINF.slice(0, SKINF.indexOf('const vec3 S_BASE')) + /* glsl */`in vec3 vP,vN,vT,vH;in vec4 vA;in vec4 vB;void main(){float dist=length(cameraPosition-vP),far=smoothstep(1.8,5.,dist);vec3 v=normalize(cameraPosition-vP),t=normalize(vT),n=normalize(mix(normalize(vN),normalize(vH),far*.82));if(dot(n,v)<0.)n=normalize(n-v*dot(n,v)*1.6);
 float rnd=vA.z,u=vB.y,root=vB.x,ao=vB.z;float s1=.5,s2=.5;
 ${fine ? '' : `float a=vA.w;vec3 q=vec3(a*1.1+rnd*17.,rnd*9.,u*.7);s1=n3(q).x;s2=n3(vec3(a*3.4+rnd*31.,rnd*5.,u*1.1)).z;float fd=smoothstep(6.,1.2,dist);vec3 b=normalize(cross(t,n));n=normalize(n+b*((s1-.5)*.7+(s2-.5)*.9)*fd);t=normalize(t+b*(s2-.5)*.10*fd+n*(s1-.5)*.10);float fq=a*13.;float fw=sat(1.2-fwidth(fq)*1.6);float s3=(n3(vec3(fq+rnd*51.,rnd*3.,u*1.7)).x-.5)*fw;n=normalize(n+b*s3*1.1);t=normalize(t+n*s3*.12);`}
 vec3 col=mix(H_ROOT,H_MID,smoothstep(0.,.8,root*.55+u*.7));col=mix(col,H_TIP,smoothstep(.30,1.,u)*.62);col*=mix(.80,.94,far)+mix(.38,.10,far)*mix(rnd,s1,${fine ? '0.' : '.35'});col=mix(col,col*vec3(1.05,.93,.82),smoothstep(.6,1.,fract(rnd*7.3))*mix(.6,.2,far));
 ${fine ? '' : 'col*=1.+s3*.75;'}
 float o=mix(mix(.34,.60,far),1.,smoothstep(.02,.80,ao))*mix(.74,1.,root)*${fine ? '1.' : 'mix(mix(.80,1.,smoothstep(.15,.45,s2)),.93,far)'};vec3 oc=pow(vec3(o),vec3(.72,.95,1.12));
 vec3 sl=sunLight(vP+n*.006,10.);vec3 E=irr(vP,normalize(n+v*.25));E=mix(E,lum(E)*vec3(1.12,.98,.92),.60);vec3 c=col*E*oc*1.12;
 float tl=dot(t,uSun),sn=sqrt(max(0.,1.-tl*tl));float nl=dot(n,uSun);c+=col*sl*sn*sat(nl*.65+.35)*.62*o;
 vec3 h=normalize(v+uSun);vec3 t1=normalize(t+n*(.09+(s1-.5)*.10)),t2=normalize(t-n*(.12+(s2-.5)*.14));float d1=dot(t1,h),d2=dot(t2,h);float k1=pow(sqrt(max(0.,1.-d1*d1)),90.),k2=pow(sqrt(max(0.,1.-d2*d2)),22.);
 c+=sl*sat(nl*1.4+.25)*(k1*.26*${O(.95, .03, 80)}+k2*.55*col*(.6+s2))*o;
 c+=sl*col*1.5*pow(sat(dot(-v,uSun)*.5+.5),5.)*(.35+.65*u)*o; // 逆光で毛先が透ける
 // 大窓の映り込み: 頭のふくらみに沿った天使の輪
 vec3 tw=normalize(vec3(.22,.80,.55));float d3=dot(normalize(t+n*(.05+(s1-.5)*.16)),normalize(v+tw));float ring=pow(sqrt(max(0.,1.-d3*d3)),34.)*sat(dot(n,tw)*1.3+.1);c+=E*ring*(.13+col*1.05)*o*(1.+.9*far);
 vec3 rn=normalize(v-t*dot(v,t));vec3 rf=reflect(-v,normalize(mix(n,rn,.35)));c+=envR(vP,normalize(rf+t*.18),.50)*(.030+col*.10)*o;
 c=min(c,vec3(3.2));oC=vec4(c*${fine ? 'mix(.80,1.,vB.w)' : '1.'},1.);}`;
  const hx = { t: 'aT', a: 'aA', b: 'aB', c: 'aC' }, HD = `in vec4 aA;${SK}${HV}void main(){vec3 p=position,n=normal;p+=sway(aA.x,aA.y);skin(p,n);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`;
  if (pk.has('hlock.p')) { const hm = mat({ uniforms: hu, vs: HVS(false), fs: HF(false), side: T.DoubleSide }), hf = mat({ uniforms: hu, vs: HVS(true), fs: HF(true), side: T.DoubleSide }); P.hair = [add(sg('hlock', hx), hm, depthM(HD, hu)), add(sg('hfine', hx), hf)]; }
  return P;
}
