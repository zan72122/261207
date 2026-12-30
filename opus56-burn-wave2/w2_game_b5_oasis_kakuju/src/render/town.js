// 町・都・木・人・小物。近い物は「原型＋配置」を距離で段を替えて描き、遠い町は読み込み時に1つの網へ展開する。
// どの三角形も自分の「物の番号」を持ち、触った時の動き（戸・お辞儀・揺れ・跳ね・灯り）は番号ごとの表から頂点シェーダが読む
import { gl, Program, buf, vao, tex2D, view } from '../gl.js'; import { COMMON, LIGHTING, col } from '../glsl.js'; import { unmesh, unmeshSlow } from '../base/unpack.js'; import { matData } from '../mats.js'; import MATS from '../matlist.json'; import { inBox } from '../camera.js'; import { clamp } from '../base/math.js';
const VSRC = (near) => COMMON + `
layout(location=0) in vec3 aP;layout(location=1) in uint aQ;layout(location=2) in vec2 aN;layout(location=3) in vec2 aO;layout(location=4) in uvec4 aM;${near ? 'layout(location=5) in uint aI;uniform highp sampler2D iT;' : ''}
uniform highp sampler2D gS,gD,mT;uniform vec3 uLo,uEx;
#ifdef PASS_DEPTH
uniform mat4 uVP;
#else
uniform sampler2D cM;out vec3 vP,vN,vL;out vec4 vC;flat out uint vM;flat out vec4 vT;flat out vec4 vS;flat out vec4 vI;
#endif
#ifdef PASS_PICK
flat out uint vG;uniform mat4 uVP;
#endif
vec3 qrot(vec4 q,vec3 v){vec3 t=2.0*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
vec4 gst(int b,int g){return texelFetch(gS,ivec2(g&255,(g>>8)+b*128),0);}
vec4 gdy(int g){return texelFetch(gD,ivec2(g&255,g>>8),0);}
void rotAx(inout vec3 p,inout vec3 n,vec3 c,vec3 a,float th){float s=sin(th),k=cos(th);vec3 q=p-c;p=c+q*k+cross(a,q)*s+a*dot(a,q)*(1.0-k);n=n*k+cross(a,n)*s+a*dot(a,n)*(1.0-k);}
// 触った物の動き。a：軸の点と種類, d：始まり・強さ・開き・灯り
void mot0(int g,inout vec3 p,inout vec3 n){vec4 a=gst(0,g);int k=int(a.w);if(k==0)return;vec4 d=gdy(g),b=gst(1,g);
 if(k==1||k==3){if(d.z!=0.0)rotAx(p,n,a.xyz,b.xyz,d.z);return;}
 if(k==2){p+=b.xyz*d.z;return;}
 vec4 c=gst(2,g);float t=eye.w-d.x,H=max(c.x,0.05);
 if(k==5&&d.z!=0.0)rotAx(p,n,a.xyz,vec3(0.0,1.0,0.0),d.z);if(k==7)p.y+=d.z;
 if(d.y<=0.0||t<0.0||t>7.0)return;vec3 q=p-a.xyz;float h=clamp(q.y/H,0.0,1.3),A=d.y;
 if(k==4){float e=exp(-t*0.75)*A,w=6.2832*b.w;p.xz+=b.xz*sin(t*w)*e*H*0.075*h*sqrt(h)*(0.4+0.6*smoothstep(0.0,0.25,t));p.y-=abs(sin(t*w))*e*0.02*h*H;}
 else if(k==5){float e=smoothstep(0.0,0.45,t)*(1.0-smoothstep(1.1,1.9,t))*A;vec3 f=vec3(-b.z,0.0,b.x);float s=sin(d.z),co=cos(d.z);f=vec3(f.x*co+f.z*s,0.0,-f.x*s+f.z*co);rotAx(p,n,a.xyz+vec3(0.0,H*c.w,0.0)*step(c.w,h),f,e*b.w*smoothstep(c.w-0.12,c.w+0.12,h));float u=max(0.0,t-2.0);p.y+=abs(sin(u*7.5))*exp(-u*2.6)*step(0.0,t-2.0)*0.05*A;}
 else if(k==6){float w=sqrt(4.9/max(b.w,0.02))*0.5,u=t*w*2.0,m=floor(u/1.0),z=exp2(-1.6*m),f=fract(u);if(m<4.0)p.y+=4.0*f*(1.0-f)*b.w*z*A;float r=sin(t*13.0)*exp(-t*2.6)*0.20*A;rotAx(p,n,a.xyz,normalize(vec3(b.x,0.0,b.z)),r);}
 else if(k==9){float z=min(0.014,0.10/H)*A;p.y+=q.y*z*sin(t*15.0)*exp(-t*3.2);p.xz+=q.xz*-0.5*z*sin(t*15.0)*exp(-t*3.2);}
 else if(k==7){float r=sin(t*6.2832*c.w)*exp(-t*0.9)*b.w*A;rotAx(p,n,a.xyz,normalize(vec3(b.x,0.0,b.z)),r);}
 else if(k==8){rotAx(p,n,a.xyz,b.xyz,sin(t*6.2832*b.w)*exp(-t*0.8)*0.22*A);}
}
// 水に浮く物（舟・水鳥）：水が来るまでは砂の傾きに沿って座り、来たら起き上がって浮く。f：砂の傾き, 座る高さ, 印
void mot(int g,inout vec3 p,inout vec3 n){mot0(g,p,n);vec4 a=gst(0,g);if(a.w<5.5||a.w>7.5)return;vec4 f=gst(3,g);if(f.w<0.5)return;float s=smoothstep(f.z-0.02,f.z+0.32,pool.x);vec2 q=f.xy*(1.0-s);float l=length(q);if(l>0.001)rotAx(p,n,a.xyz,vec3(q.y,0.0,-q.x)/l,atan(l));p.y+=max(pool.x,f.z)+0.012*s*sin(eye.w*1.1+a.x*3.0);}
void main(){
 ${near ? `ivec2 i0=ivec2(int(aI&255u)*4,int(aI>>8));vec4 A=texelFetch(iT,i0,0),Q=texelFetch(iT,i0+ivec2(1,0),0),S=texelFetch(iT,i0+ivec2(2,0),0),T=texelFetch(iT,i0+ivec2(3,0),0);int g=int(A.w)+int(aQ);vec3 lp=uLo+aP*uEx,n=octDec(aN),wp=qrot(Q,lp*S.xyz)+A.xyz;n=normalize(qrot(Q,n/S.xyz));float ls=S.w,as=T.w;vec3 tint=T.rgb;`
    : `int g=int(aQ);vec3 lp=uLo+aP*uEx,n=octDec(aN),wp=lp;vec4 T=gst(3,g);vec3 tint=T.rgb;float ls=1.0,as=1.0;`}
 float w=float(aM.z)/255.0,sf=floor(texelFetch(mT,ivec2(int(aM.x),5),0).w/10.0);
 mot(g,wp,n);vec4 g2=gst(2,g);if(g2.y>0.5)mot(int(g2.y)-1,wp,n);
 // 風：葉と布だけ。付け根からの距離で大きくなる
 if(sf>0.5&&w>0.004){float G=gust(wp.xz)+0.12,ph=dot(wp,vec3(1.7,2.3,1.9));vec3 wd=vec3(wind.x,0.0,wind.y);if(sf<1.5)wp+=wd*(w*w*0.20*G)+vec3(sin(eye.w*4.1+ph*2.0),0.6*sin(eye.w*5.3+ph*2.7),cos(eye.w*4.7+ph*1.8))*w*0.022*(0.4+G);else{float s=sin(eye.w*(3.0+1.5*G)-dot(wp.xz,wind.xy)*4.2+wp.y*2.1);wp+=(wd*(0.35+0.65*s)+n*s*0.5)*w*0.085*(0.35+G);n=normalize(n+wd*cos(eye.w*3.6-dot(wp.xz,wind.xy)*4.2+wp.y*2.1)*0.35*w*(0.35+G));}}
#ifdef PASS_DEPTH
 gl_Position=uVP*vec4(wp,1.0);
#else
 vP=wp;vN=n;vL=vec3(lp.x,-lp.z,lp.y);vM=aM.x;vec4 d=gdy(g);vS=vec4(d.w,d.z,gst(0,g).w,exp(-max(0.0,eye.w-d.x)*1.2)*d.y);vT=vec4(tint,g2.z);
 vec2 um=wp.xz/2048.0+0.5;vec4 cm=max(abs(um.x-0.5),abs(um.y-0.5))<0.499?textureLod(cM,um,1.0):vec4(1.0);float sv=mix(cm.b,cm.a,KC.w);sv=mix(sv,1.0,smoothstep(0.0,14.0,wp.y-gst(0,g).y));float la=aO.y*aO.y*4.0*ls;vC=vec4(0.10+0.90*aO.x*as,la,0.25+1.25*float(aM.y)/255.0,mix(1.0,sv,KD.w));vI=vec4(g2.z,0.0,0.0,0.0);
#ifdef PASS_PICK
 vG=uint(g);gl_Position=uVP*vec4(wp,1.0);
#else
 gl_Position=VP*vec4(wp,1.0);
#endif
#endif
}`;
const FADEF = 'float fadeOf(vec3 wp,vec3 ey,vec4 tf){vec3 tg=tf.xyz;vec3 e=wp-ey,ax=tg-ey;float l=length(ax),t=dot(e,ax)/l,rr=0.28+0.46*clamp(t/l,0.0,1.0),pd=length(e-ax*(t/l)),f=max(smoothstep(rr*0.85,rr*1.25,pd),smoothstep(l-0.75,l-0.32,t));f=max(f,1.0-smoothstep(tf.w+0.05,tf.w+0.20,wp.y));return min(f,smoothstep(1.2,2.5,length(e)));}\n';
const FSRC = COMMON + LIGHTING + `
in vec3 vP,vN,vL;in vec4 vC;flat in uint vM;flat in vec4 vT,vS,vI;uniform highp sampler2D mT;out vec4 o;
const vec3 DUST=${col(0.76, 0.085, 70)},STAIN=${col(0.52, 0.060, 52)},OPEN=${col(0.84, 0.125, 66)};
#ifdef FADE
uniform vec4 uT;
#endif
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
#ifdef FADE
${FADEF}#endif
void main(){vec3 wp=vP;
#ifdef MIRROR
if(wp.y<pool.x)discard;
#endif
#ifdef FADE
{float f=fadeOf(wp,eye.xyz,uT);if(f<0.996&&f<fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(0.06711056,0.00583715))))*0.99+0.005)discard;}
#endif
int m=int(vM);vec4 a=texelFetch(mT,ivec2(m,0),0),b=texelFetch(mT,ivec2(m,1),0),u=texelFetch(mT,ivec2(m,2),0),r0=texelFetch(mT,ivec2(m,3),0),r1=texelFetch(mT,ivec2(m,4),0),r2=texelFetch(mT,ivec2(m,5),0);
 vec3 V=eye.xyz-wp;float dist=length(V);V/=dist;float px=dist*misc.x;vec3 N=normalize(vN);float sf=floor(r2.w/10.0),co=r2.w-sf*10.0,axs=floor(r2.z/100.0),sc=r2.z-axs*100.0;if(!gl_FrontFacing)N=-N;
 vec3 an=abs(N);vec2 q=an.y>max(an.x,an.z)?wp.xz:an.x>an.z?vec2(wp.z,wp.y):vec2(wp.x,wp.y);vec2 lq;{vec3 dl=abs(cross(dFdx(vL),dFdy(vL)));lq=dl.z>max(dl.x,dl.y)?vL.xy:dl.x>dl.y?vL.yz:vL.xz;}
 int p=int(a.w);vec3 c=a.rgb;float rough=r0.x,metal=r0.y,em=0.0;vec3 E=vec3(0.0);
 vec4 n1=tnm(q*sc*2.0+vT.w*17.0),n2=tnm(q*sc*14.0);float fg=0.0;
 if(p==1){vec2 t=lq*b.w,i=floor(t),f=abs(fract(t)-0.5);float d=max(f.x,f.y),w=px*b.w*1.2,av=smoothstep(0.35,0.12,w);vec3 tc=mix(a.rgb,b.rgb,h21(i)*0.9);c=mix(mix(a.rgb,b.rgb,0.45),tc,av);fg=smoothstep(0.43-w,0.47+w,d)*mix(0.35,1.0,av);c=mix(c,u.rgb,fg);rough=mix(rough,0.75,fg);co*=1.0-fg;N=normalize(N+vec3(h21(i)-0.5,h21(i+7.0)-0.5,h21(i+3.0)-0.5)*0.05*av);}
 else if(p==2){float x=axs<0.5?vL.x:axs<1.5?vL.y:vL.z,w=max(px*b.w*6.0,0.10);c=mix(a.rgb,b.rgb,smoothstep(-w,w,sin(x*b.w*6.2832+(axs>1.5?n1.x*2.5:0.0))));}
 else if(p==3){vec2 g=vec2(dot(lq,vec2(1.0,0.0)),lq.y*0.1);vec4 k=tnm(vec2(g.x*22.0,g.y*22.0)*1.6);c=mix(a.rgb,b.rgb,smoothstep(0.25,0.75,k.x*0.7+k.y*0.3));}
 else if(p==4){c=mix(a.rgb,b.rgb,smoothstep(0.36,0.64,tnm(lq*6.4).x));float k=tnm(lq*b.w*2.0).y*0.65+tnm(lq*b.w*6.0).z*0.35,h=smoothstep(u.w,u.w+0.05,k);c=mix(c,u.rgb,h);rough=mix(rough,0.9,h);metal*=1.0-h;co*=1.0-h;}
 float k=1.0-r2.y+r2.y*(1.3*n1.x+0.7*n2.y);c*=k*vC.z*vT.rgb;
 float up=N.y;if(r0.z>0.0)c=mix(c,DUST,smoothstep(0.50,0.95,up)*(0.45+0.55*smoothstep(0.30,0.70,n1.y))*r0.z);if(r0.w>0.0){float s=tnm(vec2(q.x*3.1,q.y*0.31)*2.0).z;c=mix(c,STAIN,smoothstep(0.50,0.74,s)*r0.w*(1.0-an.y));}
 if(p==9&&px<0.012){float s=tnm(q*52.0).x;c*=1.0+(s-0.5)*0.22;}
 if(r1.z>0.0){float f=px*r1.w*1.4,A=r1.z*(1.0-smoothstep(0.3,1.6,f))*mix(0.22,1.0,smoothstep(0.06,0.42,abs(dot(N,KD.xyz))));if(A>0.01){vec4 k1=tn(q*r1.w*2.0),k2=tn(q*r1.w*5.3+3.0);vec2 g=(k1.xy-0.5)*0.75+(k2.zw-0.5)*0.4;vec3 t=an.y>max(an.x,an.z)?vec3(g.x,0.0,g.y):an.x>an.z?vec3(0.0,g.y,g.x):vec3(g.x,g.y,0.0);N=normalize(N+(t-N*dot(t,N))*A);}}
 vec3 L=KD.xyz;float nl=dot(N,L),nv=max(dot(N,V),0.02),ao=vC.x,sh=mix(1.0,min(shStat(wp,N),shDyn(wp,N)),KD.w)*vC.w*contact(wp);
 float tr=r1.x,df=sat(nl)*(1.0-tr*0.35)+tr*sat(-nl)*0.95;if(sf>0.5&&sf<1.5)df=mix(df,sat(nl*0.5+0.5)*0.62,0.35);
 vec3 am=ambient(N,ao);if(tr>0.0)am=mix(am,ambient(-N,ao),tr*0.4);float lon=lampAt(wp.xz);vec3 lamp=LAMPC*vC.y*lon*2.2;
 vec3 r=c*(1.0-metal)*(KC.rgb*df*sh+am+dynLight(wp,N)+lamp);
 vec3 H=normalize(L+V);float vh=sat(dot(V,H)),fr=pow(1.0-vh,5.0);vec3 F0=mix(vec3(0.035),c,metal),F=F0+(1.0-F0)*fr;r+=KC.rgb*sh*sat(nl)*ggx(sat(dot(N,H)),max(rough,0.16))*F*0.25/max(0.25,nv+sat(nl));
 float ef=pow(1.0-nv,5.0);vec3 R=reflect(-V,N);if(metal>0.0||co>0.0){vec3 sk=skyCol(normalize(vec3(R.x,abs(R.y)*0.9+0.04,R.z)))*mix(0.35,1.0,smoothstep(-0.3,0.2,R.y))*ao+LAMPC*vC.y*lon*0.6;r+=sk*(F0*metal*(1.0-rough*0.4)+co*(0.04+0.90*ef)*(1.0-rough));if(co>0.0)r+=KC.rgb*sh*sat(nl)*ggx(sat(dot(N,H)),0.18)*co*0.04;}
 if(r1.y>0.0)r+=c*(am*0.7+KC.rgb*sh*0.35)*r1.y*pow(1.0-nv,3.0);
 // 灯：窓・ランプ・炎。夜の輪が届くとともり、触った物は昼でもともる
 float lit=max(lon,vS.x);
 if(p==5){float g=0.45+tnm(wp.xz*2.6+wp.y*2.6).x,cr=smoothstep(0.0,0.6,nv);E=mix(a.rgb,b.rgb,smoothstep(0.35,0.65,n1.y))*g*r2.x*mix(0.7,1.0,cr);r=mix(r,r*0.45,1.0-lit*0.6)+E*lit*mix(0.55,1.0,misc.w)*0.85;em=lit*0.55*misc.w;}
 else if(p==6){float fl=0.92+0.08*sin(eye.w*7.0+vT.w*40.0);r=r*0.8+a.rgb*r2.x*lit*fl*mix(0.45,1.0,misc.w);em=lit*mix(0.5,1.0,misc.w);}
 else if(p==7){float f=1.0-nv;vec3 fc=mix(a.rgb,b.rgb,smoothstep(0.15,0.75,f));float fk=0.85+0.25*tn(vec2(eye.w*5.0+vT.w*30.0,wp.y*4.0)).x;r=fc*r2.x*mix(0.35,1.0,max(lit,0.35))*fk;em=0.9*max(lit,0.35);}
 else if(p==8&&vN.y>0.985){c*=0.42;vec2 g=(tnm(wp.xz*3.0+eye.w*0.12).xy-0.5)*0.10;vec3 n8=normalize(vec3(g.x,1.0,g.y));vec3 R8=reflect(-V,n8);float f8=0.02+0.98*pow(1.0-max(dot(n8,V),0.0),5.0);r=mix(c*(am+KC.rgb*sh*0.5),skyCol(vec3(R8.x,abs(R8.y)+0.02,R8.z)),clamp(f8+0.10,0.0,0.9))+KC.rgb*sh*pow(sat(dot(R8,L)),220.0)*3.0;}
 if(vS.z>0.5&&vS.z<1.5&&vS.y!=0.0)r+=c*OPEN*0.5*sat(abs(vS.y))*max(misc.w,0.25);
 o=vec4(fin(r,wp),em);}`;
