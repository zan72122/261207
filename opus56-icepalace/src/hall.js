// 広間: 雪の壁・床・氷レンガの窓（形と光は native/hall.cpp が焼いたもの）
import * as T from 'three';
import { lodIndex, mat, U, halfTex } from './common.js';
import { O } from './color.js';
export const FLOOR = { X0: -6.4, X1: 6.4, Z0: -7.6, Z1: 8.4, W: 320, H: 400 };
export const SINK = .042; // 溶けた所の雪がへこむ深さ
export const SIM = { X0: -4.8, Z0: -6.0, S: 9.6, N: 256 };
// 雪の吹きだまりを寄せる台や柱の足元
const DRIFT = [{ x: .10, z: -3.55, r: .22, w: 1.18, d: .67 }, { x: -2.70, z: -1.45, R: .61 }, { x: 2.70, z: -1.25, R: .49 }, { x: -2.98, z: -4.75, w: .36, d: .36 }, { x: 2.98, z: -4.75, w: .36, d: .36 }];
const SNOW = /* glsl */`
const vec3 SNOWA=${O(.955, .022, 200)},FLOORA=${O(.965, .016, 205)};
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
// 粒の並び（小石・苔の葉・雪の粒・櫛目の区画）: x=縁までの近さ y,z=粒ごとの乱数 / o=粒の中心へのずれ
vec3 cells(vec2 x,out vec2 o){vec2 i=floor(x),f=fract(x);float a=9.,b=9.;vec2 id=vec2(0.);o=vec2(0.);for(int q=0;q<9;q++){vec2 g=vec2(q%3-1,q/3-1),h=h22(i+g),r=g+.12+.76*h-f;float d=dot(r,r);if(d<a){b=a;a=d;id=h;o=r;}else if(d<b)b=d;}return vec3(sqrt(b)-sqrt(a),id);}
// 値ノイズとその傾き（繰り返しの無い細かな起伏）
vec3 nd(vec2 x){vec2 i=floor(x),f=fract(x),u=f*f*f*(f*(f*6.-15.)+10.),d=30.*f*f*(f*(f-2.)+1.);float a=h22(i).x,b=h22(i+vec2(1.,0.)).x,c=h22(i+vec2(0.,1.)).x,e=h22(i+1.).x,k=a-b-c+e;return vec3(a+(b-a)*u.x+(c-a)*u.y+k*u.x*u.y,d*(vec2(b-a,c-a)+k*u.yx));}
// 壁の鑿跡: 原画のように、アーチを囲む同心円の列に短い削り目が並ぶ。縁の法線の傾きを直接返す
float archD(vec2 q,bool back){return back?min(arch2(abs(q.x)-3.93,q.y,1.16,1.55,.42),arch2(q.x,q.y,2.62,1.45,.9)):min(arch2(q.x+2.95,q.y,2.62,1.55,1.),arch2(q.x-3.05,q.y,2.62,1.55,1.));}
vec3 chisel(vec3 p,vec3 n,out float cav){cav=0.;vec3 a=abs(n);if(a.y>.75)return n;bool back=a.z>a.x;vec2 q=back?p.xy:p.zy;q+=(n3(vec3(q*.6,.3)).xy-.5)*.10;float e=.01,D=archD(q,back);vec2 g=vec2(archD(q+vec2(e,0.),back)-D,archD(q+vec2(0.,e),back)-D)/e;float gl=length(g);if(gl<.3)return n;g/=gl;vec2 t=vec2(-g.y,g.x);
 float v=D/.052,row=floor(v),fy=v-row;float al=dot(q,t)*.35+atan(q.y-1.5,abs(back?(abs(q.x)>2.6?abs(q.x)-3.93:q.x):abs(q.x+(q.x<.05?2.95:-3.05)))+.9)*1.9;float r1=hash1(vec2(row,3.7)),u=al/.115+r1*7.,cu=floor(u),fx=u-cu;float h=hash1(vec2(row,cu)+.5),h2=hash1(vec2(cu,row)+9.3);
 float aa=smoothstep(.75,.25,fwidth(D)/.052);float cover=smoothstep(.0,.05,D)*smoothstep(1.7,.25,D+(n3(vec3(q*.9,.7)).x-.5)*1.4)*smoothstep(.25,.45,h+.18);cover*=smoothstep(1.15,1.75,q.y);float k=aa*cover*(.45+.75*h2);if(k<.01)return n; /* 柱脚の細い側面には彫り跡を入れない */ 
 /* 一打ちごとの浅いくぼみ: 端へ向かって消える楕円のうろこ。つながった線（木目）に見えないよう、一枚ごとに位置と深さを変え、ところどころ抜く */ float ex=smoothstep(0.,.30,fx)*smoothstep(1.,.70,fx),gone=smoothstep(.30,.42,hash1(vec2(cu+3.1,row*1.7)));k*=ex*gone;float yb=.22+.16*h,sy=fy<yb?-sin((1.-fy/yb)*3.14159*.5)*sin(fy/yb*3.14159)*1.05:.30*(1.-(fy-yb)/(1.-yb))*smoothstep(1.,.8,fy),sx=(fx-.5)*.60*smoothstep(0.,.3,fy);cav=k*smoothstep(yb*1.8,0.,fy)*.7;vec2 s2=(g*sy+t*sx)*k;vec3 w=back?vec3(s2,0.):vec3(0.,s2.y,s2.x);w-=n*dot(w,n);return normalize(n-w*.62);}
// 床の櫛目: 幅の広い櫛を一定の向きに引いた帯の並び。浅い削り目が数珠のように途切れ、踏まれた所では消える
vec3 rake(vec3 p,vec3 n,float fade,out float cav){cav=0.;if(fade<.01)return n;vec2 q=p.xz*mat2(.956,.292,-.292,.956);vec4 w0=n3(vec3(q*.23,.4)),w1=n3(vec3(q*.9,.7));q+=(w0.xy-.5)*.22;float B=q.y/.52+.35*(w0.z-.5),b=floor(B),fb=B-b;float an=(hash1(vec2(b,2.7))-.5)*.34;vec2 dv=normalize(vec2(sin(an)+.10*(q.x-.5*q.y)*.2,cos(an)));vec2 uv=vec2(dot(q,vec2(dv.y,-dv.x)),dot(q,dv));
 float ph=uv.y/.043+hash1(vec2(b,5.1)),aa=smoothstep(.60,.20,fwidth(uv.y)/.043);float ln=floor(ph);float bead=n3(vec3(uv.x*2.3,ln*.37,b*.31)).x*.6+n3(vec3(uv.x*6.1,ln*.53,b*.17)).y*.4;float cover=smoothstep(.40,.62,w0.w*.35+w1.x*.35+n3(vec3(p.xz*.42,.15)).x*.35)*smoothstep(.38,.60,bead)*smoothstep(0.,.10,min(fb,1.-fb));float k=aa*cover*fade,w=6.2832*ph;cav=k*(.5-.5*sin(w));
 vec2 g2=dv*mat2(.956,-.292,.292,.956);return normalize(n-vec3(g2.x,0.,g2.y)*cos(w)*.20*k);}
// 大きなうねりと、踏まれてほぐれた凹凸
vec3 lumps(vec3 p,vec3 n,float amp,float fade){vec3 T1=abs(n.y)>.7?vec3(1,0,0):normalize(cross(vec3(0,1,0),n)),B1=cross(n,T1);float a=n3(p*.9).y,b=n3(p*3.1).z;vec2 g=vec2(n3((p+T1*.03)*.9).y-a,n3((p+B1*.03)*.9).y-a)*.55+vec2(n3((p+T1*.008)*3.1).z-b,n3((p+B1*.008)*3.1).z-b)*.42*fade;return normalize(n-(T1*g.x+B1*g.y)*amp);}
// 近くで見える粒: ほぐれた柔らかい起伏の上に、大小の雪粒がまばらに載る（粒どうしの境目を線で区切らない）
vec3 grainN(vec3 p,vec3 n,vec3 gn,float k,out float cav){vec3 a=abs(gn),T1=a.y>.7?vec3(1,0,0):normalize(cross(vec3(0,1,0),gn)),B1=cross(gn,T1);vec2 q=a.y>.7?p.xz:a.z>a.x?p.xy:p.zy,o1,o2;vec2 du=a.y>.7?vec2(1.,0.):a.z>a.x?vec2(T1.x,T1.y):vec2(T1.z,T1.y),dv=a.y>.7?vec2(B1.x,B1.z):a.z>a.x?vec2(B1.x,B1.y):vec2(B1.z,B1.y);float fw=length(fwidth(q));float m1=smoothstep(.0060,.0018,fw),m2=smoothstep(.013,.0045,fw);vec3 c1=cells(q*131.,o1),c2=cells(q*47.,o2);
 float R1=.22+.30*c1.y,R2=.16+.26*c2.y*c2.y,i1=smoothstep(R1,R1*.45,length(o1))*step(.30,c1.z)*m1,i2=smoothstep(R2,R2*.5,length(o2))*step(.66,c2.z)*m2;vec2 s=-o1/R1*i1*(.30+.45*c1.y)-o2/R2*i2*.60;
 vec3 b0=nd(q*27.),b1=nd(q*mat2(.8,.6,-.6,.8)*86.+7.),b2=nd(q*mat2(.6,-.8,.8,.6)*215.+3.);float hb=b0.x*.46+b1.x*.34+mix(.5,b2.x,m1)*.20;cav=smoothstep(.25,.65,hb)*.75+.25*max(i1,i2);
 vec2 g=b0.yz*.17+b1.yz*mat2(.8,-.6,.6,.8)*.21*m2+b2.yz*mat2(.6,.8,-.8,.6)*.20*m1;vec2 w=s*.55-g;return normalize(n+(T1*dot(w,du)+B1*dot(w,dv))*k);}
// 雪の結晶のきらめき（離散セルごとの向き）
vec3 glint(vec3 p,vec3 n,vec3 v,vec3 l,vec3 lc,float dist){float s=0.;for(int k=0;k<2;k++){float sc=k==0?150.:70.;vec3 c=floor(p*sc),f=fract(p*sc)-.5;vec3 h=hash33(c+float(k)*19.);vec3 m=normalize(n*1.2+(h-.5)*2.2);float d=sat(dot(m,normalize(v+l)));float r=length(f-(hash33(c+7.)-.5)*.6);s+=step(.80,h.x)*pow(d,220.)*smoothstep(.42,.1,r);}return lc*s*38.*smoothstep(11.,2.5,dist);}
vec3 shadeSnow(vec3 p,vec3 n,vec3 gn,vec3 E,float ao,vec3 alb,vec3 v,float dist){float oc=occl(p,gn),nf=smoothstep(9.,2.2,dist),cav=.55;if(nf>.01){n=grainN(p,n,gn,nf,cav);alb*=mix(vec3(1.),mix(vec3(.86,.905,.96),vec3(1.03),cav),nf);}vec3 sl=sunLight(p+gn*.012,5.);float nl=dot(n,uSun);
 vec3 dif=aoTint(E,sat(ao*1.05)*oc)*(1.+.55*(dot(n-gn,normalize(vec3(.6,.75,.35)))));dif+=sl*(max(nl,0.)*.86+.14*sat(nl*.5+.5));
 vec3 c=alb*dif;float fr=pow(1.-sat(dot(n,v)),4.);c+=envR(p,reflect(-v,n),.72)*(.02+.14*fr)*ao*oc;c+=glint(p,n,v,uSun,sl,dist)+glint(p,n,v,normalize(vec3(.55,.7,-.2)),E*.10,dist);return c;}
`;
const VS = `in vec4 aL;out vec3 vP,vN;out vec4 vL;void main(){vP=position;vN=normal;vL=vec4(aL.rgb*aL.rgb,aL.a*aL.a);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
export function buildHall(pk) {
  const g = new T.Group(), snow = mat({ vs: VS, fs: SNOW + /* glsl */`in vec3 vP,vN;in vec4 vL;void main(){vec3 v=cameraPosition-vP;float d=length(v);v/=d;vec3 gn=normalize(vN);float fd=smoothstep(19.,6.,d);float cv;vec3 n=chisel(vP,lumps(vP,gn,.8,fd),cv);
 // 手彫りの面取り（場所ごとに向きの違う浅い削り面）と、くぼみに残る青い影
 vec3 al=SNOWA*mix(vec3(.945,.975,.99),vec3(1.01),smoothstep(.3,.7,n3(vP*11.).z*.6+n3(vP*3.).y*.4));
 al*=mix(vec3(1.),vec3(.70,.80,.90),cv*.55);vec3 Lr=vL.rgb;Lr+=vec3(.052,.080,.094)*smoothstep(.16,.0,lum(Lr));/* 雪の壁を透けてくる光: 奥まった所も黒く潰さない */ {float lw=lum(Lr);Lr=mix(Lr,lw*vec3(.93,1.02,1.05),.35)*(1.+.95*smoothstep(.62,.06,lw));} oC=vec4(shadeSnow(vP,n,gn,Lr,max(vL.a,.10),al,v,d),1.);}` });
  const lods = [], coarse = (geo, c) => { const lo = lodIndex(geo, c), hi = geo.index; return on => geo.setIndex(on ? lo : hi); }; // 屈折用の下絵だけに使う粗い網目
  for (const k of ['hallBack', 'hallSide']) { const m = new T.Mesh(pk.geo(k, { l: 'aL' }), snow); m.frustumCulled = false; g.add(m); lods.push(coarse(m.geometry, .055)); }
  // 床
  const F = FLOOR, lm = halfTex(pk.arr('floor.l'), F.W, F.H), hh = pk.f32('floor.h'), pg = new T.BufferGeometry(), P = new Float32Array(F.W * F.H * 3), ix = new Uint32Array((F.W - 1) * (F.H - 1) * 6);
  for (let j = 0, k = 0; j < F.H; j++) for (let i = 0; i < F.W; i++, k++) { P[k * 3] = F.X0 + (F.X1 - F.X0) * i / (F.W - 1); P[k * 3 + 1] = hh[k]; P[k * 3 + 2] = F.Z0 + (F.Z1 - F.Z0) * j / (F.H - 1); }
  for (let j = 0, q = 0; j < F.H - 1; j++) for (let i = 0; i < F.W - 1; i++) { const a = j * F.W + i; ix.set([a, a + F.W, a + 1, a + 1, a + F.W, a + F.W + 1], q); q += 6; }
  pg.setAttribute('position', new T.BufferAttribute(P, 3)); pg.setIndex(new T.BufferAttribute(ix, 1)); pg.computeVertexNormals();
  const drift = new Float32Array(F.W * F.H); { const h1 = (x, z) => .5 + .5 * Math.sin(x * 9.1 + 1.7 * Math.sin(z * 7.3)) * Math.cos(z * 8.3 + x * 3.1); for (let k = 0; k < F.W * F.H; k++) { const x = P[k * 3], z = P[k * 3 + 2]; let d = 9; for (const o of DRIFT) { const c = Math.cos(o.r || 0), s_ = Math.sin(o.r || 0), dx = x - o.x, dz = z - o.z, u = c * dx - s_ * dz, v = s_ * dx + c * dz; const q = o.R ? Math.hypot(u, v) - o.R : Math.hypot(Math.max(Math.abs(u) - o.w, 0), Math.max(Math.abs(v) - o.d, 0)) + Math.min(Math.max(Math.abs(u) - o.w, Math.abs(v) - o.d), 0); d = Math.min(d, q); } const e = Math.max(d + .02, 0), n = h1(x, z); drift[k] = d < .7 ? (.022 + .042 * n) * Math.exp(-e / (.05 + .07 * n)) : 0; P[k * 3 + 1] += drift[k]; } pg.setAttribute('aD', new T.BufferAttribute(drift, 1)); pg.computeVertexNormals(); }
  const floorAt = (x, z) => { const u = (x - F.X0) / (F.X1 - F.X0) * (F.W - 1), v = (z - F.Z0) / (F.Z1 - F.Z0) * (F.H - 1), i = Math.max(0, Math.min(F.W - 2, u | 0)), j = Math.max(0, Math.min(F.H - 2, v | 0)), a = u - i, b = v - j, k = j * F.W + i; return (hh[k] * (1 - a) + hh[k + 1] * a) * (1 - b) + (hh[k + F.W] * (1 - a) + hh[k + F.W + 1] * a) * b; };
  { // 描く網目: 遊び場の範囲だけ約2.4cm、外は粗く（頂点の総数はほぼ同じ）。高さは双三次で補間
    const axis = (a, b, c, d, hi, lo) => { const r = [a]; let x = a, st = lo; while (x < d - 1e-4) { const t = x < b ? (x + st > b - .5 ? 1 : 0) : x < c ? 1 : 0; st = t ? Math.max(hi, st * .86) : Math.min(lo, st * 1.12); x = Math.min(d, x + st); r.push(x); } return r; };
    const xs = axis(F.X0, -3.7, 3.7, F.X1, .024, .085), zs = axis(F.Z0, -3.9, 3.0, F.Z1, .024, .085), W = xs.length, H = zs.length, Q = new Float32Array(W * H * 3), D = new Float32Array(W * H), cr = (a, b, c, d, t) => b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))), smp = (A, o, n, u, v) => { const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, g = (x, y) => A[(Math.max(0, Math.min(F.H - 1, y)) * F.W + Math.max(0, Math.min(F.W - 1, x))) * n + o], r = y => cr(g(i - 1, y), g(i, y), g(i + 1, y), g(i + 2, y), a); return cr(r(j - 1), r(j), r(j + 1), r(j + 2), b); };
    for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k++) { const u = (xs[i] - F.X0) / (F.X1 - F.X0) * (F.W - 1), v = (zs[j] - F.Z0) / (F.Z1 - F.Z0) * (F.H - 1); Q[k * 3] = xs[i]; Q[k * 3 + 1] = smp(P, 1, 3, u, v); Q[k * 3 + 2] = zs[j]; D[k] = smp(drift, 0, 1, u, v); }
    const I = new Uint32Array((W - 1) * (H - 1) * 6); for (let j = 0, q = 0; j < H - 1; j++) for (let i = 0; i < W - 1; i++) { const a = j * W + i; I.set((i + j) & 1 ? [a, a + W, a + 1, a + 1, a + W, a + W + 1] : [a, a + W, a + W + 1, a, a + W + 1, a + 1], q); q += 6; }
    pg.setAttribute('position', new T.BufferAttribute(Q, 3)); pg.setAttribute('aD', new T.BufferAttribute(D, 1)); pg.setIndex(new T.BufferAttribute(I, 1)); pg.computeVertexNormals(); pg.userData = { W, H }; }
  const SIMG = `const float SINK=${SINK.toFixed(3)};const vec2 S0=vec2(${SIM.X0.toFixed(2)},${SIM.Z0.toFixed(2)});const float SS=${SIM.S.toFixed(2)},SN=${SIM.N}.;
