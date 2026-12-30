// 世界の固体：駅・町・島・列車。部品ごとの動きと、構造物ごとの光り方・弾み方を頂点の側で読む
import { gl, Program, tex2D, buffer, attrs, fbo } from '../base/gl.js';
import { COMMON, SKY, LIGHT, VEIL, SHADOW } from './glsl.js'; import { TILE } from './patterns.js'; import { boxIn } from '../base/math.js'; import { Occl } from './occl.js';
const LAYER = { 1: 0, 2: 1, 3: 2, 4: 3, 18: 4, 9: 5, 19: 6 }; // 原典の模様番号 → 焼いた模様の層
const VIN = `layout(location=0) in vec3 aP;layout(location=1) in uint aPid;layout(location=2) in vec2 aN;layout(location=3) in vec2 aM;layout(location=4) in vec2 aUV;layout(location=5) in vec4 aC;layout(location=6) in vec4 aH;
#ifdef NEAR
layout(location=7) in vec4 aL0;layout(location=8) in vec4 aL1;
#endif
uniform vec4 uB;uniform float uUS;uniform vec2 uRail;uniform vec3 uRE[2];uniform vec4 uCL[6];uniform mat4 uM;uniform int uPO;uniform vec3 uWh;uniform highp sampler2D tPid,tSt,tMat;
vec3 rot(vec3 v,vec3 a,float w){float c=cos(w),s=sin(w);return v*c+cross(a,v)*s+a*dot(a,v)*(1.-c);}
vec4 s0,s1;int sid;vec3 nrm;vec3 loc;
vec3 place(){vec3 p=uB.xyz+uB.w*aP;vec2 e=aN;vec3 n=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y);if(n.y<0.)n.xz=(1.-abs(n.zx))*vec2(n.x>=0.?1.:-1.,n.z>=0.?1.:-1.);n=normalize(n);loc=p;
 int id=int(aPid)+uPO;ivec2 q=ivec2((id&255)*4,id>>8);vec4 k=texelFetch(tPid,q,0);sid=int(k.x+.5);ivec2 z=ivec2((sid&127)*2,sid>>7);s0=texelFetch(tSt,z,0);s1=texelFetch(tSt,z+ivec2(1,0),0);
 if(k.y>.5){vec3 pv=texelFetch(tPid,q+ivec2(1,0),0).xyz,ax=texelFetch(tPid,q+ivec2(2,0),0).xyz;if(k.y<1.5){float w=k.z*s0.z;p=pv+rot(p-pv,ax,w);n=rot(n,ax,w);}else if(k.y<2.5){p=pv+rot(p-pv,ax,s0.z);n=rot(n,ax,s0.z);}else if(k.y<3.5)p+=ax*k.z*s0.z;else if(k.y<4.5){float w=-uWh.x/max(k.z,.05);p=pv+rot(p-pv,vec3(1,0,0),w);n=rot(n,vec3(1,0,0),w);}else if(k.y<5.5){float w=-uWh.x/uWh.y+k.z;vec3 c=rot(ax,vec3(1,0,0),w)-ax;p+=c*aH.w;}if(k.y>5.5){float s=aUV.x*uUS,a=smoothstep(uRail.x+26.,uRail.x,s)*smoothstep(uRail.y-60.,uRail.y,s);p.y-=(1.-a)*(1.-a)*7.;if(a<.01)p=s>uRail.x?uRE[0]:uRE[1];}}
 vec4 bx=texelFetch(tPid,q+ivec2(3,0),0);if(s0.y!=0.||s1.w!=0.){p.y+=(p.y-bx.y)*s0.y;p.xz+=(p.xz-bx.xz)*s1.w;}
#ifndef RIGID
 if(k.y<3.5&&aH.w>0.){float ph=dot(p.xz,vec2(.23,.31));float g=sin(uEye.w*1.7+ph)*.6+sin(uEye.w*3.9+ph*2.7+aH.z*6.)*.3+.35;p.xz+=uWind.xy*uWind.z*aH.w*g*.16;p.y-=uWind.z*aH.w*abs(g)*.03;}
#endif
 nrm=n;return p;}`;
