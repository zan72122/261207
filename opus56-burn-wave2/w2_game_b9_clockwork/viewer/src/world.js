// world.js — 庭園そのもの：塊の表示、部品ごとの動き（軸の回転・触れた時の弾み）、葉のそよぎ、水
import * as THREE from 'three';
import { U, mat } from './shade.js'; import { WEAR_F } from './wear.js';
import { decodeChunk } from './load.js';
export const NR = 6, NB = 10;
Object.assign(U, {
  uShaft: { value: null }, uPart: { value: null }, uSem: { value: null },
  uRip: { value: Array.from({ length: NR }, () => new THREE.Vector4(0, -999, 0, 99)) }, uRipC: { value: Array.from({ length: NR }, () => new THREE.Vector4(1, .8, .4, 0)) }, // 触れた所から広がる輪：xyz と経過秒、色と強さ
  uBloom: { value: Array.from({ length: NB }, () => new THREE.Vector4(0, 0, 0, 0)) },   // 花が開いた円：x, z, 半径, 縁の幅
  uPulse: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, -1, 0)) },   // 力の波：x, z, 半径, 強さ
  uWind: { value: new THREE.Vector4(.8, .35, 1, 0) }, uLamp: { value: 0 }, uTexN: { value: null }, uLeaf: { value: null }, uWear: { value: 1 },
});
// ---- 部品の動き：頂点の共有部分
export const PART_V = /* glsl */`
precision highp sampler2D;
uniform highp sampler2D uShaft,uPart,uSem;uniform mat4 modelMatrix;uniform vec4 uRip[${NR}],uBloom[${NB}],uWind;
in vec4 aP;
vec4 fetch(highp sampler2D t,int i){return texelFetch(t,ivec2(i&255,i>>8),0);}
vec3 turn(vec3 p,vec3 a,float g){float c=cos(g),s=sin(g);return p*c+cross(a,p)*s+a*dot(a,p)*(1.-c);}
vec2 octs(vec2 e){return e;}
vec3 unoct(vec2 e){vec3 n=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y);if(n.y<0.){vec2 s=vec2(n.x>=0.?1.:-1.,n.z>=0.?1.:-1.);vec2 q=(1.-abs(n.zx))*s;n.x=q.x;n.z=q.y;}return normalize(n);}
float s8(float v){return (v>127.5?v-256.:v)/127.;}
// 触れた物の弾み：S0 = 支点 xyz・灯り, S1 = 伸び・傾き・傾く軸の向き・水や花の量
void poke(int sem,inout vec3 p,inout vec3 n,out float glow,out float aux){vec4 a=fetch(uSem,sem*2),b=fetch(uSem,sem*2+1);glow=a.w;aux=b.w;if(b.x!=0.||b.y!=0.){vec3 q=p-a.xyz;q.y*=1.+b.x;q.xz*=1.-b.x*.45;vec3 ax=vec3(cos(b.z),0.,sin(b.z));q=turn(q,ax,b.y);n=turn(n,ax,b.y);p=a.xyz+q;}}
void spin(int sh,inout vec3 p,inout vec3 n){if(sh<0)return;vec4 a=fetch(uShaft,sh*3),b=fetch(uShaft,sh*3+1);p=a.xyz+turn(p-a.xyz,b.xyz,a.w)+fetch(uShaft,sh*3+2).xyz;n=turn(n,b.xyz,a.w);}
float bloomAt(vec2 x){float o=0.;for(int i=0;i<${NB};i++){vec4 b=uBloom[i];if(b.z>0.)o=max(o,smoothstep(b.z+b.w,b.z-b.w,distance(x,b.xy)));}return o;}
vec3 ripple(vec3 p,float soft){vec3 o=vec3(0.);for(int i=0;i<${NR};i++){float t=uRip[i].w;if(t>4.)continue;vec3 d=p-uRip[i].xyz;float r=length(d.xz)+abs(d.y)*.6;float f=r-t*5.5;float k=exp(-f*f*.9)*exp(-t*1.1)*exp(-r*.10);vec2 u=d.xz/max(.2,length(d.xz));o.xz+=u*k*soft*sin(f*2.6+1.2);o.y-=k*soft*.35;}return o;}
vec3 sway(vec3 p,float ph,float k){float t=uTime;vec2 w=uWind.xy;float g=sin(p.x*.21+p.z*.17-t*1.1)*.5+sin(p.x*.07-p.z*.11-t*.53)*.5;float s=sin(t*(1.7+ph)+ph*17.+p.x*.6)*.5+sin(t*3.1+ph*39.)*.22;return vec3(w.x,0.,w.y)*(g*.7+s*.5)*k*uWind.z+vec3(s*.3,abs(s)*.1,-s*.24)*k*uWind.z;}
`;
export const LIT_F = /* glsl */`
uniform vec4 uRip[${NR}],uRipC[${NR}],uPulse[4];uniform float uLamp;uniform sampler2D uTexN;
// 触れた所から光の輪が面をつたって広がる。力の波は地面を金色に渡っていく
vec3 ringLight(vec3 p,vec3 c){vec3 o=vec3(0.);for(int i=0;i<${NR};i++){float t=uRip[i].w;if(t>2.6)continue;float r=distance(p,uRip[i].xyz),f=r-t*4.2;float k=exp(-f*f*(f>0.?16.:2.2))*exp(-t*1.5)*uRipC[i].w;o+=uRipC[i].rgb*k;}
 for(int i=0;i<4;i++){vec4 u=uPulse[i];if(u.w<=0.)continue;float r=distance(p.xz,u.xy),f=r-u.z;float k=exp(-f*f*(f>0.?1.2:.10))*u.w;o+=vec3(1.25,.80,.30)*k;}return (c*2.2+vec3(.05,.035,.02))*o;}
vec3 shadeDyn(vec3 c,vec3 p,vec3 n){float s=sunDyn(p,n);if(s<.995){float l=sunStatic(p,n)*smoothstep(-.05,.12,dot(n,uSunDir));vec3 sh=mix(vec3(1.),vec3(.40,.47,.60),l*(1.-s));c*=sh;}return c*footAO(p,n);}
vec4 tri(vec3 p,vec3 n,float s){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;return texture(uTexN,p.zy*s+vec2(.37,.11))*w.x+texture(uTexN,p.xz*s+vec2(.71,.53))*w.y+texture(uTexN,p.xy*s)*w.z;}
${WEAR_F}
`;
export const ID_F = `vec4 idOut(int s,vec3 p){int e=int(sqrt(min(1.,distance(p,uCam)/2500.))*65535.+.5);return vec4(float(s&255),float(s>>8),float(e&255),float(e>>8))/255.;}`;
const OUT_ID = `flat out ivec2 vId;`, IN_ID = `flat in ivec2 vId;`;
// 種類ごとの絵作り。main: 本番 / depth: 影 / id: 触れた物を探す
const G = {
  solid: {
    vs: `in vec2 aU;in vec4 aN;out vec2 vU;out vec3 vP,vN;flat out vec2 vC;${OUT_ID}
void main(){vec3 p=(modelMatrix*vec4(aP.xyz,1.)).xyz;vec3 n=unoct(vec2(s8(aN.x),s8(aN.y)));ivec2 id=ivec2(fetch(uPart,int(aP.w)).xy);float gl,aux;poke(id.x,p,n,gl,aux);vId=id;vU=aU*3.99993896;vP=p;vN=n;vC=vec2(aN.z,gl);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fs: `uniform sampler2D uTex;in vec2 vU;in vec3 vP,vN;flat in vec2 vC;${IN_ID}
void main(){vec3 c=decE(texture(uTex,vU,-.35).rgb);vec3 n=normalize(vN);if(!gl_FrontFacing){/* 一枚布や丸屋根の内側：裏からも見える。光は表より少し弱い */n=-n;c*=.80;}{float D=distance(uCam,vP),f=smoothstep(15.,2.5,D);if(f>0.&&vC.x<18.5){bool gd=vC.x>3.5&&vC.x<4.5||vC.x>17.5;vec4 t=tri(vP,n,gd?.9:2.1),t2=tri(vP,n,gd?3.7:7.3);float q=(t.r-.5)*.55+(t2.g-.5)*.6;bool cl=vC.x>5.5&&vC.x<6.5;c*=1.+q*f*(gd?1.05:cl?.10:vC.x<1.5?.34:.5);/* 足もと：小石と砂粒の細かさまで */float f3=smoothstep(6.5,1.6,D);if(f3>0.){float g3=tri(vP+.7,n,gd?14.:26.).r-.5;c*=1.+g3*f3*(gd?.55:cl?.10:.24);}}}c=shadeDyn(c,vP,n);float k=vC.x;if(k>1.5&&k<2.5||k>14.5&&k<15.5){vec3 v=normalize(uCam-vP);vec3 r=reflect(-v,n);float f=pow(1.-max(dot(n,v),0.),3.);vec3 tint=c/max(.02,dot(c,vec3(.4,.4,.2)));c=c*(.80-.2*f)+envRad(r,.42)*tint*(.13+.30*f);}
 if(k>12.5&&k<13.5){vec3 v=normalize(uCam-vP);float f=pow(1.-max(dot(n,v),0.),4.);c=mix(c,envRad(reflect(-v,n),.05),.12+.5*f);c+=vec3(1.9,1.15,.42)*uLamp*(.55+.45*sin(float(vId.x)*7.))*.8;}
 c+=(c*1.5+vec3(.10,.065,.025))*vC.y;c+=ringLight(vP,c);put(c,vP);}`, two: true,
  },
  card: {
    vs: `in vec4 aC;in vec4 aN;out vec2 vU;out vec3 vP,vR,vN;out float vG;${OUT_ID}
void main(){vec3 p=(modelMatrix*vec4(aP.xyz,1.)).xyz;vec3 n=unoct(vec2(s8(aN.x),s8(aN.y)));ivec2 id=ivec2(fetch(uPart,int(aP.w)).xy);int f=int(aC.a*255.+.5),va=f&3,ty=f>>2;float cn=aN.z,ph=aN.w/255.;vec2 q=vec2(cn==1.||cn==2.?1.:0.,cn>=2.?1.:0.);float gl,aux;poke(id.x,p,n,gl,aux);float d=distance(p,uCam);float up=ty==2?q.y:1.;p+=sway(p,ph,(ty==2?.075:.032)*min(1.,18./d+.35))*up;p+=ripple(p,ty==2?.42:.30)*up;
 vec3 rad=aC.rgb;float op=1.;if(ty==1){op=bloomAt(p.xz);}vG=gl;vR=vec3(rad);vU=(vec2(q.x,1.-q.y)*.984+.008+vec2(float(va),float(ty)))/vec2(4.,3.);vId=ivec2(id.x,ty|(int(op*200.)<<4));vP=p;vN=n;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fs: `uniform sampler2D uLeaf;in vec2 vU;in vec3 vP,vR,vN;in float vG;${IN_ID}
void main(){vec4 t=texture(uLeaf,vU);vec2 g=fwidth(vU)*vec2(2048.,1536.);float lod=max(0.,log2(max(g.x,g.y)));float a=t.a*(1.+min(lod,6.)*.03);a=clamp((a-.5)/max(fwidth(a),.06)+.5,0.,1.);if(a<.06)discard;vec3 c=decE(vR)*(t.rgb*1.95);int ty=vId.y&15;if(ty==1){float op=float(vId.y>>4)/200.;c=mix(c*vec3(.34,.52,.28),c,op);}c=shadeDyn(c,vP,vec3(0.,1.,0.));c+=(c*1.6+vec3(.05,.045,.015))*vG;c+=ringLight(vP,c);put(c,vP);outC.a=a;}`,
    fsAlpha: `uniform sampler2D uLeaf;in vec2 vU;`, alpha: `if(texture(uLeaf,vU).a<.42)discard;`, two: true, a2c: true,
  },
  hull: {
    vs: `in vec4 aC;in vec4 aN;out vec3 vP,vR,vN;out float vG;flat out float vL;${OUT_ID}
void main(){vec3 p=(modelMatrix*vec4(aP.xyz,1.)).xyz;vec3 n=unoct(vec2(s8(aN.x),s8(aN.y)));ivec2 id=ivec2(fetch(uPart,int(aP.w)).xy);float gl,aux;poke(id.x,p,n,gl,aux);p+=ripple(p,.22);vL=aN.z<4.5?1.:0.;if(aN.z>4.5&&aN.z<5.5){float op=bloomAt(p.xz);vR=mix(aC.rgb*vec3(.66,.78,.62),aC.rgb,op);}else vR=aC.rgb;vG=gl;vId=id;vP=p;vN=n;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fs: `uniform sampler2D uMass;in vec3 vP,vR,vN;in float vG;flat in float vL;${IN_ID}
vec3 mass(vec3 p,vec3 n,float s){vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;return texture(uMass,p.zy*s).rgb*w.x+texture(uMass,p.xz*s+.37).rgb*w.y+texture(uMass,p.xy*s+.71).rgb*w.z;}
void main(){vec3 n=normalize(vN);vec3 c=decE(vR);if(vL>.5){/* 遠いほど大きな葉の模様に乗りかえ、画面の上での葉の大きさと濃淡を保つ */float D=distance(uCam,vP),o=log2(max(D,5.)/5.),i0=floor(o),w=smoothstep(.25,.75,o-i0),s0=3.3*exp2(-i0);vec3 m=mix(mass(vP,n,s0),mass(vP,n,s0*.5),w)*2.;m=mix(m,m*m,.38);float q=tri(vP,n,.33).r;c*=m*(.52+.40*q);}else{vec4 t=tri(vP,n,5.);c*=.86+.28*t.r;}c=shadeDyn(c,vP,n);c+=(c*1.6+vec3(.05,.045,.015))*vG;c+=ringLight(vP,c);put(c,vP);}`, two: true,
  },
  mover: {
    vs: `in vec2 aN;in vec4 aC,aR;in vec2 aU;out vec3 vP,vN,vA,vQ,vM;out vec4 vK,vD;out float vG;out vec2 vT;${OUT_ID}
void main(){vT=aU/4096.;vec3 p=(modelMatrix*vec4(aP.xyz,1.)).xyz,q=p;vec3 n=unoct(aN);vec3 n0=n;ivec2 id=ivec2(fetch(uPart,int(aP.w)).xy);spin(id.y,p,n);float gl,aux;poke(id.x,p,n,gl,aux);float mk=aR.a;float me=mod(mk,16.);vK=vec4(aC.a,me/15.,floor(mk/16.),aux);vA=aC.rgb*aC.rgb;vM=aR.rgb/255.;vQ=q;vD=vec4(0.);vec4 ax4=id.y>=0?fetch(uShaft,id.y*3+1):vec4(1.);if(ax4.w<.5){vec3 o=fetch(uShaft,id.y*3).xyz,ax=normalize(ax4.xyz+vec3(0.,1e-5,0.));vec3 rd=p-o;rd-=ax*dot(rd,ax);vD=vec4(rd,smoothstep(.80,.95,abs(dot(n,ax))));}vG=gl;vId=id;vP=p;vN=n;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fs: `in vec3 vP,vN,vA,vQ,vM;in vec4 vK,vD;in float vG;in vec2 vT;uniform float uWear;${IN_ID}
void main(){gP=vP;vec3 n=normalize(vN),v=normalize(uCam-vP);if(dot(n,v)<-.2)n=-n;float D=distance(uCam,vP);vec3 qx=dFdx(vQ),qy=dFdy(vQ),qn=normalize(cross(qx,qy));vec3 a=vA,amb=decE(vM);float ro=vK.x,me=vK.y;float wb=0.,ln=0.;
 if(me>.5&&a.r>a.b*1.18)a*=vec3(1.09,.965,.88);/* 原版の金属は、互いの映り込みで少し赤みに寄る */if(vK.z>14.5||me>.5||abs(vK.z-2.)<.5){float bv=bevelOf(vN,vP);if(vK.z>14.5){float sl=slope(qx,qy,qn,vT.y);bv=max(bv,smoothstep(.28,.46,sl)*smoothstep(.97,.88,sl));}float ao=clamp(dot(amb,vec3(.33))/max(.001,dot(ambient(n),vec3(.33))),0.,1.);Wear w=wear(a,ro,me,vQ,qn,bv,ao,vId.y<0?smoothstep(.70,.97,n.y):0.,uWear,D);wb=w.edge;ln=w.lines;}else{vec4 t=tri(vQ,qn,1.3);a*=1.+(t.r-.5)*.35/(1.+D*.05);}float fd=1./(1.+D*.05);float s=min(sunStatic(vP,n),sunDyn(vP,n));vec3 am=amb*.92+ambient(n)*.04;vec3 c;if(vK.y>.5&&vD.w>.02){float rl=length(vD.xyz);c=mix(pbr(a,ro,me,n,v,am,s),brushed(a*(1.+.10*(texture(uTexN,vec2(rl*2.7,.37)).r-.5)*fd),ro,n,v,vD.xyz/max(rl,.02),am,s),vD.w*smoothstep(.05,.2,rl)*(1.-.75*smoothstep(22.,75.,D))*smoothstep(.15,.7,me));}else{if(abs(vK.z-8.)<.5)a=pow(a,vec3(1.7));c=pbr(a,ro,me,n,v,am,s);}if(abs(vK.z-8.)<.5){/* 花びらは薄いので、裏からの日も透ける */float bk=max(0.,dot(-n,uSunDir));vec3 tc=a*a/max(.05,max(a.r,max(a.g,a.b)));c=c*.78+tc*(uSunE*(.05+.13*bk)*sunStatic(vP,uSunDir)+amb*.28);}c+=(c*1.4+vec3(.16,.10,.03))*vG;c+=ringLight(vP,c);put(c,vP);}`, two: true,
  },
  far: {
    vs: `out vec3 vP,vQ;out float vG;${OUT_ID}
void main(){vec3 p=(modelMatrix*vec4(aP.xyz,1.)).xyz,n=vec3(0.,1.,0.);vQ=p;vId=ivec2(fetch(uPart,int(aP.w)).xy);float aux;poke(vId.x,p,n,vG,aux);vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fs: `uniform sampler2D uFar0,uFar1,uSkyT;uniform vec3 uFarC;in vec3 vP,vQ;in float vG;${IN_ID}
void main(){vec3 d=vQ-uFarC;float az=atan(d.x,-d.z)/6.2831853;az=fract(az);float el=degrees(atan(d.y,length(d.xz)));vec2 u=vec2(az*2.,(27.-el)/34.);float wa=az*2.;vec2 dx=vec2(dFdx(d.x),dFdx(d.z)),dy=vec2(dFdy(d.x),dFdy(d.z));float r2=dot(d.xz,d.xz);vec2 gx=vec2((dx.x*-d.z+dx.y*d.x)/r2/3.14159265,dFdx(u.y)),gy=vec2((dy.x*-d.z+dy.y*d.x)/r2/3.14159265,dFdy(u.y));vec3 c=u.x<1.?textureGrad(uFar0,u,gx,gy).rgb:textureGrad(uFar1,u-vec2(1.,0.),gx,gy).rgb;/* 遠景の絵のうち、空が写っている所は捨てて、本当の空を見せる（木が空の板を背負わない） */float al=1.;if(el>-1.5){vec3 q=abs(c-textureLod(uSkyT,vec2(az,(90.-el)/96.),0.).rgb);/* 一画素ごとの差に加えて、ぼかした絵どうしでも比べる（雲の細かい粒を、物と取り違えない） */vec3 w=abs((u.x<1.?textureLod(uFar0,u,3.):textureLod(uFar1,u-vec2(1.,0.),3.)).rgb-textureLod(uSkyT,vec2(az,(90.-el)/96.),2.).rgb);al=min(smoothstep(.030,.070,max(q.r,max(q.g,q.b))),smoothstep(.022,.050,max(w.r,max(w.g,w.b))));if(al<.05)discard;}c=decE(c);c+=(c*1.6+vec3(.13,.085,.035))*vG+ringLight(vP,c)*.6;putFar(c,vP);outC.a=al;}`, two: true, a2c: true,
  },
  water: {
    vs: `in vec4 aN,aC,aR;in vec2 aU;out vec3 vP,vN,vB,vR;out vec2 vU;out float vF,vG;flat out vec2 vK;${OUT_ID}
void main(){vec3 p=(modelMatrix*vec4(aP.xyz,1.)).xyz;vec3 n=unoct(vec2(s8(aN.x),s8(aN.y)));ivec2 id=ivec2(fetch(uPart,int(aP.w)).xy);float gl,aux;poke(id.x,p,n,gl,aux);vB=aC.rgb;vR=aR.rgb;vU=aU/128.;vF=aN.w/255.;vK=vec2(aN.z,aux);vG=gl;vId=id;vP=p;vN=n;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fs: `in vec3 vP,vN,vB,vR;in vec2 vU;in float vF,vG;flat in vec2 vK;${IN_ID}
void main(){vec3 v=normalize(uCam-vP),n=normalize(vN);if(dot(n,v)<0.)n=-n;vec3 amb=decE(vR);float D=distance(uCam,vP);float s=sunStatic(vP,n)*sunDyn(vP,n);float kind=vK.x,flow=vK.y;vec3 c;
 if(kind<.5){vec2 q=vP.xz;float t=uTime;vec4 a=texture(uTexN,q*.22+vec2(t*.018,-t*.012)),b=texture(uTexN,q*.61+vec2(-t*.03,t*.021)),e=texture(uTexN,q*1.7+vec2(t*.05,t*.04));float k=(.05+.10*flow)/(1.+D*.012);k*=.62*(1.+1.3*smoothstep(12.,3.,D));vec3 w=normalize(n+vec3((a.g-.5)+(b.g-.5)*.7+(e.g-.5)*.4,0.,(a.b-.5)+(b.b-.5)*.7+(e.b-.5)*.4)*k*2.2);
  for(int i=0;i<${NR};i++){float tt=uRip[i].w;if(tt>3.)continue;vec3 d=vP-uRip[i].xyz;float r=length(d);float f=r-tt*2.2;float kk=exp(-f*f*3.)*exp(-tt*1.3)*uRipC[i].w;w=normalize(w+vec3(d.x,0.,d.z)/max(r,.05)*sin(f*9.)*kk*.35);}
  vec3 deep=vec3(.026,.200,.262);vec3 body=deep*(amb*2.0+uSunE*.13*s);
  /* 近くの浅い水：揺れて見える底の小石、光の網、流れにそって走る筋 */float nr=smoothstep(17.,5.,D);if(nr>0.){vec3 rd=refract(-v,w,.75);vec2 bq=q+rd.xz/max(.30,-rd.y)*.20;vec2 g=bq*8.5,ci=floor(g);float d1=9.,d2=9.;vec2 id;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),h=wh(ci+o).xy;vec2 dd=ci+o+.5+(h-.5)*.8-g;float l=dot(dd,dd);if(l<d1){d2=d1;d1=l;id=ci+o;}else d2=min(d2,l);}
   vec4 h=wh(id+3.);float gap=smoothstep(.04,.30,sqrt(d2)-sqrt(d1));vec3 pb=mix(mix(vec3(.40,.35,.28),vec3(.62,.57,.48),h.x),mix(vec3(.30,.36,.38),vec3(.62,.44,.38),h.y),step(.72,h.z))*(.35+.65*gap);vec2 cq=bq*1.9;float c1=texture(uTexN,cq*.8+vec2(t*.06,t*.04),2.6).r,c2=texture(uTexN,cq*1.05-vec2(t*.05,-t*.055),2.6).g,ca=pow(1.-min(1.,abs(c1-c2)*6.),2.5);body=mix(body,pb*vec3(.44,.80,.90)*(amb*1.7+uSunE*(.11+.30*ca)*s),nr*.70);
   float rr=length(q);if(abs(rr-6.4)<.45&&abs(vP.y)<.4){float an=atan(q.y,q.x)*6.4;float st=texture(uTexN,vec2(an*.16-t*(.03+.20*flow),rr*1.9)).r*.6+texture(uTexN,vec2(an*.47-t*(.05+.38*flow),rr*4.3+.4)).b*.4;body*=.82+.36*smoothstep(.35,.65,st);w=normalize(w+vec3(q.x,0.,q.y)/rr*(st-.5)*(.10+.22*flow));}}float fr=.02+.98*pow(1.-max(dot(w,v),0.),5.);vec3 r=reflect(-v,w);r.y=abs(r.y);/* まわりを石や木に囲まれた細い流れには、低い空は映らない */float oc=clamp(dot(amb,vec3(.33))/max(.01,dot(ambient(vec3(0.,1.,0.)),vec3(.33)))*1.15,.34,1.);c=mix(body,envRad(r,.04)*.92*mix(oc*oc,1.,smoothstep(.30,.85,r.y)),clamp(fr+.04,0.,1.));vec3 h=normalize(v+uSunDir);c+=uSunE*s*pow(max(dot(w,h),0.),900.)*9.;float g1=texture(uTexN,q*5.3+vec2(t*.09,-t*.05)).r*texture(uTexN,q*7.9-vec2(t*.07,t*.10)).g;c+=uSunE*s*smoothstep(.56,.70,g1)*.35*(.35+.65*flow)*smoothstep(26.,6.,D);}
 else{float sp=kind<1.5?.35:1.9;vec2 q=kind<1.5?vP.xz*1.1:vec2(vU.x*1.4,vU.y*.42);if(kind>1.5){q=vec2((abs(n.x)>abs(n.z)?vP.z:vP.x)*1.3,vP.y*.55);}float t=uTime;float a=texture(uTexN,q+vec2(0.,t*sp*.55)).r,b=texture(uTexN,q*2.3+vec2(.3,t*sp*.92)).g;float f=smoothstep(.30,.72,a*.62+b*.55);vec3 al=mix(vec3(.30,.47,.50),vec3(.80,.86,.86),f);c=al*(amb*1.05+uSunE*.3183*(.25+.55*max(dot(n,uSunDir),0.))*s);c+=uSunE*s*pow(f,6.)*.22;float cut=mix(.98,.18,flow);if(kind>1.5){float th=a*.5+b*.5;if(flow<.02||th<cut-.45)discard;}else if(b*.6+a*.4<cut-.15)discard;}
 c+=(c*1.3+vec3(.05,.07,.08))*vG;c+=ringLight(vP,c);put(c,vP);}`, two: true,
  },
};
G.tree = { ...G.far }; G.mleaf = G.mover;
export class World {
  constructor(r, W, M, tex) {
    this.r = r; this.W = W; this.group = new THREE.Group(); this.group.matrixAutoUpdate = false; this.chunks = []; this.mats = {}; this.tex = tex; this.tris = 0;
    // 軸
    this.shafts = M.shafts; const ns = M.shafts.length * 3, hs = Math.ceil(ns / 256); this.shA = new Float32Array(256 * hs * 4); M.shafts.forEach((s, i) => { this.shA.set([s[0], s[1], s[2], 0, s[3], s[4], s[5], s[6] === 0 ? 1 : 0, 0, 0, 0, 0], i * 12); }); this.shT = this.data(this.shA, hs); U.uShaft.value = this.shT;
    // 部品：構造物の番号と軸の番号
    const ov = new Map(M.over.map(o => [o[0] + '_' + o[1], o[2]])); const np = W.parts.length, hp = Math.ceil(np / 256), pa = new Float32Array(256 * hp * 4); W.parts.forEach(([s, h], i) => { pa.set([s, ov.get(s + '_' + h) ?? h, 0, 0], i * 4); }); U.uPart.value = this.data(pa, hp); this.partA = pa;
    // 構造物：支点と触れた時の状態
    const n = W.sems.length * 2, h = Math.ceil(n / 256); this.seA = new Float32Array(256 * h * 4); this.box = W.sems.map(s => s[4]); W.sems.forEach((s, i) => { const b = s[4]; this.seA.set([(b[0] + b[3]) / 2, b[1], (b[2] + b[5]) / 2, 0, 0, 0, 0, 0], i * 8); }); this.seT = this.data(this.seA, h); U.uSem.value = this.seT; this.seDirty = true;
    this.shaftDirty = true; this.lodK = 1000; this.lodPx = 1.2; this.thin = 0; this.fr = new THREE.Frustum(); this.m4 = new THREE.Matrix4();
  }
  data(a, h) { const t = new THREE.DataTexture(a, 256, h, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; }
  matFor(g, pass, pg, cut) {
    const k = (cut ? 'cut-' : '') + g + pass + (g === 'solid' && pass === 'main' ? pg : ''); if (this.mats[k]) return this.mats[k]; const d = G[g], u = {}; if (g === 'solid') u.uTex = { value: this.tex.pages[pg] }; if (g === 'far' || g === 'tree') { u.uFar0 = { value: this.tex.far[0] }; u.uFar1 = { value: this.tex.far[1] }; u.uFarC = { value: new THREE.Vector3(0, 4.5, -8) }; u.uSkyT = { value: this.tex.sky }; }
    const fs = pass === 'main' ? LIT_F + d.fs : pass === 'depth' ? `${d.fsAlpha || ''}void main(){${d.alpha || ''}outC=vec4(1.);}` : `${ID_F}${d.fsAlpha || ''}${IN_ID}in vec3 vP;void main(){${d.alpha || ''}int s=vId.x+1;outC=idOut(s,vP);}`;
    const m = mat({ vs: PART_V + d.vs, fs: cut ? fs.replace('void main(){', 'void main(){cutAway(vP);') : fs, uniforms: u, side: d.two ? THREE.DoubleSide : THREE.FrontSide, a2c: pass === 'main' && d.a2c }); this.mats[k] = m; return m;
  }
  async addChunk(c, buf) {
    const g = await decodeChunk(c, buf); const m = new THREE.Mesh(g, this.matFor(c.g, 'main', c.pg)); m.frustumCulled = false; m.matrixAutoUpdate = false; const s = c.s / 65535, pg = c.pg; m.matrix.makeScale(s, s, s).setPosition(...c.o); m.matrixWorld.copy(m.matrix); m.matrixWorldAutoUpdate = false;
    m.renderOrder = c.g === 'card' ? 3 : c.g === 'water' ? 4 : c.g === 'far' || c.g === 'tree' ? 5 : c.d < 14 ? 0 : 1; const e = { m, c, box: g.boundingBox.clone(), g: c.g, pg, lod: g.userData.lod }; if (c.g === 'mover' || c.g === 'mleaf') e.box.expandByScalar(c.d < 60 ? 2.5 : 12); else e.box.expandByScalar(.2); this.chunks.push(e); this.group.add(m); this.tris += c.ni / 3;
  }
  // 目から姫までの線が、この塊にかかるか
  near(b, p) { const q = U.uCut.value; this.bx ??= new THREE.Box3(); this.ray ??= new THREE.Ray(); this.hp ??= new THREE.Vector3(); this.bx.copy(b).expandByScalar(.9); if (this.bx.containsPoint(p)) return true; this.ray.origin.copy(p); this.ray.direction.set(q.x - p.x, q.y - p.y, q.z - p.z); const L = this.ray.direction.length(); this.ray.direction.divideScalar(L); const h = this.ray.intersectBox(this.bx, this.hp); return !!h && h.distanceTo(p) < L; }
  // どの塊を、どの細かさで描くか。形の誤差が画面で px 画素を超えない一番粗い並びを選ぶ
  setPass(pass, cam, filter) {
    this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); this.fr.setFromProjectionMatrix(this.m4); let n = 0; const k = this.lodK, px = this.lodPx, p = cam.position, fixed = pass === 'depth' ? .03 : 0, cut = pass !== 'depth' && U.uCut.value.w > 0, hard = this.blocked;
    for (const e of this.chunks) { const v = this.fr.intersectsBox(e.box) && (!filter || filter(e)); e.m.visible = v; if (!v) continue; e.m.material = this.matFor(e.g, pass, e.pg, cut && (hard || e.g !== 'solid' && e.g !== 'mover') && this.near(e.box, p)); const L = e.lod; let l = L[0]; if (L.length > 1) { const d = Math.max(.5, e.box.distanceToPoint(p)); if (e.g === 'card') { const f = pass === 'depth' ? 0 : this.thin; if (f && d > 9) l = L[Math.min(2, f)]; } else for (let i = 1; i < L.length; i++) if (fixed ? L[i][2] <= fixed : L[i][2] * k / d < px) l = L[i]; } e.m.geometry.setDrawRange(l[0], l[1]); n += l[1] / 3; } return n;
  }
  setAngle(i, a) { this.shA[i * 12 + 3] = a; this.shaftDirty = true; }
  // 回転（四元数）と平行移動で動く部品：リンク・カム花・桶
  setPose(i, x, y, z, w, dx, dy, dz) { const o = i * 12, a = this.shA; if (w < 0) { x = -x; y = -y; z = -z; w = -w; } const s = Math.sqrt(x * x + y * y + z * z); if (s > 1e-5) { a[o + 4] = x / s; a[o + 5] = y / s; a[o + 6] = z / s; } a[o + 3] = 2 * Math.atan2(s, w); a[o + 8] = dx; a[o + 9] = dy; a[o + 10] = dz; this.shaftDirty = true; }
  setSem(i, glow, stretch, tilt, dir, aux) { const o = i * 8; const a = this.seA; a[o + 3] = glow; a[o + 4] = stretch; a[o + 5] = tilt; a[o + 6] = dir; if (aux != null) a[o + 7] = aux; this.seDirty = true; }
  flush() { if (this.shaftDirty) { this.shT.needsUpdate = true; this.shaftDirty = false; } if (this.seDirty) { this.seT.needsUpdate = true; this.seDirty = false; } }
}
