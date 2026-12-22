// プリンセス: 肌（擬似サブサーフェス）・目（角膜屈折つき）・まつげ/眉（1本ずつ立体）・髪・ドレス・骨格アニメ
import * as T from 'three';
import { mat, U, lodIndex } from './common.js';
import { O } from './color.js';
export const SK = /* glsl */`
#include <skinning_pars_vertex>
void skin(inout vec3 p,inout vec3 n){vec4 v=bindMatrix*vec4(p,1.);vec4 k=skinWeight/dot(skinWeight,vec4(1.));mat4 m=k.x*getBoneMatrix(skinIndex.x)+k.y*getBoneMatrix(skinIndex.y)+k.z*getBoneMatrix(skinIndex.z)+k.w*getBoneMatrix(skinIndex.w);m=bindMatrixInverse*m*bindMatrix;p=(m*vec4(p,1.)).xyz;n=mat3(m)*n;}
`;
const MORPH = `in vec3 mB,mS,mW,mO;uniform vec4 uMo;uniform vec4 uEL,uER;void morph(inout vec3 p,float lid){vec3 d=mB*uMo.x+mS*uMo.y+mW*uMo.z+mO*uMo.w;p+=d;if(lid>.02){vec4 e=p.x>0.?uEL:uER;vec3 q=p-e.xyz;float l=length(q),r=e.w*1.045;if(l<r&&uMo.x>.02)p=e.xyz+q/l*r;}}`;
export const SKINF = /* glsl */`
const vec3 H_ROOT=${O(.640, .070, 58)},H_MID=${O(.735, .080, 64)},H_TIP=${O(.835, .074, 73)};
const vec3 S_BASE=${O(.855, .050, 50)},S_RED=${O(.745, .108, 16)},S_LIP=${O(.725, .108, 12)},S_LIPD=${O(.54, .095, 15)},S_LID=${O(.70, .056, 30)};
// 擬似サブサーフェス: 波長ごとに回り込み幅を変え、影の縁に血色を残す
vec3 sssN(float nl,float cv){vec3 w=vec3(.33,.17,.11)*cv;vec3 x=clamp((vec3(nl)+w)/(1.+w),0.,1.);return x*x*(1.6-.6*x)*.62+x*.38;}
/* 毛穴ときめ: 1.1mm と 0.6mm の升に、くぼみを1つずつ。返り値 xyz=高さの傾き w=くぼみの深さ */
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
vec4 pores(vec3 p,float s,float r){vec3 x=p*s,i=floor(x-.5);vec4 o=vec4(0.);for(int k=0;k<8;k++){vec3 c=i+vec3(float(k&1),float(k>>1&1),float(k>>2)),h=h33(c);vec3 d=x-(c+.2+.6*h);float q=dot(d,d)/(r*r*(.5+.9*h.x));if(q>=1.)continue;float g=1.-q;o.xyz+=d*g*(2.6*h.y+.5);o.w+=g*g*h.y;}return o;}
vec3 skinShade(vec3 p,vec3 n,vec3 gn,vec3 v,vec3 alb,float ao,float rough,float cv,float spk,float oc){vec3 sl;{float m=winMask(p);sl=m>.001?uSunCol*m*shIce(p):vec3(0.);}float sh=shOpaque(p+gn*.004,7.);vec3 shc=pow(vec3(sh),vec3(.62,.92,1.0));
 float a2=mix(.30,1.,ao*oc);vec3 aoc=pow(vec3(max(a2,.02)),vec3(.76,.93,1.00)); // 遮蔽部は血色を帯びる
 vec3 E=vec3(irr(p,mix(n,gn,.8)).r*.5+irr(p,normalize(gn+v*.5)).r*.5,irr(p,n).g,irr(p,n).b);E=mix(E,lum(E)*vec3(1.12,.975,.918),.74); // 人物は寒色フィルを控えめに（肌の血色を保つ）
 sl*=smoothstep(.06,.42,ao);vec3 c=alb*(E*aoc+sl*shc*sssN(dot(mix(n,gn,.5),uSun),cv));
 float nv=sat(dot(n,v));vec3 rf=reflect(-v,n);float so=sat(a2*1.3-.1);float F=.022+.20*pow(1.-nv,5.);
 float dn=smoothstep(-.55,.25,n.y)*mix(.35,1.,smoothstep(-.2,.45,rf.y));{vec3 er=envR(p,rf,rough+.22)*.72+envR(p,rf,rough+.14)*.28;c+=er/(1.+.35*lum(er))*F*so*spk*dn;}
 {/* 窓の目地の濃淡を照りに写さない: まわり9cmで平均した光を使う */vec3 t1=normalize(cross(uSun,vec3(0.,1.,0.))),t2=cross(t1,uSun);float m=0.;for(int i=0;i<5;i++){vec2 o=i==0?vec2(0.):vec2(i<3?1.:-1.,(i&1)==0?1.:-1.)*.09;m+=winMask(p+t1*o.x+t2*o.y)*.2;}c+=uSunCol*m*smoothstep(.06,.42,ao)*sh*(specB(n,v,uSun,rough,.028)*.62+specB(normalize(mix(n,gn,.4)),v,uSun,rough*.70,.028)*.18)*spk;}
 c+=backWin(p,n,v)*mix(alb,vec3(lum(alb)),.35)*.95*smoothstep(.42,.95,1.-nv)*a2*spk; // 奥の大窓が輪郭を縁取る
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
  // 手のひら: 手首→中指の付け根を縦、小指側→人差し指側を横にした座標（しわの線を引く）
  const hf_ = 'lr'.split('').flatMap(k => { const j = n => new T.Vector3(...R.J[R.bones.indexOf(n + '_' + k)]), H = j('hand'), M = j('middle_01'), I = j('index_01'), K = j('pinky_01'), u = M.clone().sub(H), L = u.length(); u.normalize(); const w = I.clone().sub(K), W = w.length() * .60; w.addScaledVector(u, -w.dot(u)).normalize(); const n = u.clone().cross(w); if (j('middle_03').sub(M).dot(n) < 0) n.negate(); const c = I.clone().add(K).multiplyScalar(.5).sub(H); c.addScaledVector(u, -c.dot(u)); return [new T.Vector4(...H.clone().add(c), L), new T.Vector4(...u, W), new T.Vector4(...w, 0), new T.Vector4(...n, 0)]; }); mu.uHa = { value: hf_ };
  // ひじの形の補正: 曲げると外側に骨の角が立ち、内側に折り目が入り、横幅が締まる（骨の混合だけだと丸い管になる）
  mu.uEb = { value: Array.from({ length: 6 }, () => new T.Vector4()) }; P.eb = mu.uEb.value;
  const ELB = `uniform vec4 uEb[6];void elb(inout vec3 p,inout vec3 n){int k=p.x>0.?0:3;float b=uEb[k].w;if(b<.01)return;vec3 q=p-uEb[k].xyz,e=uEb[k+1].xyz,a=uEb[k+2].xyz;float t=dot(q,a);if(abs(t)>.11)return;vec3 rd=q-a*t;float rl=max(length(rd),1e-4),c=dot(rd,e)/rl;
 float o=smoothstep(.30,1.,c),i=smoothstep(.10,.95,-c),t1=(t-.006)/.021,g1=exp(-t1*t1),t2=t/.0125,g2=exp(-t2*t2),t3=t/.052,g3=exp(-t3*t3);float lat=1.-c*c;
 p+=b*(e*(.0135*o*g1+.0085*i*g2)-(rd-e*dot(rd,e))*.13*g3+rd/rl*(-.0022*o*exp(-(t-.040)*(t-.040)/.000256)));
 n=normalize(n+b*a*(.0135*o*g1*2.*t1/.021-.0085*i*g2*2.*t2/.0125*.8));}`;
  const svs = `uniform vec4 uHa[8];out vec4 vHq;in vec4 aK;in vec3 aA;out vec3 vP,vN,vO;out vec4 vK;out vec3 vA;${SK}${MORPH}${ELB}void main(){vec3 p=position,n=normal;vO=p;{int k=p.x>0.?0:4;vec3 q=p-uHa[k].xyz;vHq=vec4(dot(q,uHa[k+1].xyz)/uHa[k].w,dot(q,uHa[k+2].xyz)/uHa[k+1].w,dot(n,uHa[k+3].xyz),dot(q,uHa[k+3].xyz));}vK=aK;vA=aA;elb(p,n);morph(p,aA.x);skin(p,n);vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const skinM = mat({ uniforms: mu, vs: svs, fs: SKINF + /* glsl */`uniform vec4 uEL;in vec3 vP,vN,vO;in vec4 vK,vHq;in vec3 vA;void main(){vec3 v=normalize(cameraPosition-vP),gn=normalize(vN);vec3 n=gn;float d=length(cameraPosition-vP);float fd=smoothstep(3.2,.8,d);
 // 毛穴・きめ
 vec3 po=(n3(vO*118.).xyz-.5)*.10+(n3(vO*61.).xyz-.5)*.06;float lip=smoothstep(.24,.68,vK.x);float pxw=length(fwidth(vO)),pl=smoothstep(.00050,.00020,pxw)*(1.-lip);float por=0.;vec3 fq=(vO-vec3(0.,uEL.y,uEL.z))/uEL.w;float face=smoothstep(-7.5,-5.,fq.y)*smoothstep(-3.,-.5,fq.z);if(pl>.01){float tz=face*exp(-sq(fq.x/1.35)-sq((fq.y+.9)/1.9));/* 鼻と頬の内側は毛穴が目立つ */vec4 a=pores(vO,900.,.44),b=pores(vO+.37,1650.,.50);vec3 g=a.xyz*(.28+.42*tz)+b.xyz*.20;g-=gn*dot(g,gn);po+=g*pl;por=(a.w*(.45+.75*tz)+b.w*.25)*pl;}float ln=n3(vec3(vO.x*130.,vO.y*9.,vO.z*30.)).x-.5;n=normalize(n+po*fd*(1.-lip)+vec3(ln*.46,0.,0.)*lip*fd);
 vec3 alb=S_BASE;float mo=n3(vO*7.).x-.5,mo2=n3(vO*19.).y-.5;alb*=1.+mo*.05+mo2*.035;alb=mix(alb,alb*vec3(1.05,.93,.90),sat(.35+mo*1.6)*.5);
 alb*=1.-por*.13;/* 頬・鼻の毛細血管のむらと、ごく薄いそばかす */ {float cap=(n3(vO*31.).z-.5)*.6+(n3(vO*67.).x-.5)*.5;alb=mix(alb,S_RED,sat(vK.y*.9+.10)*sat(.16+cap*.9)*.34*face);float fz=face*exp(-sq((abs(fq.x)-1.5)/1.5)-sq((fq.y+1.35)/.75));if(fz>.05&&pxw<.0007){float f=0.;for(int k=0;k<8;k++){vec3 x=vO*230.,c=floor(x-.5)+vec3(float(k&1),float(k>>1&1),float(k>>2)),h=h33(c+7.);if(h.z>.42)continue;f=max(f,(1.-smoothstep(.10,.30+.12*h.x,length(x-(c+.2+.6*h))))*(.4+.6*h.y));}alb=mix(alb,alb*vec3(.86,.72,.60),f*fz*.42*smoothstep(.0007,.0003,pxw));}}
 alb=mix(alb,S_RED,sat(vK.y)*.36);alb=mix(alb,S_RED,vK.w*.24);alb=mix(alb,alb*vec3(1.05,.95,.92),smoothstep(-.1,-.7,gn.y)*.8);
 alb=mix(alb,S_LID,sat(vK.z)*.46);/* まつ毛の生え際に、にじむ薄い栗色 */ {vec2 eq=vec2(abs(vO.x)-abs(uEL.x),vO.y-uEL.y)/uEL.w;float lt=exp(-sq((eq.y-.44+.42*sq(eq.x))/.20))*smoothstep(1.25,.75,abs(eq.x))*face;alb=mix(alb,alb*vec3(.80,.66,.60),lt*.55);}
 float cr=sat((vK.x-.5)*2.);vec3 lc=mix(S_LIP,S_LIPD,pow(cr,6.)*.55);lc*=1.+ln*.18;alb=mix(alb,abs(vO.x)>.12?${O(.845, .062, 18)}:lc,lip*(abs(vO.x)>.12?1.:mix(.56,.72,fd)));
 {float hs=smoothstep(.02,.95,vA.z+(n3(vec3(vO.x*150.,vO.y*22.,vO.z*22.)).x-.5)*.55*smoothstep(.0,.25,vA.z));alb=mix(alb,mix(H_ROOT,H_MID,.35),hs*mix(.92,.30,smoothstep(.0042,.0018,abs(vO.x-.0011))*smoothstep(.0,.03,vO.z)));} // 頭皮: 生え際は毛流れに沿ってまだらに薄まる
 if(vHq.z>.05&&vHq.x>-.12&&vHq.x<1.25&&abs(vHq.y)<1.7&&abs(vHq.w)<.05){float a=vHq.x+(n3(vO*24.).x-.5)*.035,b=vHq.y+(n3(vO*24.).y-.5)*.05,lw=.010+fwidth(vHq.x)*.7;float h1=abs(a-(.70+.24*sq((b+1.)/1.45)))+.3*max(b-.45,0.)+.0*b,h2=abs(a-(.46+.26*pow(sat((b+.65)/1.65),.75)))+.3*max(-.62-b,0.),h3=abs(b-(.08+.85*sq((a-.20)/.48)))*.62+.3*max(a-.70,0.)+.4*max(.04-a,0.),h4=abs(a+.02-.03*b*b);float k=max(max(smoothstep(lw,.0,h1),smoothstep(lw,.0,h2)),max(smoothstep(lw,.0,h3),smoothstep(lw,.0,h4)*.6))*smoothstep(.05,.35,vHq.z);alb=mix(alb,alb*vec3(.86,.70,.65),k*.50);alb=mix(alb,S_RED,smoothstep(.1,.5,vHq.z)*.10*(1.-smoothstep(.2,.9,length(vec2(a-.45,b*.6)))*-1.)*.8);}
 /* 口からあごの読み: 下唇の影・あご先の明るみ・人中。口の中心は目の位置と大きさから決まる */ {vec3 q=(vO-vec3(0.,uEL.y-2.40*uEL.w,uEL.z+1.85*uEL.w))/uEL.w;if(q.z>-3.&&abs(q.y)<3.){float us=exp(-sq(q.x/.78)-sq((q.y+1.03-.16*q.x*q.x)/.17)),ch=exp(-sq(q.x/.62)-sq((q.y+1.78)/.36)),ph=exp(-sq(q.x/.13)-sq((q.y-.36)/.22));alb*=mix(vec3(1.),vec3(.80,.70,.67),us*.72*(1.-lip))*mix(vec3(1.),vec3(.92,.86,.84),ph*.5)*(1.+ch*.055);alb=mix(alb,alb*vec3(1.02,.95,.93),ch*.6);}}
 float rough=mix(.52,.35,lip)-.05*vK.w;float oc=occl(vP,gn)*.0+1.;
 oC=vec4(skinShade(vP,n,gn,v,alb,vA.y*mix(1.,vA.y,.55),rough,1.,mix(1.,1.35,lip)*(1.-.92*smoothstep(.02,.4,vA.z)),oc),1.);}` });
  const DV = `${SK}${MORPH}${ELB}in vec3 aA;void main(){vec3 p=position,n=normal;elb(p,n);morph(p,aA.x);skin(p,n);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`;
  P.skin = add(g, skinM, depthM(DV, mu));
  // まつげ・眉
  const fm = mat({ uniforms: mu, vs: `in vec2 aK;out vec3 vP,vT;out vec2 vK;${SK}${MORPH}void main(){vec3 p=position,n=normal;vK=aK;morph(p,0.);skin(p,n);vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vT=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fs: /* glsl */`in vec3 vP,vT;in vec2 vK;void main(){vec3 v=normalize(cameraPosition-vP),t=normalize(vT);vec3 b=vK.x>.5?mix(${O(.52, .054, 54)},${O(.61, .060, 60)},vK.y):${O(.24, .040, 40)};vec3 n=normalize(v-t*dot(v,t));vec3 E=irr(vP,n);vec3 sl=sunLight(vP,4.);float th=dot(t,normalize(v+uSun));float sp=pow(sqrt(max(0.,1.-th*th)),60.);{float fz=smoothstep(1.6,5.,length(cameraPosition-vP));if(vK.x<.5&&vK.y>1.-.46*fz)discard;/* 引きでは毛先を省き、まぶたの濃い一本の線として読ませる */b=mix(b,vK.x>.5?${O(.62, .060, 54)}:${O(.40, .052, 40)},fz*.62);b=mix(b,${O(.70, .062, 48)},smoothstep(.45,1.,vK.y)*mix(.25,.75,fz));}oC=vec4(b*(E+sl*.6)+(sl*sp*.12+E*.02),1.);}` });
  P.fine = add(sg('fine', { ...M4, k: 'aK' }), fm);
  // 眼球: 角膜の膨らみ・虹彩の奥行き・縁の環・涙の反射
  const eg = new T.SphereGeometry(1, 64, 48); eg.rotateX(Math.PI / 2); const eyeM = c => mat({ uniforms: { uE: { value: c }, uG: { value: P.gaze }, uMo: { value: P.mo }, uIvEye: { value: new T.Matrix3() } }, vs: `uniform vec4 uE;uniform vec2 uG;out vec3 vP,vN,vL,vHd,vE;mat3 rot(){float a=uG.x,b=uG.y;return mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a))*mat3(1.,0.,0.,0.,cos(b),-sin(b),0.,sin(b),cos(b));}
void main(){vec3 d=normalize(position);float c=smoothstep(.80,1.,d.z);vec3 q=d*(1.+.055*c);vL=q;mat3 R=rot();vec3 p=uE.xyz+R*q*uE.w*.992;vHd=R*d;vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vE=transpose(mat3(modelMatrix)*R)*(cameraPosition-w.xyz);vN=mat3(modelMatrix)*(R*normalize(d+vec3(d.xy*1.1*smoothstep(.80,.93,d.z),0.)));gl_Position=projectionMatrix*viewMatrix*w;}`,
    fs: /* glsl */`uniform vec4 uE,uMo;uniform vec2 uG;in vec3 vP,vN,vL,vHd,vE;void main(){vec3 v=normalize(cameraPosition-vP),n=normalize(vN);
 vec3 ld=normalize(vL),lN=normalize(ld+vec3(ld.xy*1.1*smoothstep(.80,.93,ld.z),0.)),rl=refract(-normalize(vE),lN,.75);vec3 vq=ld*(1.+.055*smoothstep(.80,1.,ld.z));
 float depth=max(vq.z-.835,0.);vec3 q=vq+rl*depth/max(-rl.z,.25);bool fr=vq.z>.78;vec2 iu=q.xy/.572;float ir=length(iu);float an=atan(iu.y,iu.x);
 vec3 scl=mix(${O(.885, .012, 70)},${O(.77, .045, 22)},smoothstep(.60,.98,abs(vL.x))*.32);float ve=n3(vec3(vL.xy*2.2,.3)).x;/* 涙丘: 目頭のうす桃色のふくらみ */float cqx=-vHd.x*sign(uE.x)-sq((vHd.y+.09)*1.9),crn=smoothstep(.62,.68,cqx);scl=mix(scl,${O(.72, .09, 25)},smoothstep(.10,.0,abs(ve-.5))*.10*smoothstep(.45,.9,abs(vL.x)));
 float f1=n3(vec3(cos(an)*.9,sin(an)*.9,ir*.10)).x,f2=n3(vec3(cos(an)*2.6,sin(an)*2.6,ir*.22+.4)).z,f3=n3(vec3(cos(an)*5.5,sin(an)*5.5,ir*.3)).y;float fb=f1*.4+f2*.35+f3*.35;
 vec3 ic=mix(${O(.34, .072, 246)},${O(.68, .074, 236)},smoothstep(.28,.78,fb)*mix(.75,1.15,smoothstep(.95,.45,ir)));ic=mix(ic,${O(.78, .105, 92)},smoothstep(.66,.44,ir+(fb-.5)*.30)*.30);
 float col_=smoothstep(.05,.0,abs(ir-.60-(f2-.5)*.10));ic*=1.-.22*col_;ic*=mix(1.,.14,smoothstep(.72,1.,ir+(f1-.5)*.05));ic*=.66+.95*smoothstep(-.7,.9,dot(normalize(iu+1e-4),-normalize(vec2(.35,.90))))*smoothstep(.22,.8,ir);
 float pu=.32;ic=mix(ic,${O(.17, .03, 262)},smoothstep(pu+.05,pu-.03,ir));float im=smoothstep(1.04,.93,ir)*(fr?1.:0.);vec3 alb=mix(scl,ic,im);alb=mix(alb,mix(${O(.80, .062, 28)},${O(.66, .100, 24)},smoothstep(.67,.76,cqx)),crn);n=normalize(n+vec3(0.,1.,0.)*crn*(vHd.y+.05)*2.2);
 // まぶたの落とす影
 float up=vHd.y;float lidA=smoothstep(.40-uMo.x*.9,-.04-uMo.x*.9,up+.10*sq(vHd.x*1.6))*.64+.36;lidA=mix(lidA,1.,.35*smoothstep(1.6,5.,length(cameraPosition-vP)));lidA*=mix(1.,.70,smoothstep(.36,.88,abs(vHd.x)));lidA*=smoothstep(-.75,-.30,up)*.35+.65;
 vec3 E=irr(vP,normalize(n+v*.6));E=mix(E,lum(E)*vec3(1.07,.985,.955),.72*(1.-im))*mix(1.16,1.,im);/* 白目は氷の青緑を拾いすぎない */float sh=shOpaque(vP+n*.003,6.);float wm=winMask(vP);vec3 sl=uSunCol*wm*sh;float nl=max(dot(n,uSun),0.);vec3 c=alb*(E*lidA*mix(1.05,1.12,im)+sl*(nl*.8+.12)*lidA*mix(1.,1.3,im));
 vec3 rf=reflect(-v,n);float F=F_S(.03,sat(dot(n,v)));c+=envR(vP,rf,.22)*F*mix(.5,1.1,im)*lidA;c+=sl*specB(n,v,uSun,.07,.04)*1.2;
 // 窓のキャッチライト（室内の大窓の映り込みを確実に出す）
 vec3 Lc=normalize(v+vec3(0.,.55,0.)+normalize(cross(vec3(0.,1.,0.),v))*.42);vec3 hv=normalize(v+Lc);vec3 e1=normalize(cross(vec3(0.,1.,0.),hv)),e2=cross(hv,e1);float efar=smoothstep(1.6,5.,length(cameraPosition-vP));vec2 cu=vec2(dot(n,e1),dot(n,e2))*mix(1.,.72,efar);vec2 cq=abs(cu*vec2(1.12,.86));float cl=smoothstep(.108,.070,pow(cq.x*cq.x*cq.x+cq.y*cq.y*cq.y,.3333))*step(0.,dot(n,hv));c+=cl*(E*.95+.45)*(fr?1.:.25);
 float cl2=smoothstep(.05,.0,length(cu-vec2(-.20,-.22)));c+=cl2*E*.45*(fr?1.:0.);{float dl=length(iu-vec2(.0,-.52));c+=ic*E*smoothstep(.60,.0,dl)*im*.28;}
 // 下まぶたの縁の涙のすじ
 {float ly=vHd.y+.345-.10*sq(vHd.x),tl=smoothstep(.040,.0,abs(ly-.022));c=mix(c,${O(.80, .062, 28)}*E*.95,smoothstep(.022,-.012,ly)*.85);c+=E*tl*.34;}/* 下まぶたのうす桃色の縁と、その上にたまる涙 */c*=1.+.16*efar;
 oC=vec4(c,1.);}` });
  P.eyes = [eL, eR].map(c => { const m = new T.Mesh(eg, eyeM(c)); m.frustumCulled = false; const h = by.head, i = R.bones.indexOf('head'); m.position.set(-R.J[i][0], -R.J[i][1], -R.J[i][2]); h.add(m); return m; });
  // 髪: 接線ベースの二重ハイライト（根元側の白い反射・毛先側の色づいた反射）＋透過
  P.hc = Array.from({ length: 72 }, () => new T.Vector3());
  const HV = `uniform vec3 uHC[72];vec3 sway(float az,float t){if(t<=.001)return vec3(0.);float x=fract(az)*12.;int i=int(x);float f=fract(x);float y=clamp(t,0.,1.)*5.;int j=min(int(y),4);float g=y-float(j);int i2=(i+1)%12;return mix(mix(uHC[i*6+j],uHC[i*6+j+1],g),mix(uHC[i2*6+j],uHC[i2*6+j+1],g),f);}`;
  P.px = { value: .001 }; const hu = { uHC: { value: P.hc }, uPx: P.px }, HVS = fine => `in vec3 aT;in vec4 aA;in vec2 aB;in float aC,aW;out vec3 vP,vN,vT,vH;out vec4 vA;out vec4 vB;uniform float uPx,uLk;${SK}${HV}void main(){vec3 p=position,n=normal,t=aT;p+=sway(aA.x,aA.y);vec3 p2=p,t2=t,p3=p,h=p-vec3(0.,1.40,.005);h=normalize(mix(vec3(h.x,.02,h.z)*2.,h-vec3(0.,.07,.012),clamp((p.y-1.36)/.12,0.,1.)));skin(p,n);skin(p2,t2);skin(p3,h);vH=mat3(modelMatrix)*h;vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*n;vT=mat3(modelMatrix)*t2;vA=aA;float cov=1.,d0=length(cameraPosition-(modelMatrix*vec4(0.,1.35,0.,1.)).xyz);${fine ? `float d=length(cameraPosition-vP);float need=d*uPx*.55;float ex=max(0.,need-.00036);vP+=normalize(vN)*ex;cov=min(1.,.00036/need);if(fract(aA.z*7.13)>mix(1.,.16,smoothstep(2.,4.5,d0)))vP=vec3(0.,-9.,0.);w=vec4(vP,1.);` : `if(uLk>.5){float d=length(cameraPosition-vP),kp=clamp(.0024/(d0*uPx*.80),.45,1.),need=d*uPx*mix(.92,.66,smoothstep(.75,1.,kp));if(fract(aA.z*7.13)>kp)vP=vec3(0.,-9.,0.);else vP+=normalize(cross(vT,vN))*(aA.w-.5)*2.*max(0.,need*mix(1.,.30,smoothstep(.52,.96,aB.y))-aW);w=vec4(vP,1.);} // 遠くでは毛束を間引いて太らせ、1画素未満のちらつきを無くす
`}vB=vec4(aB,aC,cov);gl_Position=projectionMatrix*viewMatrix*w;}`;
  const HF = fine => SKINF.slice(0, SKINF.indexOf('const vec3 S_BASE')) + /* glsl */`${fine ? '' : 'uniform float uLk;'}in vec3 vP,vN,vT,vH;in vec4 vA;in vec4 vB;float vn1(float x,float s){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(hash1(vec2(i+.5,s)),hash1(vec2(i+1.5,s)),f);}void main(){float dist=length(cameraPosition-vP),far=smoothstep(1.8,5.,dist);vec3 v=normalize(cameraPosition-vP),t=normalize(vT),n=normalize(mix(normalize(vN),normalize(vH),far*.90));n=normalize(n-t*dot(n,t)*mix(.45,.92,far));if(dot(n,v)<0.)n=normalize(n-v*dot(n,v)*1.6);
 float rnd=floor(vA.z*4096.+.5)/4096./* 補間のわずかな誤差で乱数が画素ごとに変わるのを防ぐ */,u=vB.y,root=vB.x,ao=vB.z;float s1=.5,s2=.5;
 ${fine ? '' : `float a=vA.w;s1=.5+(vn1(a*2.2+u*.8,rnd*17.3)-.5)*.8;s2=.5+(vn1(a*6.8+u*1.3,rnd*31.7)-.5)*.8*sat(1.3-fwidth(a)*6.8*1.4);s1=mix(s1,.5,far*.85);s2=mix(s2,.5,far*.85);float fd=smoothstep(6.,1.2,dist);vec3 b=normalize(cross(t,n));n=normalize(n+b*((s1-.5)*.7+(s2-.5)*.9)*fd);t=normalize(t+b*(s2-.5)*.10*fd+n*(s1-.5)*.10);float fq=a*13.,fr=a*4.6;float fw=sat(1.2-fwidth(fq)*1.6),fe=sat(1.25-fwidth(fr)*1.1);float s3=(vn1(fq+sin(u*2.+rnd*9.)*.6,rnd*51.1)-.5)*.62*fw+(vn1(fr+u*.7,rnd*23.9)-.5)*.72*fe;n=normalize(n+b*s3*1.1);t=normalize(t+n*s3*.12);float fbk=0.;
 if(uLk>.5){float x=a*7.,id=min(floor(x),6.),f=x-id-.5,fx=fwidth(x),k=smoothstep(.75,.30,fx);if(k>.01){float h1=hash1(vec2(id+.5,rnd*91.7)),h2=hash1(vec2(id+7.5,rnd*37.3)),e=abs(id-3.)/3.;float half_=mix(.62,.20,smoothstep(.10,1.05,u*(.75+.5*h1)+.18*e))+.10*sin(u*23.+h2*40.)*u;float end=.72+.34*h2-.16*e*h1;if(k>.45&&(abs(f)>half_||u>end))discard;n=normalize(n+b*f*1.7*k);fbk=(h1-.5)*k;}}
 else{float x=a*22.,id=floor(x),f=x-id-.5,k=smoothstep(.42,.14,fwidth(x)),h1=hash1(vec2(id+.5,rnd*91.7)),x2=a*7.+rnd*3.,k2=smoothstep(.42,.14,fwidth(x2)),h2=hash1(vec2(floor(x2),rnd*13.1));n=normalize(n+b*(f*1.5*k+(fract(x2)-.5)*1.3*k2));fbk=(h1-.5)*k+(h2-.5)*k2;}`}
 vec3 col=mix(H_ROOT,H_MID,smoothstep(0.,.8,root*.55+u*.7));col=mix(col,H_TIP,smoothstep(.30,1.,u)*.62);col*=mix(.90,.95,far)+mix(.18,.12,far)*mix(rnd,s1,${fine ? '0.' : '.25'});col=mix(col,col*vec3(1.05,.93,.82),smoothstep(.6,1.,fract(rnd*7.3))*mix(.6,.2,far));
 ${fine ? '' : 'col*=(1.+s3*.55)*(1.+fbk*.42);'}
 float o=mix(mix(.54,.62,far),1.,smoothstep(.02,.80,ao))*mix(.74,1.,root)*${fine ? '1.' : 'mix(mix(.80,1.,smoothstep(.15,.45,s2)),.93,far)'};vec3 oc=pow(vec3(o),vec3(.72,.95,1.12));
 vec3 sl=sunLight(vP+n*.006,10.);vec3 E=irr(vP,normalize(n+v*.25));E=mix(E,lum(E)*vec3(1.12,.98,.92),.60);vec3 c=col*E*oc*1.12;
 float tl=dot(t,uSun),sn=sqrt(max(0.,1.-tl*tl));float nl=dot(n,uSun);c+=col*sl*sn*sat(nl*.65+.35)*.62*o;
 vec3 h=normalize(v+uSun);vec3 t1=normalize(t+n*(.09+(s1-.5)*.10)),t2=normalize(t-n*(.12+(s2-.5)*.14));float d1=dot(t1,h),d2=dot(t2,h);float k1=pow(sqrt(max(0.,1.-d1*d1)),90.),k2=pow(sqrt(max(0.,1.-d2*d2)),22.);
 c+=sl*sat(nl*1.4+.25)*(k1*.26*${O(.95, .03, 80)}+k2*.55*col*(.6+s2))*o;
 c+=sl*col*1.5*pow(sat(dot(-v,uSun)*.5+.5),5.)*(.35+.65*u)*o; // 逆光で毛先が透ける
 // 大窓の映り込み: 頭のふくらみに沿った天使の輪
 vec3 tw=normalize(vec3(.22,.80,.55));float d3=dot(normalize(t+n*(.05+(s1-.5)*.16)),normalize(v+tw));float ring=pow(sqrt(max(0.,1.-d3*d3)),34.)*sat(dot(n,tw)*1.3+.1);c+=E*ring*(.13+col*1.05)*o*(1.+.35*far)*mix(1.,.55+.75*smoothstep(.02,.42,u),far);
 vec3 rn=normalize(v-t*dot(v,t));vec3 rf=reflect(-v,normalize(mix(n,rn,.35)));c+=envR(vP,normalize(rf+t*.18),.50)*(.030+col*.10)*o;
 {vec3 hh=normalize(vH);c+=backWin(vP,hh,v)*(col*3.2+.20)*smoothstep(-.25,.12,dot(hh,v))*o*o;}
 c=min(c,vec3(3.2));oC=vec4(c*${fine ? 'mix(.80,1.,vB.w)' : '1.'},1.);}`;
  const hx = { t: 'aT', a: 'aA', b: 'aB', c: 'aC', w: 'aW' }, HD = `in vec4 aA;${SK}${HV}void main(){vec3 p=position,n=normal;p+=sway(aA.x,aA.y);skin(p,n);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`;
  if (pk.has('hlock.p')) { const mh = l => mat({ uniforms: { ...hu, uLk: { value: l } }, vs: HVS(false), fs: HF(false), side: T.DoubleSide }), hm = mh(0), hl = mh(1), hf = mat({ uniforms: hu, vs: HVS(true).replace(',uLk', ''), fs: HF(true), side: T.DoubleSide }); P.hair = [add(sg('hcore', hx), hm, depthM(HD, hu)), add(sg('hlock', hx), hl), add(sg('hfine', hx), hf)]; } // 影と屈折の下絵は芯だけで描く（三角形の節約）
  { const L = [[P.skin.geometry, .010], [P.hair[0].geometry, .014]].map(([g, c]) => [g, g.index, lodIndex(g, c)]); { const g = P.hair[2].geometry, z = g.attributes.aA, hi = g.index, a = hi.array, o = []; for (let t = 0; t < a.length; t += 3) { const v = z.getZ(a[t]) * 7.13; if (v - Math.floor(v) < .19) o.push(a[t], a[t + 1], a[t + 2]); } const lo = new T.BufferAttribute(new Uint32Array(o), 1); const g1 = P.hair[1].geometry, z1 = g1.attributes.aA, h1 = g1.index, l1 = []; const nr = z1.count / 3, cn = new Uint8Array(nr + 1); for (let t = 0; t < h1.count; t += 3) cn[Math.min(h1.array[t], h1.array[t + 1], h1.array[t + 2]) / 3 | 0] = 1; // 遠くでは毛束の節を1つおきに飛ばし、三角形を半分にする
    for (let r = 0; r < nr;) { let e = r; while (e < nr && cn[e]) e++; const v = z1.getZ(r * 3) * 7.13; if (e > r && v - Math.floor(v) < .93) for (let a = r; a < e;) { const b = Math.min(e, a + 2); for (const k of [0, 1]) l1.push(a * 3 + k, b * 3 + k, b * 3 + k + 1, a * 3 + k, b * 3 + k + 1, a * 3 + k + 1); a = b; } r = e + 1; } const lo1 = new T.BufferAttribute(new Uint32Array(l1), 1); P.near = cam => { const d = cam.position.distanceTo(root.position); g.setIndex(d > 5 ? lo : hi); g1.setIndex(.0024 / (Math.max(.1, d - .4) * P.px.value * 1.15) < .92 ? lo1 : h1); }; } // 細毛は遠いとき、残す分だけ描く
    P.lod = on => L.forEach(([g, hi, lo]) => g.setIndex(on ? lo : hi)); }
  return P;
}