// 頂点から画素へ渡す値は最小限に（タイル型 GPU では、これが1コマのメモリをそのまま決める）
const VMAIN = COMMON + VIN + `
out vec3 vP;out mediump vec3 vN;out mediump vec4 vA;out vec4 vK;out mediump vec3 vL;out mediump vec4 vS;flat out int vM;
#if defined(NEAR)||defined(CAR)
out vec3 vQ;
#endif
void main(){vec3 p=place();vec4 w=uM*vec4(p,1);vP=w.xyz;vN=mat3(uM)*nrm;int c=int(aM.y+.5);vM=c|(sid<<8);vec4 m3=texelFetch(tMat,ivec2(3,c),0);
#if defined(NEAR)||defined(CAR)
 vQ=loc;
#endif
 vA=vec4(aC.rgb*aC.rgb,aM.x/255.);vK.xy=aUV*uUS*m3.xy;float h=mix(aH.x,aH.y,uKeyE.w)*32.-6.;vK.z=smoothstep(h-1.3,h+1.3,uKey.w);vK.w=m3.z;
 float around=s0.w,le=aC.a*aC.a*16.*around;vL=vec3(1.,.503,.146)*(le/(1.+le*uHazeC.w*.32));
#ifdef NEAR
 vec4 a=aL0*aL0,b=aL1*aL1;vL+=vec3(1.,.503,.146)*16.*(dot(a,uLamp[0])+dot(b,uLamp[1]));
#endif
 vL*=eK(.42);
#ifdef CAR
 // 車両の灯（車両ごとに6つまで）と、駅の灯8つ
 for(int i=0;i<6;i++){if(uCL[i].w<.01)continue;vec3 l=uCL[i].xyz-p;float r2=dot(l,l);vL+=vec3(1.,.60,.27)*uCL[i].w*(max(dot(nrm,l)/sqrt(r2)*.75+.25,0.)/(r2+.9));}
 for(int i=0;i<8;i++){float l=uLamp[i>>2][i&3];if(l<=.02)continue;vec3 q=uLampP[i].xyz-w.xyz;float r2=dot(q,q);vL+=vec3(1.,.503,.146)*(l*uLampP[i].w*eK(.42)*.30*max(dot(vN,q)/sqrt(r2)*.8+.2,0.)/(r2+2.5));}vL/=1.+vL.r*uHazeC.w*.9;
#endif
 vL+=s1.rgb;vS=vec4(s0.x,s0.w,aH.z,1.);gl_Position=uVP*w;}`;
// 遠い町: 三角形が画素ほどの大きさなので、色は頂点で決めてしまう。画素では窓の灯と雲の被りだけ
const VFAR = COMMON + SKY + LIGHT + `vec3 hazeCol(vec3 d){return skyLut(normalize(vec3(d.x,max(d.y*.35,.0)+.035,d.z)))+uHazeC.rgb;}` + VIN + `
out mediump vec3 vC;out vec4 vW;out float vT;flat out float vI;
void main(){vec3 p=place();vec4 w=uM*vec4(p,1);vec3 q=w.xyz-uEye.xyz;float t=length(q);vec3 d=q/t,N=normalize(mat3(uM)*nrm);if(dot(N,d)>0.)N=-N;int k=int(aM.y+.5);vec4 m0=texelFetch(tMat,ivec2(0,k),0),m1=texelFetch(tMat,ivec2(1,k),0),m3=texelFetch(tMat,ivec2(3,k),0);
 vec3 alb=aC.rgb*aC.rgb;float ao=aM.x/255.,h=mix(aH.x,aH.y,uKeyE.w)*32.-6.,vis=smoothstep(h-1.3,h+1.3,uKey.w),lit=s0.x;vec3 em=vec3(0);int ek=int(m1.y+.5);if(ek==1){em=vec3(1.,.60,.25)*m1.z*lit*.42;alb*=mix(.6,1.,lit);}else if(ek==3)em=vec3(1.,.80,.50)*m1.z*lit;
 float le=aC.a*aC.a*16.*s0.w;vec3 vL=vec3(1.,.503,.146)*(le/(1.+le*uHazeC.w*.55))*eK(.42)+s1.rgb;float nl=dot(N,uKey.xyz),tr=m1.x;{float vy=smoothstep(-200.,-420.,w.y)*smoothstep(.05,.2,tr);alb=mix(alb,dot(alb,vec3(.34,.56,.10))*vec3(1.12,.94,.50),.66*vy)*(1.-.30*vy);}vec3 E=mix(uKeyE.rgb,uKeyHi.rgb,smoothstep(40.,900.,w.y));float ao2=ao*ao*.35+ao*.65;vec3 kd=alb*(1.-m0.w*.7);
 vec3 c=kd*(E*(max(nl,0.)*(1.-tr*.5)+tr*.55*max(-nl,0.)+tr*.18)*vis/PI+ambC(N)*ao2/PI+vL/PI);float fr=pow(1.-sat(-dot(N,d)),5.);c+=ambC(reflect(d,N))/PI*(.04+.5*fr*(1.-m0.z))*ao2*.6;c+=em*eK(.62)*mix(ek==1?vec3(.075,.050,.026)/(1.+m1.z*.22):vec3(.2),vec3(1.),smoothstep(-420.,-150.,w.y))+ringGlow(w.xyz)*(kd+.06)*1.6;
 float f=1.-exp(-t*uDeck.w);vC=mix(c,hazeCol(d),f);vT=t;vI=float(sid);vW=vec4(aUV*uUS*m3.xy,ek==2?m1.z*(1.-f)*eK(.62)*mix(1.,.62,sat(uHazeC.w-.6))*mix(.075,1.,smoothstep(-420.,-150.,w.y)):0.,lit*m1.w);gl_Position=uVP*w;if(ek==1&&w.y<-420.&&fract(aH.z*57.3)>=(m1.z>20.?.45:1.01)*smoothstep(.42,.95,uHazeC.w))gl_Position=vec4(2.,2.,2.,1.);}`;