/* 溶け縁の形: なめらかな波を重ねて、丸い入り江と岬にする（細かい雑音は紙を破いたように見える） */ vec2 warp(vec3 p){vec2 q=p.xz,a=vec2(sin(q.y*10.3+1.7*sin(q.x*6.7)),sin(q.x*9.7+1.6*sin(q.y*6.1+.8))),b=vec2(sin(q.y*25.+2.*a.x+q.x*9.),sin(q.x*23.+2.*a.y-q.y*8.));return (a*.034+b*.011)/SS;}float edgeN(vec3 p){vec2 q=p.xz;float a=sin(q.x*7.9+1.3*sin(q.y*8.7)),b=sin(q.y*13.1-1.5*sin(q.x*11.3)),c=sin(q.x*31.+q.y*19.+2.*a)*sin(q.y*33.-q.x*13.);return .5+.17*a+.14*b+.08*c;}`;
  const fm = mat({ uniforms: { uLM: { value: lm } }, defines: { FLOORM: 1 },
    vs: `uniform sampler2D uWaterT;uniform highp sampler3D uN3;in float aD;out vec3 vP,vN;out vec2 vS;${SIMG}void main(){vec3 p=position;vN=normal;vS=(p.xz-S0)/SS+warp(p);if(vS.x>0.&&vS.y>0.&&vS.x<1.&&vS.y<1.){vec4 w=texture(uWaterT,vS);float nz=edgeN(p);float k=smoothstep(.20,.70,w.y+(nz-.5)*.42*step(.02,w.y));p.y+=w.x-(SINK+aD)*k;}vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fs: SNOW + SIMG + /* glsl */`in vec3 vP,vN;in vec2 vS;uniform sampler2D uLM,uWaterT,uRefr,uRefD,uMir;uniform mat4 uMirM;uniform vec4 uHem;uniform vec4 uRip[8];uniform vec4 uPad[5];uniform mat4 uVP;uniform float uPass;uniform vec2 uRes;
vec4 lm(vec2 xz){vec2 u=(xz-vec2(${F.X0.toFixed(2)},${F.Z0.toFixed(2)}))/vec2(${(F.X1 - F.X0).toFixed(2)},${(F.Z1 - F.Z0).toFixed(2)});return texture(uLM,(u*vec2(${F.W - 1}.,${F.H - 1}.)+.5)/vec2(${F.W}.,${F.H}.));}
vec4 bic(sampler2D t,vec2 u){vec2 s=u*SN-.5,f=fract(s);s-=f;vec2 f2=f*f,f3=f2*f;vec2 w0=f2-.5*(f3+f),w1=1.5*f3-2.5*f2+1.,w3=.5*(f3-f2),w2=1.-w0-w1-w3;w0=(1.-f)*(1.-f)*(1.-f)/6.;w1=(4.-6.*f2+3.*f3)/6.;w3=f3/6.;w2=1.-w0-w1-w3;vec2 g0=w0+w1,g1=w2+w3,h0=(s-.5+w1/g0)/SN,h1=(s+1.5+w3/g1)/SN;h0+=0./SN;return (texture(t,vec2(h0.x,h0.y)+vec2(0.)/SN)*g0.x+texture(t,vec2(h1.x,h0.y))*g1.x)*g0.y+(texture(t,vec2(h0.x,h1.y))*g0.x+texture(t,vec2(h1.x,h1.y))*g1.x)*g1.y;}
vec3 ground(vec3 p,float wet){vec4 a=n3(p*.55),b=n3(p*2.7),c=n3(p*7.),e=n3(p*19.);vec3 soil=mix(${O(.46, .050, 68)},${O(.58, .060, 78)},b.x);vec3 moss=mix(${O(.50, .105, 143)},${O(.70, .130, 128)},sat(b.y*.7+c.z*.5-.10));vec3 g=mix(soil,moss,smoothstep(.06,.28,a.x*.6+b.z*.4));
 // 苔: こんもりした塊の上に、細かな星形の房がびっしり。房の先は明るく、あいだは暗い（遠くでは平均へ溶かす）
 float cu=n3(p*3.3+.4).x*.6+n3(p*8.5).y*.4;g*=mix(.62,1.22,smoothstep(.25,.75,cu));
 for(int k=0;k<2;k++){float s=k==0?62.:135.;vec2 x=p.xz*s+(c.xy-.5)*1.6,o;float fw=length(fwidth(p.xz))*s,m=smoothstep(1.2,.25,fw);if(m<.02)continue;vec3 v=cells(x,o);float r=length(o),an=atan(o.y,o.x)+v.y*6.28;float star=smoothstep(.62,.05,r*(1.+.30*cos(an*5.)));float lit=.5+.5*dot(normalize(vec3(-o,.55)),normalize(vec3(.75,.3,.6)));g*=mix(1.,mix(.52,1.42,star)*mix(.85,1.15,v.y)*mix(.78,1.18,lit),m*(k==0?.80:.65));if(k==0)g=mix(g,${O(.62, .085, 82)}*(.7+.5*star),smoothstep(.90,.98,v.z)*m*.6);}
 return g*mix(1.18,1.02,wet);}
// 水底の小石: 水面で折れた視線を、一粒ずつの石（向きも平たさも違う楕円体）に当てる。すき間は濡れた砂利
vec3 stream(vec3 p,vec3 T,float D,vec3 E,vec3 sl,float px){float ty=max(-T.y,.25),tb=D/ty;vec3 hb=p+T*tb;float best=tb,near=9.,hh_=0.;vec3 N=vec3(0.,1.,0.),id=vec3(0.),lp=vec3(0.);float ly=-1.;
 for(int k=0;k<2;k++){float s=k==0?.098:.047,lod=smoothstep(.45,.15,px/s);if(lod<.01)continue;vec2 c0=floor((hb.xz-T.xz/ty*s*.12)/s);for(int q=0;q<9;q++){vec2 c=c0+vec2(q%3-1,q/3-1),r1=h22(c+float(k)*41.),r2=h22(c*1.7+13.3+float(k)*9.),r3=h22(c*2.3+71.1);if(r2.x>(k==0?.74:.93))continue;
   float a=s*(.33+.24*r2.y*r2.y),b=a*(.62+.34*r3.x),h=min(a*(.42+.20*r3.y),D*.62);float an=r1.x*6.2832+r3.y*3.,cs=cos(an),sn=sin(an);vec3 ce=vec3((c.x+.2+.6*r1.x)*s,p.y-D+h*(k==0?.35:.25),(c.y+.2+.6*r1.y)*s);vec3 o=p-ce,ir=1./vec3(a,h,b);o=vec3(cs*o.x+sn*o.z,o.y,-sn*o.x+cs*o.z)*ir;vec3 d=vec3(cs*T.x+sn*T.z,T.y,-sn*T.x+cs*T.z)*ir;
   float A=dot(d,d),B=dot(o,d),C=dot(o,o)-1.,di=B*B-A*C;{vec3 g=hb-ce;g=vec3(cs*g.x+sn*g.z,0.,-sn*g.x+cs*g.z)*ir;near=min(near,length(g.xz));}if(di<0.)continue;float t=(-B-sqrt(di))/A;if(t>=best||t<0.)continue;best=t;vec3 e=o+d*t;lp=e;e*=ir;N=normalize(vec3(cs*e.x-sn*e.z,e.y,sn*e.x+cs*e.z));id=vec3(r2.y,r3);ly=float(k);hh_=h;}}
 vec3 h=p+T*best;vec3 alb;float oa;float fz=n3(vec3(h.xz*9.,.3)).x,sp=n3(h*37.).y;
 if(ly<0.){alb=mix(${O(.50, .034, 85)},${O(.66, .036, 82)},sat(fz*.8+sp*.5-.2));oa=mix(.42,1.,smoothstep(.95,1.7,near));float gr=n3(h*83.).x-.5;N=normalize(vec3(gr*1.2,1.,(sp-.5)*1.2));}
 else{float u=fract(id.x*7.3+id.z*3.1);alb=u<.30?${O(.60, .022, 240)}:u<.52?${O(.73, .030, 78)}:u<.68?${O(.48, .030, 265)}:u<.82?${O(.80, .018, 95)}:u<.92?${O(.70, .055, 25)}:${O(.66, .045, 160)};alb*=mix(.82,1.16,id.y)*mix(.86,1.12,sat(fz*.6+sp*.6-.1));float vn=abs(dot(lp,normalize(vec3(id.y-.5,.6,id.z-.5)))-.25+(fz-.5)*.35);alb=mix(alb,${O(.88, .014, 95)},smoothstep(.055,.02,vn)*step(.66,id.z)*.75);oa=mix(.34,1.,smoothstep(-.55,.75,lp.y));N=normalize(N+(n3(h*61.).xyz-.5)*.16);}
 vec3 S=normalize(uSun+vec3(0.,.75,0.));return alb*(E*oa*(.62+.38*N.y)+sl*max(dot(N,S),0.)*.72*mix(.45,1.,oa));}
// 水面の映り込み: 広間の箱に当てた先を、描いた広間のぼかし絵から読む（探索しないので縁が荒れない）
vec3 mirror(vec3 p,vec3 r){vec3 e=envR(p,r,.16);if(uPass<.5)return e;{vec4 c=uMirM*vec4(p+r*1.3,1.);vec2 u=c.xy/c.w*.5+.5;if(c.w>0.&&u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.){vec4 m=textureLod(uMir,u,.8);vec2 k=smoothstep(vec2(0.),vec2(.04),u)*smoothstep(vec2(0.),vec2(.04),1.-u);return mix(e,m.rgb,k.x*k.y*step(.5,m.a));}}vec3 lo=vec3(-5.4,-.05,-7.3),hi=vec3(6.1,6.4,9.5),t=max((hi-p)/r,(lo-p)/r);vec4 c=uVP*vec4(p+r*max(min(t.x,min(t.y,t.z)),0.),1.);if(c.w>.1){vec2 u=c.xy/c.w*.5+.5,k=smoothstep(vec2(0.),vec2(.12),u)*smoothstep(vec2(0.),vec2(.12),1.-u);e=mix(e,textureLod(uRefr,u,2.6).rgb,k.x*k.y*.85);}return e/(1.+.42*lum(e));}
void main(){vec3 V=cameraPosition-vP;float d=length(V);V/=d;vec3 gn=normalize(vN);vec4 L=lm(vP.xz);vec4 w=vec4(0.);vec2 gw=vec2(0.),gm=vec2(0.);
 if(vS.x>.01&&vS.y>.01&&vS.x<.99&&vS.y<.99){w=bic(uWaterT,vS);float e=1./SN;vec4 wx=bic(uWaterT,vS+vec2(e,0.))-bic(uWaterT,vS-vec2(e,0.)),wy=bic(uWaterT,vS+vec2(0.,e))-bic(uWaterT,vS-vec2(0.,e));gw=vec2(wx.x,wy.x)/(2.*e*SS);gm=vec2(wx.y,wy.y)/(2.*e*SS);}
 float fr=smoothstep(16.,4.,d);
 float nz=edgeN(vP);float melt=smoothstep(.34,.62,w.y+(nz-.5)*.42*step(.02,w.y));
 float ek=w.y>.02?smoothstep(.10,.40,w.y+(nz-.5)*.30)*(1.-smoothstep(.40,.85,w.y+(nz-.5)*.30)):0.;vec3 bn=normalize(gn+vec3(gm.x,0.,gm.y)*(.040+.070*ek)*(1.-melt*.6));float cv;vec3 n=rake(vP,lumps(vP,bn,.75,fr),fr*(1.-.45*smoothstep(.0,.25,w.y)),cv);
 float ao=L.a;vec3 E=L.rgb;float wetS=smoothstep(.02,.30,w.y);vec3 snowA=mix(FLOORA,${O(.84, .060, 205)},wetS*.85)*mix(vec3(1.),${O(.70, .085, 222)},ek*(1.-melt)*.80)*mix(vec3(1.),vec3(.78,.86,.94),cv*.42);
 float hd=max(length(vP.xz-uHem.xy)-uHem.z,0.),hemc=1.-uHem.w*(.50*exp(-hd/.030)+.20*exp(-hd/.16));vec3 c; // 裾のすぐ下の接触影
 if(melt<.999){c=shadeSnow(vP,n,bn,E,ao,snowA,V,d);c*=mix(SHADOWC*1.5,vec3(1.),hemc);}
 /* 水の通り道（ある深さから先）は苔ではなく小石の小川。浅い所は濡れた苔のまま */ float chan=smoothstep(.0046,.0074,w.x+(n3(vP*7.3).x-.5)*.0034+(n3(vP*17.).y-.5)*.0014),mo=w.w*(1.-chan);
 if(melt>.001){vec3 pp=vP;float dp=max(w.x,0.);vec3 T1=refract(-V,vec3(0.,1.,0.),.75);pp+=T1*dp*1.5;float grow=smoothstep(.015,.17,mo+.06*(n3(pp*6.3).y-.5)),bk=smoothstep(.0035,.012,w.x)*(1.-smoothstep(.04,.2,mo));float oc=occl(vP,gn)*hemc*mix(1.,.80,mo)*mix(.62,1.,smoothstep(.45,.80,w.y));vec3 sl=sunLight(vP+vec3(0.,.01,0.),5.);vec3 gc=vec3(0.);if(grow<.99&&bk<.99)gc=stream(vec3(vP.x,0.,vP.z),T1,.030+dp*1.1,E*ao*oc,sl,length(fwidth(vP.xz)));if(grow>.01){vec3 g=ground(pp,1.);float bmp=n3(pp*4.).x-n3((pp+vec3(.02,0.,.01))*4.).x;gc=mix(gc,g*(aoTint(E,ao*oc)+sl*max(uSun.y+bmp*1.8,0.)),grow);}c=mix(c,gc,melt);}
 // 水の層（厚みのある水面: フレネル反射＋吸収＋メニスカス）
 float dep=w.x;float wa=smoothstep(.0008,.0032,dep)*(1.-.94*smoothstep(.10,.45,mo));
 if(wa>.001){vec2 rp=vec2(0.);float t=uTime;vec4 r1=n3(vec3(vP.xz*.9+vec2(t*.013,-t*.017),t*.03)),r2=n3(vec3(vP.xz*2.3-vec2(t*.03,t*.02),t*.05));rp=(vec2(r1.x,r1.y)-.5)*.05+(vec2(r2.x,r2.y)-.5)*.035;for(int i=0;i<8;i++){vec4 q=uRip[i];float a=t-q.z;if(a>2.2||a<0.)continue;vec2 e=vP.xz-q.xy;float l=length(e),k=l-a*.16;rp+=e/(l+1e-4)*sin(k*150.)*exp(-sq(k*26.))*exp(-a*1.8)*.42*q.w;}{float mt=exp(-dep*170.);gw*=mt;float gl=length(gw);gw*=min(1.,.16/max(gl,1e-4));} // 水面は水平。傾くのは水際の薄い縁だけ
  vec3 wn=normalize(vec3(-gw.x+rp.x,1.,-gw.y+rp.y));if(dot(wn,V)<.08)wn=normalize(wn+V*(.09-dot(wn,V)));
  float F=F_S(.02,sat(dot(wn,V)));vec3 R=reflect(-V,wn);R.y=abs(R.y);vec3 rf=mirror(vP,R);rf/=1.+.62*lum(rf);vec3 ab=exp(-dep*vec3(9.,2.2,2.0)*4.5);vec3 sl=sunLight(vP+vec3(0.,.01,0.),4.);
  float bed=smoothstep(.0035,.012,dep)*(1.-smoothstep(.04,.2,mo));vec3 bp=vP+refract(-V,wn,.75)*(.034+dep*1.1);vec3 bedL;if(bed>.004){vec3 bE=E*ao*occl(vP,gn)*hemc;float pd=1.;for(int i=0;i<5;i++){vec4 q=uPad[i];if(q.w>0.)pd*=1.-.55*q.w*smoothstep(q.z*1.15,q.z*.45,length(bp.xz+vec2(.02,.01)-q.xy));}bE*=pd;bedL=stream(vec3(vP.x,0.,vP.z),refract(-V,wn,.75),.034+dep*1.1,bE,sl*pd,length(fwidth(vP.xz)));c=mix(c,bedL,bed);}vec3 body=c*ab+irrAvg(vP)*(1.-ab)*${O(.80, .095, 200)}*mix(.70,.35,smoothstep(.05,.3,mo));float ca=pow(sat(1.-abs(n3(vec3(bp.xz*1.5+wn.xz*1.2,t*.06)).x-.5)*7.),3.)+.7*pow(sat(1.-abs(n3(vec3(bp.xz*2.6-wn.xz,t*.08)).y-.5)*7.),3.);body+=c*(sl*.45+E*.55)*ca*bed;
  vec3 wc=body*(1.-F)+rf*F+specB(wn,V,uSun,.09,.02)*sl*2.;float men=smoothstep(.0006,.0022,dep)*smoothstep(.0075,.0030,dep)*(1.-smoothstep(.1,.4,mo));wc+=(irrAvg(vP)*.10+rf*.16)*men;c=mix(c*mix(1.,.72,smoothstep(.0,.0010,dep)),wc,wa);}
 oC=vec4(c,1.);}` });
  fm.uniforms.uLM.value = lm; const fl = new T.Mesh(pg, fm); fl.frustumCulled = false; g.add(fl); const under = [fl]; // 鏡の絵には床を描かない
  { // 屈折用の下絵（半解像度）では床の網目を1/4に間引く
    const { W, H } = pg.userData, lo = new Uint32Array(((W - 1) >> 1) * ((H - 1) >> 1) * 6 + 6); let q = 0; for (let j = 0; j + 2 < H; j += 2) for (let i = 0; i + 2 < W; i += 2) { const a = j * W + i; lo.set([a, a + 2 * W, a + 2, a + 2, a + 2 * W, a + 2 * W + 2], q); q += 6; } const li = new T.BufferAttribute(lo.subarray(0, q), 1), hi = pg.index; g.userData.lod = on => { pg.setIndex(on ? li : hi); lods.forEach(f => f(on)); }; }
  // 氷レンガの窓（内部に奥行きのある半透明ブロック）
  const wm = mat({ vs: `in vec4 aB;out vec3 vP,vN;out vec4 vB;void main(){vP=position;vN=normal;vB=aB;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fs: /* glsl */`in vec3 vP,vN;in vec4 vB;void main(){vec3 V=normalize(cameraPosition-vP),n=normalize(vN);float id=vB.x;bool bk=vB.w>1.5;vec3 off=vec3(id*7.,id*3.,id*5.);
 vec3 T1=refract(-V,normalize(n+(n3(vP*1.3+off).xyz-.5)*.5+(n3(vP*4.1+off).xyz-.5)*.18),.763);float cl=0.,bb=0.;for(int i=0;i<4;i++){vec3 q=vP+T1*(.03+.06*float(i));vec4 a=n3(q*1.7+off);vec4 b=n3(q*4.3+off*2.);cl+=smoothstep(.40,.80,a.x*.7+b.y*.3);bb+=smoothstep(.45,1.,b.w);}cl*=.25;bb*=.25;
 float h=vP.y,id2=fract(id*7.31),id3=fract(id*13.7);vec3 tone=id2<.5?${O(.93, .030, 215)}:id2<.8?${O(.95, .020, 200)}:${O(.95, .026, 90)};vec3 cool=mix(bk?${O(.925, .034, 215)}:${O(.92, .034, 205)},tone,.45)*(bk?3.25:2.8);vec3 warm=${O(.92, .075, 78)}*3.4;
 float gl=bk?exp(-sq(vP.x*.40)-sq((h-2.9)*.40)):exp(-sq((vP.z+1.2)*.30)-sq((h-3.0)*.34));vec3 L=mix(cool*(.62+.13*h),warm,bk?gl*.16:gl*.78);L*=bk?(.52+.55*gl):(.62+.66*gl);
 // アーチに近い縁は厚い雪が光を遮り、水色に沈む
 float ad=bk?arch2(vP.x,vP.y,2.25,1.45,.9):min(arch2(vP.z+2.95,vP.y,2.35,1.55,1.),arch2(vP.z-3.05,vP.y,2.35,1.55,1.));float rim=smoothstep(-.75,.05,ad+(n3(vP*1.6).x-.5)*.35);L*=mix(vec3(1.),${O(.80, .085, 205)},rim*.80);
 // 奥にもう一層のブロックが透ける（ずれた目地が、にじんで見える）
 {vec3 q=vP+T1*.30;vec2 u=vec2(bk?q.x:q.z,q.y)/vec2(.74,.29)+vec2(.37,.21);u.x+=.5*mod(floor(u.y),2.)+hash1(vec2(floor(u.y),2.))*.6;vec2 f=abs(fract(u)-.5);float jn=max(smoothstep(.40,.5,f.x)*.6,smoothstep(.34,.5,f.y));L*=1.-.10*jn+.10*(hash1(floor(u)+.3)-.5);}
 // ブロックごとの厚み・縦に凍った筋・気泡
 float str=n3(vec3(vP.x*2.6+vP.z*2.6,vP.y*.8,id*9.)).x,str2=n3(vec3(vP.x*.8+vP.z*.8,vP.y*3.1,id*5.)).y;L*=mix(.93,1.06,id3)*mix(.93,1.07,str)*mix(.94,1.06,str2)*mix(1.04,.84,cl)*(1.+.30*bb);
 // 縁: 面取りが光を拾い、目地は薄い水色のにじみ。太さと濃さは場所でばらつく
 float ex=(1.-abs(vB.y))*1.9,ey=1.-abs(vB.z),wj=.10+.13*n3(vec3(vP.x*1.9+vP.z*1.9,vP.y*3.,id)).x,jm=smoothstep(.22,.62,n3(vec3(vP.x*.9+vP.z*.9,vP.y*1.6,3.1)).y);float jt=max(smoothstep(wj,.0,ex)*.55,smoothstep(wj,.0,ey))*(.35+.65*jm);L*=mix(vec3(1.),${O(.74, .070, 215)}*1.06,jt*.62);L*=1.+.12*smoothstep(.28,.10,1.-vB.z)*(1.-jt);
 float nl=.5+.5*dot(n,normalize(vec3(.2,.75,.6)));L*=mix(.90,1.08,nl);
 float F=F_S(.018,sat(dot(n,V)));vec3 c=L*(1.-F)+envR(vP,reflect(-V,n),.12)*F;oC=vec4(c,1.);}` });
  const wg = pk.geo('windows', { a: 'aB' }); const wmsh = new T.Mesh(wg, wm); wmsh.frustumCulled = false; g.add(wmsh);
  // 目地の奥の光（レンガの背後の氷の層）
  const bm = mat({ side: T.DoubleSide, vs: `out vec3 vP;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`, fs: `in vec3 vP;void main(){float k=n3(vP*.8).x;oC=vec4(mix(${O(.80, .05, 215)},${O(.88, .06, 80)},k)*(2.5+1.2*k),1.);}` });
  for (const [x, z, w, d] of [[6.36, -2.95, .16, 5.6], [6.36, 3.05, .16, 5.6], [0, -7.56, 5.4, .16]]) { const m = new T.Mesh(new T.BoxGeometry(w, 5.6, d), bm); m.position.set(x, 2.6, z); g.add(m); }
  { // 氷の足元に寄った雪のかけら（立体の小さな塊）。水が届くと溶けて消える
    const ic = new T.IcosahedronGeometry(1, 1), ng = new T.InstancedBufferGeometry(); { const p = ic.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const s = 1 + .22 * Math.sin(p[i] * 5.1 + p[i + 1] * 3.7) + .16 * Math.sin(p[i + 2] * 6.3 - p[i] * 2.9); p[i] *= s; p[i + 1] *= s * .82; p[i + 2] *= s; } ic.deleteAttribute('normal'); ic.deleteAttribute('uv'); } ng.setAttribute('position', ic.attributes.position);
    const NC = 720, A = new Float32Array(NC * 4), hAt = (x, z) => { const i = Math.max(0, Math.min(F.W - 1, Math.round((x - F.X0) / (F.X1 - F.X0) * (F.W - 1)))), j = Math.max(0, Math.min(F.H - 1, Math.round((z - F.Z0) / (F.Z1 - F.Z0) * (F.H - 1)))); return P[(j * F.W + i) * 3 + 1]; }; let sd = 9; const R = () => ((sd = (sd * 16807) % 2147483647) - 1) / 2147483646;
    for (let k = 0; k < NC; k++) { let x, z; if (k < NC * .88) { const o = DRIFT[(R() * 5) | 0], a = R() * 6.2832, e = .02 + .30 * R() * R() * R(); if (o.R) { x = o.x + Math.cos(a) * (o.R + e); z = o.z + Math.sin(a) * (o.R + e); } else { const s = R() < .5 ? -1 : 1, v = R() < o.w / (o.w + o.d), u = R() * 2 - 1, X = v ? u * (o.w + .06) : s * (o.w + e), Z = v ? s * (o.d + e) : u * (o.d + .06), c = Math.cos(o.r || 0), q = Math.sin(o.r || 0); x = o.x + c * X + q * Z; z = o.z - q * X + c * Z; } } else { const g = (k / 9 | 0) * 2.399; const cx = Math.sin(g * 7.1) * 4.1, cz = -1.2 + Math.cos(g * 5.3) * 4.2; x = cx + (R() + R() - 1) * .30; z = cz + (R() + R() - 1) * .22; } const s = .005 + .017 * Math.pow(R(), 2.6); A.set([x, hAt(x, z) + s * .25, z, s], k * 4); }
    ng.setAttribute('iP', new T.InstancedBufferAttribute(A, 4)); ng.instanceCount = NC;
    const cm = mat({ vs: `uniform sampler2D uWaterT;in vec4 iP;out vec3 vP,vG;void main(){vec2 u=(iP.xz-vec2(${SIM.X0.toFixed(2)},${SIM.Z0.toFixed(2)}))/${SIM.S.toFixed(2)};float w=texture(uWaterT,u).y;float a=iP.x*41.+iP.z*77.,c=cos(a),s=sin(a);vec3 q=vec3(c*position.x+s*position.z,position.y,-s*position.x+c*position.z);vG=q;vP=iP.xyz+q*iP.w*(1.-smoothstep(.06,.34,w));gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
      fs: SNOW + `in vec3 vP,vG;void main(){vec3 V=cameraPosition-vP;float d=length(V);V/=d;vec3 n=normalize(vG+(n3(vG*.9+vP).xyz-.5)*.7);oC=vec4(shadeSnow(vP,n,n,irr(vP,normalize(n+vec3(0.,.35,0.))),mix(.55,1.,smoothstep(-.8,.6,n.y)),SNOWA,V,d),1.);}` });
    const cr = new T.Mesh(ng, cm); cr.frustumCulled = false; g.add(cr); under.push(cr); }
  return { under, group: g, floorAt, floorMat: fm, snowMat: snow, heights: hh };
}