const PICK = `flat in uint vG;in vec3 vP;out vec4 o;
#ifdef FADE
uniform vec4 uT;uniform vec3 uE;${FADEF}#endif
void main(){
#ifdef FADE
if(fadeOf(vP,uE,uT)<0.5)discard;
#endif
uint g=vG+1u;o=vec4(float(g&255u),float((g>>8)&255u),0.0,255.0)/255.0;}`;
const stride = 16, layout = (b, off = 0) => [{ loc: 0, buf: b, size: 3, type: gl.UNSIGNED_SHORT, norm: true, stride, off }, { loc: 1, buf: b, size: 1, type: gl.UNSIGNED_SHORT, int: true, stride, off: off + 6 }, { loc: 2, buf: b, size: 2, type: gl.BYTE, norm: true, stride, off: off + 8 }, { loc: 3, buf: b, size: 2, type: gl.UNSIGNED_BYTE, norm: true, stride, off: off + 10 }, { loc: 4, buf: b, size: 4, type: gl.UNSIGNED_BYTE, int: true, stride, off: off + 12 }];
const TH = [0, 9.5, 30, 92, 215, 530, 1160]; // この距離から先は次の段（tools/world/gather.py の誤差と同じ基準）
export function makeTown(tx, P, objs) {
  const mk = (n, near, def, fs) => new Program(n, def + VSRC(near), fs), T = {}, MR = '#define MIRROR\n';
  // 映り込みだけ水面より下を捨てる。本番のシェーダに discard を置かないと、iPad の GPU が隠れた面の計算を省ける
  T.near = mk('town', true, '', FSRC); T.nc = mk('townFade', true, '#define FADE\n', '#define FADE\n' + FSRC); T.far = mk('townFar', false, '', FSRC); T.nm = mk('townM', true, MR, MR + FSRC); T.fm = mk('townFarM', false, MR, MR + FSRC); const dfs = 'out vec4 o;void main(){o=vec4(1.0);}'; T.nd = mk('townSh', true, '#define PASS_DEPTH\n', dfs); T.np = mk('townPick', true, '#define PASS_PICK\n', PICK); T.npf = mk('townPickFade', true, '#define PASS_PICK\n', '#define FADE\n' + PICK); T.fp = mk('farPick', false, '#define PASS_PICK\n', PICK);
  tx.mT = tex2D({ w: 128, h: 6, ifmt: gl.RGBA32F, fmt: gl.RGBA, type: gl.FLOAT, data: matData(MATS), min: gl.NEAREST, mag: gl.NEAREST });
  // 近い物
  const M = P.near.meta, inst = view(P.near, M.inst).slice(), ni = inst.length / 16, IW = 1024, ih = Math.ceil(ni / 256), idat = new Float32Array(IW * ih * 4); for (let i = 0; i < ni; i++) if (objs.name(inst[i * 16 + 3]) === 'fennec') { inst[i * 16 + 1] -= 50; objs.fox = inst[i * 16 + 3]; } /* 動くフェネックが引き継ぐ */ idat.set(inst); tx.iT = tex2D({ w: IW, h: ih, ifmt: gl.RGBA32F, fmt: gl.RGBA, type: gl.FLOAT, data: idat, min: gl.NEAREST, mag: gl.NEAREST });
  const g = unmesh(P.near, M.v, M.i, 16), nb = buf(g.V), nib = buf(g.I, gl.ELEMENT_ARRAY_BUFFER), idb = [0, 1, 2, 3].map(() => gl.createBuffer()), vaos = idb.map((b) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, 2 * ni * 2, gl.DYNAMIC_DRAW); return vao([...layout(nb), { loc: 5, buf: b, size: 1, type: gl.UNSIGNED_SHORT, int: true, div: 1 }], nib); }); let fine = null;
  const pr = M.protos.map((p) => { const lv = [null, null, null, null, null]; for (const [k, o, c] of p.l) lv[k] = [o, c]; return { ...p, lv, max: Math.max(...p.l.map((q) => q[0])), fine: null }; }), byI = new Map(pr.map((p) => [p.k + ':' + p.i[1], p]));
  // 物ごとの球：中心と半径
  const sph = new Float32Array(ni * 4), rot = (q, v) => { const [x, y, z, w] = q, tx_ = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx_ + y * tz - z * ty, v[1] + w * ty + z * tx_ - x * tz, v[2] + w * tz + x * ty - y * tx_]; };
  for (const p of pr) for (let i = p.i[0]; i < p.i[0] + p.i[1]; i++) { const o = i * 16, s = [inst[o + 8], inst[o + 9], inst[o + 10]], c = rot(inst.subarray(o + 4, o + 8), [p.c[0] * s[0], p.c[1] * s[1], p.c[2] * s[2]]); sph[i * 4] = inst[o] + c[0]; sph[i * 4 + 1] = inst[o + 1] + c[1]; sph[i * 4 + 2] = inst[o + 2] + c[2]; sph[i * 4 + 3] = p.r * Math.max(...s.map(Math.abs)) * 1.08 + 0.15; }
  const tmp = [0, 1, 2, 3, 4, 5].map(() => new Uint16Array(ni)), ids = new Uint16Array(ni), cnt = [0, 0, 0, 0, 0, 0], list = [0, 1, 2, 3].map(() => []), lvOf = (p, k) => { for (let j = k; j <= 4; j++) if (p.lv[j]) return j; for (let j = k; j >= 0; j--) if (p.lv[j]) return j; return -1; };
  // どの物をどの段で描くか。mode 0 本番 1 映り込み 2 影 3 指の判定
  // 目と姫のあいだに入る物は、姫の前だけ点描で透かす（丸ごと消さない）
  let hide = null; const blocks = (e, x, y, z, r) => { const dx = hide[0] - e[0], dy = hide[1] - e[1], dz = hide[2] - e[2], l2 = dx * dx + dy * dy + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - e[0]) * dx + (y - e[1]) * dy + (z - e[2]) * dz) / l2)); return Math.hypot(e[0] + dx * t - x, e[1] + dy * t - y, e[2] + dz * t - z) < r + 1.05; };
  const gather = (mode, cam, eye, q, bias = 0, cut = 0.0011, from = 0, to = pr.length) => { const pl = cam && cam.pl, L = list[mode]; L.length = 0; let n = 0, tris = 0; for (let a = from; a < to; a++) { const p = pr[a]; cnt.fill(0); for (let i = p.i[0], e = p.i[0] + p.i[1]; i < e; i++) { const o = i * 4, x = sph[o], y = sph[o + 1], z = sph[o + 2], r = sph[o + 3]; if (mode === 2 && R.skip && R.skip.has(i)) continue; if (pl) { let out = false; for (let k = 0; k < 5; k++) { const w = pl[k]; if (w[0] * x + w[1] * y + w[2] * z + w[3] < -r * w[4]) { out = true; break; } } if (out) continue; } const d = Math.hypot(x - eye[0], y - eye[1], z - eye[2]) - r; if (r < cut * d) continue; if ((mode === 0 || mode === 3) && hide && d < 9 && (d < 2.5 || blocks(eye, x, y, z, r))) { tmp[5][cnt[5]++] = i; continue; } let k = bias; while (k < 4 && d * q > TH[k + 1]) k++; if (k === 0 && !fine) k = 1; tmp[k][cnt[k]++] = i; } for (let u = 0; u < 6; u++) if (cnt[u]) { const k = u === 5 ? (fine ? 0 : 1) : u; let m = k === 0 && p.fine ? p.fine : null, src = m ? 1 : 0; if (!m) { const j = lvOf(p, Math.max(k, p.lv[0] ? k : Math.max(1, k))); if (j < 0) continue; m = p.lv[j]; } ids.set(tmp[u].subarray(0, cnt[u]), n); L.push(p, src, m[0], m[1], n, cnt[u], u === 5 ? 1 : 0); n += cnt[u]; tris += (m[1] / 3) * cnt[u]; } } if (n) { gl.bindBuffer(gl.ARRAY_BUFFER, idb[mode]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, ids.subarray(0, n)); } return tris; };
  const flush = (mode, pg, L, fd = 0) => { const A = list[mode]; for (let s = 0; s < 2; s++) { if (s && !fine) break; let bound = false; for (let i = 0; i < A.length; i += 7) { if (A[i + 1] !== s || A[i + 6] !== fd) continue; if (!bound) { gl.bindVertexArray(s ? fine.vaos[mode] : vaos[mode]); gl.bindBuffer(gl.ARRAY_BUFFER, idb[mode]); bound = true; } const p = A[i]; gl.uniform3f(L.uLo, ...(s ? p.fine[2] : p.lo)); gl.uniform3f(L.uEx, ...(s ? p.fine[3] : p.ex)); gl.vertexAttribIPointer(5, 1, gl.UNSIGNED_SHORT, 0, A[i + 4] * 2); gl.drawElementsInstanced(gl.TRIANGLES, A[i + 3], gl.UNSIGNED_INT, A[i + 2] * 4, A[i + 5]); } } };
  // 遠い町：展開して、方角ごとの塊にまとめる
  const far = expandFar(P.far, objs);
  let cam_y = 0; const C0 = new Map(), row = (i) => { gl.bindTexture(gl.TEXTURE_2D, tx.iT.t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, (i % 256) * 4, Math.floor(i / 256), 4, 1, gl.RGBA, gl.FLOAT, inst.subarray(i * 16, i * 16 + 16)); }, R = { protos: pr, inst, sph, far, gather, draws: 0, feet: -99,
    // 物の部品1つを上下にずらす／置き直す（動く版に引き継ぐ時や、舟が動く時）
    lift(i, dy) { inst[i * 16 + 1] += dy; sph[i * 4 + 1] += dy; row(i); },
    put(i, p, q) { const o = i * 16; let c = C0.get(i); if (!c) { const iq = [-inst[o + 4], -inst[o + 5], -inst[o + 6], inst[o + 7]]; C0.set(i, (c = rot(iq, [sph[i * 4] - inst[o], sph[i * 4 + 1] - inst[o + 1], sph[i * 4 + 2] - inst[o + 2]]))); } inst.set(p, o); inst.set(q, o + 4); const w = rot(q, c); sph[i * 4] = p[0] + w[0]; sph[i * 4 + 1] = p[1] + w[1]; sph[i * 4 + 2] = p[2] + w[2]; row(i); },
    draw(cam, q = 1, tgt = null, lite = 0) { hide = tgt; cam_y = cam.eye[1]; let t = gather(0, cam, cam.eye, q); gl.disable(gl.CULL_FACE); let L = T.near.use(tx); flush(0, T.near, L); if (hide) { L = T.nc.use(tx); gl.uniform4f(L.uT, hide[0], hide[1], hide[2], R.feet > -50 && cam_y > R.feet + 0.3 ? R.feet : -99); flush(0, T.nc, L, 1); } R.draws = list[0].length / 7; L = T.far.use(tx); for (const c of far) { if (!inBox(cam.pl, c.lo, c.hi)) continue; gl.uniform3f(L.uLo, ...c.lo); gl.uniform3f(L.uEx, ...c.ex); gl.bindVertexArray(c.va); const z = lite > 2 || (lite > 1 && c.rb > 0) || (lite > 0 && (c.rb === 1 || c.rb === 3)), k = z ? c.n1 : c.n; gl.drawElements(gl.TRIANGLES, k, gl.UNSIGNED_INT, z ? c.n * 4 : 0); t += k / 3; R.draws++; } return t; },
    mirror(cam, eye, q) { const t = gather(1, cam, eye, q, 1, 0.004); gl.disable(gl.CULL_FACE); flush(1, T.nm, T.nm.use(tx)); const L = T.fm.use(tx); let u = 0; for (const c of far) { if (!inBox(cam.pl, c.lo, c.hi)) continue; gl.uniform3f(L.uLo, ...c.lo); gl.uniform3f(L.uEx, ...c.ex); gl.bindVertexArray(c.va); gl.drawElements(gl.TRIANGLES, c.n1, gl.UNSIGNED_INT, c.n * 4); u += c.n1 / 3; } return t + u; },
    // 影は何コマかに分けて描ける（part/parts）
    shadow(M4, part = 0, parts = 1) { const a = Math.floor((pr.length * part) / parts), b = Math.floor((pr.length * (part + 1)) / parts); gather(2, null, [0, 0, 0], 0.55, 1, 0.0022, a, b); const L = T.nd.use(tx); gl.uniformMatrix4fv(L.uVP, false, M4); gl.disable(gl.CULL_FACE); flush(2, T.nd, L); },
    // 影の一部だけを描き直す／動いている物だけを描く
    shadowIn(M4, pl) { gather(2, { pl }, [0, 0, 0], 0.55, 1, 0.0022); const L = T.nd.use(tx); gl.uniformMatrix4fv(L.uVP, false, M4); gl.disable(gl.CULL_FACE); flush(2, T.nd, L); },
    shadowOnly(M4, S) { const L2 = list[2]; L2.length = 0; let n = 0; for (const i of S) { const p = pr.find((q) => i >= q.i[0] && i < q.i[0] + q.i[1]), m = p.lv[lvOf(p, 1)]; ids[n] = i; L2.push(p, 0, m[0], m[1], n, 1, 0); n++; } gl.bindBuffer(gl.ARRAY_BUFFER, idb[2]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, ids.subarray(0, n)); const L = T.nd.use(tx); gl.uniformMatrix4fv(L.uVP, false, M4); gl.disable(gl.CULL_FACE); flush(2, T.nd, L); },
    pick(cam, M4, eye, raw) { gather(3, cam, eye, 1); let L = T.np.use(tx); gl.uniformMatrix4fv(L.uVP, false, M4); gl.disable(gl.CULL_FACE); flush(3, T.np, L); if (hide && raw) flush(3, T.np, L, 1); else if (hide) { L = T.npf.use(tx); gl.uniformMatrix4fv(L.uVP, false, M4); gl.uniform4f(L.uT, hide[0], hide[1], hide[2], R.feet > -50 && cam_y > R.feet + 0.3 ? R.feet : -99); gl.uniform3f(L.uE, eye[0], eye[1], eye[2]); flush(3, T.npf, L, 1); } L = T.fp.use(tx); gl.uniformMatrix4fv(L.uVP, false, M4); for (const c of far) { if (!inBox(cam.pl, c.lo, c.hi)) continue; gl.uniform3f(L.uLo, ...c.lo); gl.uniform3f(L.uEx, ...c.ex); gl.bindVertexArray(c.va); gl.drawElements(gl.TRIANGLES, c.n, gl.UNSIGNED_INT, 0); } },
    async addFine(F, wait) { const m = F.meta, vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, m.nv * 16, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.ni * 4, gl.STATIC_DRAW); await unmeshSlow(F, m.v, m.i, 16, async (k, o, d) => { const st = 1 << 20; for (let a = 0; a < d.length; a += st) { await wait(); gl.bindVertexArray(null); const t = k ? gl.ELEMENT_ARRAY_BUFFER : gl.ARRAY_BUFFER; gl.bindBuffer(t, k ? ib : vb); gl.bufferSubData(t, o + a, d.subarray(a, Math.min(d.length, a + st))); } }); await wait(); const vs = idb.map((b) => vao([...layout(vb), { loc: 5, buf: b, size: 1, type: gl.UNSIGNED_SHORT, int: true, div: 1 }], ib)); for (const p of m.protos) { const q = byI.get(p.k + ':' + p.i[1]); if (!q) throw new Error('細かい網の相手がありません'); q.fine = [p.l[0][1], p.l[0][2], p.lo, p.ex]; } fine = { vaos: vs }; },
    get fine() { return !!fine; } };
  return R;
}
function expandFar(P, objs) {
  const M = P.meta, g = unmesh(P, M.v, M.i, 16), inst = view(P, M.inst), V16 = new Uint16Array(g.V.buffer), N8 = new Int8Array(g.V.buffer), chunks = new Map(), items = [];
  for (const p of M.protos) { const lv = new Map(p.l.map((q) => [q[0], q])); for (let i = p.i[0]; i < p.i[0] + p.i[1]; i++) { const o = i * 16, x = inst[o], z = inst[o + 2], r = Math.hypot(x, z), a = Math.floor(((Math.atan2(x, -z) / (2 * Math.PI) + 1) % 1) * 24), rb = r < 320 ? 0 : r < 900 ? 1 : r < 2800 ? 2 : 3, l = lv.get(inst[o + 11]) || p.l[0]; const key = rb * 24 + a; let c = chunks.get(key); if (!c) chunks.set(key, (c = { nv: 0, ni: 0, it: [], lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] })); const l2 = lv.get(l[0] + 1) || l; c.nv += l[4] + (l2 === l ? 0 : l2[4]); c.ni += l[2] + l2[2]; c.it.push([p, o, l, l2]); const R = p.r * Math.max(Math.abs(inst[o + 8]), Math.abs(inst[o + 9]), Math.abs(inst[o + 10])) + Math.hypot(...p.c) + 0.5; for (let k = 0; k < 3; k++) { c.lo[k] = Math.min(c.lo[k], inst[o + k] - R); c.hi[k] = Math.max(c.hi[k], inst[o + k] + R); } } }
  void items; const out = [], px = objs.proxies || new Map();
  for (const [key, c] of chunks) {
    const bx = px.get(key) || []; const nv = c.nv + bx.length * 24, ni = c.ni + bx.length * 72, B = new ArrayBuffer(nv * 16), U8 = new Uint8Array(B), U16 = new Uint16Array(B), I8 = new Int8Array(B), I = new Uint32Array(ni), ex = [0, 1, 2].map((k) => c.hi[k] - c.lo[k]), sc = ex.map((e) => 65535 / e); let v = 0, w = 0;
    const put = (x, y, z, nx, ny, nz, gid, ao, la, mat, tint, sw) => { const b = v * 16, h = v * 8; U16[h] = clamp(Math.round((x - c.lo[0]) * sc[0]), 0, 65535); U16[h + 1] = clamp(Math.round((y - c.lo[1]) * sc[1]), 0, 65535); U16[h + 2] = clamp(Math.round((z - c.lo[2]) * sc[2]), 0, 65535); U16[h + 3] = gid; const s = Math.abs(nx) + Math.abs(ny) + Math.abs(nz) || 1; let a = nx / s, e = ny / s; if (nz < 0) { const t = (1 - Math.abs(e)) * (a >= 0 ? 1 : -1); e = (1 - Math.abs(a)) * (e >= 0 ? 1 : -1); a = t; } I8[b + 8] = Math.round(a * 127); I8[b + 9] = Math.round(e * 127); U8[b + 10] = ao; U8[b + 11] = la; U8[b + 12] = mat; U8[b + 13] = tint; U8[b + 14] = sw; v++; };
    const done = new Map(); let mid = 0; for (const pass of [0, 1]) { if (pass) mid = w; for (const q0 of c.it) { const [p, o] = q0, l = q0[2 + pass]; if (pass && l === q0[2]) { const d = done.get(o) - l[3]; for (let q = l[1], e = l[1] + l[2]; q < e; q++) I[w++] = g.I[q] + d; continue; } const [qx, qy, qz, qw] = inst.subarray(o + 4, o + 8), sx = inst[o + 8], sy = inst[o + 9], sz = inst[o + 10], go = inst[o + 3], v0 = v, X = inst[o], Y = inst[o + 1], Z = inst[o + 2], ex0 = p.ex[0] / 65535, ex1 = p.ex[1] / 65535, ex2 = p.ex[2] / 65535;
      const r00 = 1 - 2 * (qy * qy + qz * qz), r01 = 2 * (qx * qy - qz * qw), r02 = 2 * (qx * qz + qy * qw), r10 = 2 * (qx * qy + qz * qw), r11 = 1 - 2 * (qx * qx + qz * qz), r12 = 2 * (qy * qz - qx * qw), r20 = 2 * (qx * qz - qy * qw), r21 = 2 * (qy * qz + qx * qw), r22 = 1 - 2 * (qx * qx + qy * qy);
      for (let s = l[3], e = l[3] + l[4]; s < e; s++) { const h = s * 8, b = s * 16, x = (p.lo[0] + V16[h] * ex0) * sx, y = (p.lo[1] + V16[h + 1] * ex1) * sy, z = (p.lo[2] + V16[h + 2] * ex2) * sz; let nx = N8[b + 8] / 127, ny = N8[b + 9] / 127, nz = 1 - Math.abs(nx) - Math.abs(ny); if (nz < 0) { const t = (1 - Math.abs(ny)) * (nx >= 0 ? 1 : -1); ny = (1 - Math.abs(nx)) * (ny >= 0 ? 1 : -1); nx = t; } nx /= sx; ny /= sy; nz /= sz; put(r00 * x + r01 * y + r02 * z + X, r10 * x + r11 * y + r12 * z + Y, r20 * x + r21 * y + r22 * z + Z, r00 * nx + r01 * ny + r02 * nz, r10 * nx + r11 * ny + r12 * nz, r20 * nx + r21 * ny + r22 * nz, go + V16[h + 3], g.V[b + 10], g.V[b + 11], g.V[b + 12], g.V[b + 13], g.V[b + 14]); }
      if (!pass) done.set(o, v0); const d = v0 - l[3]; for (let q = l[1], e = l[1] + l[2]; q < e; q++) I[w++] = g.I[q] + d; }
    if (pass) { const m0 = mid - bx.length * 36; for (let q = m0; q < mid; q++) I[w++] = I[q]; } else for (const q of bx) { const F = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]], ca = Math.cos(q.y), sa = Math.sin(q.y); for (const n of F) { const v0 = v, t = n[0] ? [0, 1, 0] : [1, 0, 0], u = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]]; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const l = [0, 1, 2].map((k) => (n[k] + a * t[k] + b * u[k]) * q.s[k] * 0.5); put(q.p[0] + l[0] * ca + l[2] * sa, q.p[1] + l[1], q.p[2] - l[0] * sa + l[2] * ca, n[0] * ca + n[2] * sa, n[1], -n[0] * sa + n[2] * ca, q.g, 200, 0, q.m, 153, 0); } I[w] = v0; I[w + 1] = v0 + 1; I[w + 2] = v0 + 2; I[w + 3] = v0; I[w + 4] = v0 + 2; I[w + 5] = v0 + 3; w += 6; } } }
    out.push({ rb: Math.floor(key / 24), lo: c.lo, hi: c.hi, ex, n: mid, n1: w - mid, va: vao(layout(buf(U8)), buf(I, gl.ELEMENT_ARRAY_BUFFER)) });
  }
  return out;
}