const FFAR = COMMON + `uniform sampler2D tCloudA,tCloudB;` + VEIL.slice(VEIL.indexOf('vec3 veil'), VEIL.indexOf('vec3 hazeCol')) + `
in mediump vec3 vC;in vec4 vW;in float vT;flat in float vI;out vec4 o;
void main(){vec3 col=vC;if(vW.z>0.){vec2 w=vW.xy;vec2 c=floor(w);float h=hash2(c+vI*1.7);float on=smoothstep(h*.92,h*.92+.06,vW.w*1.25);vec2 f=fract(w)-.5;float g=exp(-2.2*(f.x*f.x+(f.y-.2)*(f.y-.2)));col+=vec3(1.,.56,.20)*vW.z*(.40+.95*g)*(.7+.6*hash2(c+9.))*on;}if(uMisc.z>.5)col=veil(col,vT,gl_FragCoord.xy);o=encC(col,gl_FragCoord.xy);}`;
const FRAG = COMMON + SKY + LIGHT + VEIL + SHADOW + `
in vec3 vP;in mediump vec3 vN;in mediump vec4 vA;in vec4 vK;in mediump vec3 vL;in mediump vec4 vS;flat in int vM;out vec4 o;uniform highp sampler2D tMat;
#if defined(NEAR)||defined(CAR)
in vec3 vQ;
#else
#define vQ vP
#endif
uniform sampler3D tN3;uniform highp sampler2DArray tPat;uniform vec4 uGl;uniform vec2 uPM[7];uniform vec4 uLd,uLs;
vec3 specGGX(vec3 n,vec3 v,vec3 l,float r,vec3 F0){vec3 h=normalize(v+l);float a=r*r,a2=a*a,nh=sat(dot(n,h)),nl=sat(dot(n,l)),nv=sat(dot(n,v))+.02,vh=sat(dot(v,h));float d=nh*nh*(a2-1.)+1.;float D=a2/(PI*d*d);float k=a*.5;float G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);return (F0+(1.-F0)*pow(1.-vh,5.))*D*G*nl;}
void main(){int mc=vM&255;float vI=float(vM>>8);vec4 m0=texelFetch(tMat,ivec2(0,mc),0),m1=texelFetch(tMat,ivec2(1,mc),0),m2=texelFetch(tMat,ivec2(2,mc),0);vec3 vV=vP-uEye.xyz;vec3 N=normalize(vN);float t=length(vV);vec3 d=vV/t,V=-d;if(!gl_FrontFacing)N=-N;if(dot(N,V)<0.)N=normalize(N-d*(dot(N,d)+.02));vec3 Ng=N;vec3 alb=vA.rgb;float ao=vA.a,rough=m0.z,metal=m0.w;float wear=m1.w;vec3 em=vec3(0);float ck=1.;int pat=int(m0.x+.5);float fp=t*uFwd.w;
#ifndef FAR
 float lay=vK.w;
 if(lay>-.5){vec3 dpx=dFdx(vP),dpy=dFdy(vP);vec2 dux=dFdx(vK.xy),duy=dFdy(vK.xy);vec4 x=texture(tPat,vec3(vK.xy,lay));vec2 pm=uPM[int(lay+.5)];alb*=mix(vec3(1),m2.yzw,x.r)/mix(vec3(1),m2.yzw,pm.x)*(x.g*2./pm.y);vec3 r1=cross(dpy,N),r2=cross(N,dpx);vec3 Tn=r1*dux.x+r2*duy.x,Bn=r1*dux.y+r2*duy.y;float im=inversesqrt(max(max(dot(Tn,Tn),dot(Bn,Bn)),1e-20));vec2 k=(x.ba-.5)*2.4*m2.x;N=normalize(N+(Tn*k.x+Bn*k.y)*im);}
 vec4 n3=texture(tN3,vQ*.17);float dirt=n3.r;
 if(pat==6||pat==5){vec3 q=vQ/m0.y;float wp=texture(tN3,q*.055).r*2.-1.;vec4 a=texture(tN3,q*.115+vec3(0,wp*.10,0)),b=texture(tN3,q*.43);float y=q.y*.95+1.4*wp;float f=fract(y),k=hash1(floor(y)+3.),k2=hash1(floor(q.y*4.7+2.3*wp)+70.);vec3 c=mix(vec3(1.10),m2.yzw*1.05,sat(.05+.75*k+.5*(b.r-.5)));c*=(.70+.45*k2*.6+.55*(b.g))*mix(1.,.66,smoothstep(.10,0.,f));float cr=smoothstep(.16,.02,a.b),c2=smoothstep(.14,.02,b.b)*(1.-smoothstep(.2,1.2,fp));c*=(1.-.55*cr)*(1.-.35*c2);c*=1.+.45*(a.a-.5);float ms=smoothstep(.35,.85,Ng.y+(b.r-.5)*1.1)*sat(wear*1.7);vec3 mc=vec3(.105,.150,.040)*(.7+.9*b.g);alb=mix(alb*c,mc,ms*.75);vec3 g=vec3(a.a-.5,(b.r-.5)*.8-.3*smoothstep(.16,0.,f),fract(a.a*7.3)-.5)*.85+(vec3(b.r,b.g,b.a)-.5)*.75;N=normalize(N+g*m2.x*1.7*(1.-.6*ms));ao*=1.-.35*cr;}
 else if(pat==11||pat==20){float g=texture(tN3,vP*.31).g,g2=texture(tN3,vP*.045).r;alb*=mix(vec3(1),m2.yzw,sat(.2+(g-.5)*1.3+(g2-.5)*1.5))*(.72+.56*g2);}
 else if(pat==12){float g=texture(tN3,vP*.09).r,g2=n3.g;alb*=mix(vec3(1),m2.yzw,sat((g-.5)*2.+.2))*(.70+.62*g2);}
 else if(pat==7){vec4 a=texture(tN3,vQ*(.33/m0.y));alb*=mix(vec3(1.05),m2.yzw,sat((a.r-.35)*1.6))*(.86+.28*a.g);N=normalize(N+(a.rgb-.5)*.6*m2.x*vec3(1,1,0)+vec3(0,0,a.a-.5)*.2*m2.x);}
 else if(pat==17){float n=texture(tN3,vQ*(1.4/m0.y)).r;rough=sat(rough*(.65+.75*n));float ru=smoothstep(.60,.78,texture(tN3,vQ*(.55/m0.y)+.3).g)*wear;alb=mix(alb,vec3(.115,.050,.022),ru*.8);metal*=1.-ru;}
 else if(pat==23){vec2 c=mod(vK.xy+8.*m0.y,16.*m0.y)-8.*m0.y;float r=length(c)/m0.y,a=atan(c.x,c.y),aa=fwidth(r)*1.2+.004;float hh=abs(fract(a/(2.*PI)*12.+.5)-.5)/12.*2.*PI*r;float mk=smoothstep(.030+aa,.030-aa,hh)*smoothstep(.76-aa,.76+aa,r)*smoothstep(.92+aa,.92-aa,r);for(int i=0;i<2;i++){float an=i==0?uWind.w:uWind.w*12.,L=i==0?.50:.76,wd=i==0?.055:.038;vec2 q=vec2(sin(an),cos(an));float l=dot(c,q)/m0.y,p=abs(c.x*q.y-c.y*q.x)/m0.y;mk=max(mk,smoothstep(-.10-aa,-.10+aa,l)*smoothstep(L+aa,L-aa,l)*smoothstep(aa,-aa,p-wd*(1.-.5*l/L)));}mk=max(mk,max(smoothstep(.95-aa,.95+aa,r),smoothstep(.07+aa,.07-aa,r)));alb=mix(alb,m2.yzw,mk);ck=1.-mk;}
 else alb*=1.+(dirt-.5)*.30*(wear+.3)*2.;
 if(pat!=6&&pat!=11&&pat!=12)alb*=1.-wear*.35*sat((texture(tN3,vQ*vec3(.5,.10,.5)).g-.42)*2.4);
 alb*=1.+(vS.z-.5)*.08;
#endif
 // 灯・窓・時計: 点いている間だけ自分で光る
 float lit=vS.x;int ek=int(m1.y+.5);
 if(ek==1){em=mix(vec3(1.,.74,.40),vec3(1.,.60,.24),.45)*m1.z*lit;alb*=mix(.6,1.,lit);}
 else if(ek==2){vec2 w=vK.xy;vec2 c=floor(w);float h=hash2(c+vI*1.7);float on=smoothstep(h*.92,h*.92+.06,lit*wear*1.25+.0);vec2 f=fract(w)-.5;float g=exp(-2.2*(f.x*f.x+(f.y-.2)*(f.y-.2)));float cur=smoothstep(.30,.36,abs(f.x+.03*sin(w.y*9.)));vec3 e=vec3(1.,.56,.20)*m1.z*(.40+.95*g)*(.7+.6*hash2(c+9.));e=mix(e,e*vec3(1.,.6,.4)*.7,cur);em=e*on;rough=.09;metal=0.;}
 else if(ek==3)em=vec3(1.,.80,.50)*m1.z*lit*ck;
 em*=eK(.62);
 float nl=dot(N,uKey.xyz);float vis=vK.z;
#if defined(NEAR)||defined(CAR)
 if(vis>0.&&nl>-.3)vis*=shadowAt(vP,Ng,gl_FragCoord.xy);
#endif
 vec3 E=mix(uKeyE.rgb,uKeyHi.rgb,smoothstep(40.,900.,vP.y));float tr=m1.x;float dif=max(nl,0.)*(1.-tr*.5)+tr*.55*max(-nl,0.)+tr*.18;
 vec3 vl=vL;
#if defined(NEAR)||defined(CAR)
 // 姫の足もとの影: 接地のにじみと、いちばん強い灯から伸びる柔らかい影
 if(uLd.w>.01&&Ng.y>.5){vec3 q=vP-uLd.xyz;float h=smoothstep(.34,.06,abs(q.y));if(h>0.&&dot(q.xz,q.xz)<6.){float b=exp(-dot(q.xz,q.xz)/.11),a=clamp(dot(q.xz,uLs.xy)/uLs.w,0.,1.);vec2 z=q.xz-uLs.xy*a*uLs.w;float w=mix(.24,.46,a),sm=exp(-dot(z,z)/(w*w))*(1.-a*.85)*uLs.z;ao*=1.-.62*b*h;vl*=1.-max(.60*b,sm)*h;}}
#endif
 vec3 F0=mix(vec3(rough<.08&&Ng.y>.95?.26:.04),alb,metal);vec3 kd=alb*(1.-metal);float ao2=ao*ao*.35+ao*.65;
 vec3 c=kd*(E*(dif*vis/PI)+ambC(N)*ao2/PI+vl/PI);
 c+=specGGX(N,V,uKey.xyz,max(rough,.09),F0)*E*vis;
 vec3 R=reflect(d,N);float fr=pow(1.-sat(dot(N,V)),5.);vec3 Fr=F0+(max(vec3(1.-rough),F0)-F0)*fr;vec3 env=R.y>-.05?skyBase(normalize(vec3(R.x,max(R.y,.0)+.02+rough*.3,R.z))):uDeck.rgb;env=mix(env,ambC(R)/PI,sat(rough*1.4));c+=env*Fr*mix(1.,.25,rough*(1.-metal))*ao2;c+=vl*Fr*.12*(1.-rough);
 c+=em+ringGlow(vP)*(kd+.06)*1.6;
 c=aerial(c,t,d);
#ifdef GLASS
 float al=sat(uGl.x+fr*.8+max(max(em.r,em.g),em.b)*.2);if(uMisc.z>.5)c=veil(c,t,gl_FragCoord.xy);vec4 q=encC(c,gl_FragCoord.xy);o=vec4(q.rgb,al);
#else
 if(uMisc.z>.5)c=veil(c,t,gl_FragCoord.xy);if(uMisc.w>.5)c=uMisc.w<1.5?vec3(vK.z,vK.z,vK.z):uMisc.w<2.5?alb:uMisc.w<3.5?vec3(ao):uMisc.w<4.5?N*.5+.5:vec3(vis);o=encC(c,gl_FragCoord.xy);
#endif
}`;
export class World {
  constructor(meta) { this.m = meta; this.nS = meta.st.length; this.chunks = meta.chunks.map((c, i) => ({ ...c, i, vao: null, r: Math.hypot(...c.h), d: 0.5, of: 0, oe: 0, miss: 0, oq: false })); this.byFile = meta.files.length / 2; this.ident = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); this.loaded = 0; this.cars = []; this.rail = [-1e4, -1e4]; this.deckLight = 0; this.occ = new Occl(); /* 〔O3・O11〕車両の塊は最初に種類ごとに分けておき、毎コマ全部の塊をなめない */ this.carCh = [0, 1].map((t) => { const o = []; for (const c of this.chunks) if (c.g === 3 && c.t === t) (o[c.c] || (o[c.c] = [])).push(c); return o; }); this.fix = this.chunks.filter((c) => c.g !== 3); this.cast = this.chunks.filter((c) => c.g < 2 && !c.t && !(c.g === 1 && c.r > 60)); }
  init(pat) { this.occ.init(); this.pm = new Float32Array(pat.mean.flat());
    const M = new Float32Array(256 * 16); this.m.mats.forEach((q, k) => { const [p, sc, ro, me, tr, ek, es, we, bp, sh, r, g, b] = q, l = LAYER[p] ?? -1, T = l >= 0 ? TILE[l] : [1, 1], w = ek === 2 ? [1, 1 / 1.3] : l >= 0 ? [1 / (sc * T[0]), 1 / (sc * T[1])] : [1, 1]; /* sh=織物の照りは今は使わない */ void sh; M.set([p, sc, ro, me, tr, ek, es, we, l >= 0 ? bp * 1.4 : bp, r, g, b, w[0], w[1], l >= 0 ? l : -1, 0], k * 16); });
    this.tMat = tex2D({ w: 4, h: 256, i: gl.RGBA32F, f: gl.RGBA, y: gl.FLOAT, data: M, min: gl.NEAREST, mag: gl.NEAREST });
    const P = this.m.pids, ST = this.m.st, rows = Math.ceil((P.length + this.m.train.coachStride * 6) / 256) + 1, D = (this.pidData = new Float32Array(1024 * rows * 4)); const put = (id, p, sid) => { const o = ((id >> 8) * 1024 + (id & 255) * 4) * 4, s = ST[sid]; D.set([sid, p[1], p[8], 0, p[2], p[3], p[4], 0, p[5], p[6], p[7], 0], o); D.set([(s.lo[0] + s.hi[0]) / 2, s.lo[1], (s.lo[2] + s.hi[2]) / 2, s.hi[1] - s.lo[1]], o + 12); }; P.forEach((p, i) => { put(i, p, p[0]); if (ST[p[0]].id === 'light_rail') D[((i >> 8) * 1024 + (i & 255) * 4) * 4 + 1] = 6; }); this.putPid = put;
    this.pidRows = rows; this.tPid = tex2D({ w: 1024, h: rows, i: gl.RGBA32F, f: gl.RGBA, y: gl.FLOAT, data: D, min: gl.NEAREST, mag: gl.NEAREST });
    const sr = (this.sr = Math.ceil((this.nS + 16) / 128)); this.S = new Float32Array(256 * sr * 4); this.tSt = tex2D({ w: 256, h: sr, i: gl.RGBA32F, f: gl.RGBA, y: gl.FLOAT, data: this.S, min: gl.NEAREST, mag: gl.NEAREST });
  }
  syncPid() { gl.bindTexture(gl.TEXTURE_2D, this.tPid.t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 1024, this.pidRows, gl.RGBA, gl.FLOAT, this.pidData); }
  programs() { this.occ.programs(); const D = (...d) => d.map((x) => `#define ${x}\n`).join(''); this.p0 = new Program('近景', D('NEAR') + VMAIN, D('NEAR') + FRAG); this.p1 = new Program('中景', VMAIN, FRAG); this.p2 = new Program('遠景', D('RIGID') + VFAR, FFAR); this.pc = new Program('車両', D('CAR') + VMAIN, D('CAR') + FRAG); this.pg = new Program('硝子', VMAIN, D('GLASS') + FRAG);
    this.ps = new Program('影', COMMON + VIN + 'uniform mat4 uSM;void main(){vec3 p=place();gl_Position=uSM*(uM*vec4(p,1));}', 'out vec4 o;void main(){o=vec4(1);}');
    this.pi = new Program('番号', COMMON + VIN + 'uniform mat4 uSM;flat out int vS;out float vT;void main(){vec3 p=place();vec4 w=uM*vec4(p,1);vS=sid;vT=length(w.xyz-uEye.xyz);gl_Position=uSM*w;}', 'flat in int vS;in float vT;out vec4 o;void main(){int s=vS+1;float d=clamp(log2(1.+vT)/16.,0.,1.);int q=int(d*65535.);o=vec4(float(s&255),float(s>>8),float(q&255),float(q>>8))/255.;}'); }
  // サーバから来た塊を GPU へ（1コマに少しずつ）
  upload(c, d) { const S = c.g === 0 ? 32 : 24, v = gl.createVertexArray(), b = buffer(d.vb), U = gl.UNSIGNED_BYTE; gl.bindVertexArray(v); attrs(b, S, [[0, 3, gl.SHORT, true, 0], [1, 1, gl.UNSIGNED_SHORT, false, 6, true], [2, 2, gl.BYTE, true, 8], [3, 2, U, false, 10], [4, 2, gl.SHORT, true, 12], [5, 4, U, true, 16], [6, 4, U, true, 20], ...(c.g === 0 ? [[7, 4, U, true, 24], [8, 4, U, true, 28]] : [])]); const ib = buffer(d.ib, gl.ELEMENT_ARRAY_BUFFER); void ib; gl.bindVertexArray(null); c.vao = v; c.birth = -1; this.loaded++;
    // この塊に入っている部品の番号。線路や索道を動く乗り物が居る塊は、動く範囲まで見える判定を広げる
    const P = d.vb.buffer ? new Uint16Array(d.vb.buffer, d.vb.byteOffset, d.vb.byteLength >> 1) : new Uint16Array(d.vb), K = (c.pn = new Map()); let q = -1, m = 0; for (let i = 3; i < P.length; i += S >> 1) { if (P[i] !== q) { if (m) K.set(q, (K.get(q) || 0) + m); q = P[i]; m = 0; } m++; } if (m) K.set(q, (K.get(q) || 0) + m); if (c.g !== 3) for (const k of K.keys()) { const p = this.m.pids[k]; if (p && p[1] === 3) { for (let a = 0; a < 3; a++) c.h[a] += Math.abs(p[5 + a] * p[8]) * 0.55; c.r = Math.hypot(...c.h); c.mv = true; } } }
  syncState() { gl.bindTexture(gl.TEXTURE_2D, this.tSt.t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, this.sr, gl.RGBA, gl.FLOAT, this.S); }
  // cars: [{k:形の番号, m:行列, po:部品番号のずれ, s:走った距離}]
  cull(fr, eye, near, px = 0, fwd = null, cut = false) { this.fr = fr; this.px = px; const O = this.occ; if (fwd) O.begin(eye, fwd, cut); const L = this.vis || (this.vis = [[], [], [], [], []]); L.forEach((x) => (x.length = 0)); for (const c of this.fix) { if (!c.vao) continue; if (!boxIn(fr, c.b, c.h)) continue; c.d = Math.hypot(c.b[0] - eye[0], c.b[1] - eye[1], c.b[2] - eye[2]) - c.r; if (!c.t && O.skip(c, eye)) continue; (c.t ? L[3] : c.g === 1 && !c.mv && c.d > 420 ? L[2] : L[c.g]).push(c); } for (const l of L) l.sort((a, b) => a.d - b.d); void near; return L; }
  // 距離に応じて、画素より小さい三角形の段を省いた個数（塊は大きい三角形から順に並んでいる）
  ni(c) { const q = c.q; if (!q || !(this.px > 0) || !(c.d > 0)) return c.ni; const z = c.d * this.px; for (let k = 0; k < 8; k += 2) if (q[k + 1] < z) return q[k]; return c.ni; }
  // 〔O4・O5〕影の地図の1目盛りより小さい三角形は、影には写らないので省く
  nz(c, z) { const q = c.q; if (q) for (let k = 0; k < 8; k += 2) if (q[k + 1] < z) return q[k]; return c.ni; }
  // 〔O4〕雲の計算を手前の固体で打ち切るための、あらい奥行き。塊ごとに大きい三角形だけを使う（形の一部しか使わないので、必ず本物より奥か同じになる）
  prez(VP) { const u = this.ps.use(this.T3 || (this.T3 = { tPid: this.tPid, tSt: this.tSt, tMat: this.tMat })); gl.uniformMatrix4fv(u.uSM, false, VP); this.static(u); const f = (c) => { const n = c.q ? Math.floor(c.q[0] / 12) * 3 : c.ni; gl.uniform4f(u.uB, c.b[0], c.b[1], c.b[2], c.s); gl.uniform1f(u.uUS, c.u); gl.bindVertexArray(c.vao); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0); this.tris += n / 3; this.calls++; }; for (let k = 0; k < 2; k++) for (const c of this.vis[k]) if (c.d < 60) f(c); for (const r of this.cars) if (r.show && this.carIn(r)) { gl.uniformMatrix4fv(u.uM, false, r.m); gl.uniform1i(u.uPO, r.po); if (u.uWh) gl.uniform3f(u.uWh, r.s, r.rw || 0.8, 0); const L = this.carCh[0][r.k]; if (L) for (const c of L) if (c.vao) f(c); } }
  one(u, c, extra, z = 0) { gl.uniform4f(u.uB, c.b[0], c.b[1], c.b[2], c.s); gl.uniform1f(u.uUS, c.u); gl.bindVertexArray(c.vao); const n = extra === 1 ? (z ? this.nz(c, z) : c.ni) : this.ni(c); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0); this.tris += n / 3; this.calls++; }
  static(u) { if (u.uPM) gl.uniform2fv(u.uPM, this.pm); gl.uniformMatrix4fv(u.uM, false, this.ident); gl.uniform1i(u.uPO, 0); if (u.uRail) { gl.uniform2f(u.uRail, this.rail[0], this.rail[1]); if (u.uRE) gl.uniform3fv(u.uRE, this.railE || (this.railE = new Float32Array([0, -9e4, 0, 0, -9e4, 0]))); } if (u.uWh) gl.uniform3f(u.uWh, 0, 1, 0); if (u.uLd && this.ladyP) { gl.uniform4fv(u.uLd, this.ladyP); gl.uniform4fv(u.uLs, this.ladyS); } }
  carIn(r) { return !this.fr || boxIn(this.fr, [r.m[12], r.m[13] + 1.8, r.m[14]], [9, 5, 9]); }
  // 車両の中の灯（局所座標と強さ）: 機関車は火室と前照灯、展望車は灯6つ、客車は天井灯
  carL(k) { const o = this.cl || (this.cl = new Float32Array(24)), e = this.deckLight; o.fill(0); const Q = this.clq || (this.clq = []), L = Q[k] || (Q[k] = k === 0 ? [[0, 1.7, -2.4, 0.9], [0, 2.9, -3.6, 0.5], [0, 3.0, 6.3, 0.5], [-2.1, 1.2, 1.5, 0.22], [2.1, 1.2, 1.5, 0.22]] : k === 1 ? [[0, 3.6, 3.4, 0.5]] : k === 2 ? [[0, 3.62, 7.38, 1], [0, 3.62, -7.38, 1], [-1.37, 3.0, 2.9, 1], [1.37, 3.0, 2.9, 1], [-1.37, 3.0, -2.9, 1], [1.37, 3.0, -2.9, 1]] : [[0, 3.0, -6.6, 0.8], [0, 3.0, -4, 0.8], [0, 3.0, -1.3, 0.8], [0, 3.0, 1.3, 0.8], [0, 3.0, 4, 0.8], [0, 3.0, 6.6, 0.8]]); for (let i = 0; i < L.length; i++) { o.set(L[i], i * 4); o[i * 4 + 3] *= e; } return o; }
  car(u, r, t, z = 0) { gl.uniformMatrix4fv(u.uM, false, r.m); gl.uniform1i(u.uPO, r.po); if (u.uCL) gl.uniform4fv(u.uCL, this.carL(r.k)); if (u.uWh) gl.uniform3f(u.uWh, r.s, r.rw || 0.8, 0); const L = this.carCh[t][r.k]; if (L) for (const c of L) if (c.vao) this.one(u, c, z ? 1 : 0, z); }
  opaque(tex) { const T = { ...tex, tPid: this.tPid, tSt: this.tSt, tMat: this.tMat }; this.T = T; [this.p0, this.p1, this.p2].forEach((p, k) => { const u = p.use(T); this.static(u); const t0 = this.tris; for (const c of this.vis[k]) this.one(u, c); (this.gt = this.gt || [])[k] = this.tris - t0; }); if (this.cars.some((r) => r.show)) { const u = this.pc.use(T); this.static(u); for (const r of this.cars) if (r.show && this.carIn(r)) this.car(u, r, 0); } }
  glass() { const u = this.pg.use(this.T); this.static(u); gl.uniform4f(u.uGl, 0.30, 0, 0, 0); for (const c of this.vis[3]) this.one(u, c); for (const r of this.cars) if (r.show && this.carIn(r)) this.car(u, r, 1); }
  shadow(M, c, R, fr, z) { const u = this.ps.use(this.T3 || (this.T3 = { tPid: this.tPid, tSt: this.tSt, tMat: this.tMat })); gl.uniformMatrix4fv(u.uSM, false, M); this.static(u); for (const q of this.cast) { if (!q.vao) continue; if (Math.hypot(q.b[0] - c[0], q.b[2] - c[2]) - q.r > R * 1.25 || !boxIn(fr, q.b, q.h)) continue; this.one(u, q, 1, z); } for (const r of this.cars) if (r.show && Math.hypot(r.m[12] - c[0], r.m[14] - c[2]) < R + 12) this.car(u, r, 0, z); }
  // 指の下の構造物: 数画素だけを番号で描いて読む
  pick(PM, fr) { if (!this.pk) { this.pk = tex2D({ w: 5, h: 5, min: gl.NEAREST, mag: gl.NEAREST }); this.pkd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.pkd); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, 5, 5); this.pkf = fbo([this.pk]); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.pkd); } gl.bindFramebuffer(gl.FRAMEBUFFER, this.pkf); gl.viewport(0, 0, 5, 5); gl.clearColor(0, 0, 0, 0); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.CULL_FACE); const u = this.pi.use({ tPid: this.tPid, tSt: this.tSt, tMat: this.tMat }); gl.uniformMatrix4fv(u.uSM, false, PM); this.static(u); for (const c of this.chunks) if (c.vao && c.g !== 3 && boxIn(fr, c.b, c.h)) this.one(u, c, 1); for (const r of this.cars) if (r.show) { this.car(u, r, 0); this.car(u, r, 1); } if (this.land) this.land.pick(PM, fr); const px = new Uint8Array(100); gl.readPixels(0, 0, 5, 5, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null); const at = (i) => ({ sid: px[i * 4] + px[i * 4 + 1] * 256 - 1, t: Math.pow(2, ((px[i * 4 + 2] + px[i * 4 + 3] * 256) / 65535) * 16) - 1 }); const c = at(12); if (c.sid >= 0) return c; let best = null; for (let i = 0; i < 25; i++) { const q = at(i); if (q.sid >= 0 && (!best || q.t < best.t)) best = q; } return best; }
}
