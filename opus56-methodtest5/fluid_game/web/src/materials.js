import * as THREE from 'three'; import {COMMON,TEXF,TURF} from './glsl.js'; import {v3} from './color.js';
const INST=/*glsl*/`
#ifdef INST
in vec4 iP,iQ,iT,iA;uniform vec3 iLo,iEx;
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
#ifdef GROW
// GROW 1: grass, low straw that rises and greens. GROW 2: flowers, nothing until the soil is green, then they pop up one after another
uniform sampler2D uMask,uSA;uniform vec4 uGrid;out float vG;
float growth(vec3 o,float rnd){vec2 u=o.xy*uGrid.xy+uGrid.zw;vec2 qo=max(max(-u,u-1.),0.)/uGrid.xy;float qf=length(qo);u=clamp(u,.004,.996);vec4 m=textureLod(uMask,u,0.);m.b=mix(m.b,.8,smoothstep(1.,13.,qf));if(qf>0.)m.a=0.;vec4 w=qf>0.?vec4(0.):textureLod(uSA,u,0.);float dry=(1.-smoothstep(.02,.06,m.a))*(1.-smoothstep(.03,.09,(w.r-o.z)*step(.35,w.a)));
 #if GROW==1
 vG=smoothstep(.08+.3*rnd,.55+.4*rnd,m.b);return dry*mix(.52,1.,vG);
 #elif GROW==3
 float t=clamp((m.b-(.30+.45*rnd))/.15,0.,1.);vG=t;return mix(.42,1.,t)*(1.+.9*(1.-t)*t*2.);/* garden flowers sleep as small pale buds until the water comes */
 #else
 float t=clamp((m.b-(.30+.55*rnd))/.15,0.,1.);vG=1.;return dry*t*(1.+.9*(1.-t)*t*2.);
 #endif
}
#endif
vec3 place(vec3 p,float w){vec4 q=normalize(iQ);vec3 o=iLo+iP.xyz*iEx.x;float k=iP.w*iEx.y;
#ifdef GROW
k*=growth(o,iT.w);if(k<.001)return vec3(0.,0.,-50.);
#endif
vec3 r=qr(q,p*k);float t=uTime,a=dot(o.xy,vec2(.9,.6));float g=sin(t*1.05-a*1.4)*.5+sin(t*2.3-a*2.9+iT.w*6.3)*.28+sin(t*4.1+iT.w*12.)*.12+.25;r+=vec3(.86,.32,-.18)*g*w*iEx.z*.055*k*smoothstep(-.2,1.,g+.6);
#ifdef TREAD
vec3 e=o-uStep.xyz;float d=length(e.xy);r.xy+=e.xy/max(d,.05)*w*smoothstep(.42,.12,d)*.16*step(abs(e.z),.8);r.z*=1.-.35*w*smoothstep(.36,.1,d)*step(abs(e.z),.8);
#endif
return o+r;}
#endif
#ifdef RIG
in vec4 aBi,aBw;uniform mat4 uB[NB];mat4 bones(){vec4 w=aBw/(aBw.x+aBw.y+aBw.z+aBw.w);ivec4 i=ivec4(aBi*255.+.5);return uB[i.x]*w.x+uB[i.y]*w.y+uB[i.z]*w.z+uB[i.w]*w.w;}
#endif
`;
export const HEAD=/*glsl*/`precision highp float;in vec4 aPos;in vec2 aNrm;in vec4 aCol,aMsk,aAmb;uniform vec3 uLo;uniform float uEx;uniform mat4 modelMatrix,uVP;uniform float uTime,uHW;uniform vec3 uStep;out vec3 vP,vN,vL;out vec4 vC,vM,vA;out vec2 vU;out vec3 vT;
#ifdef GRAIN
in vec4 aTan;
#endif
${INST}
#ifdef HASUV
in vec2 aUV;
#endif
vec3 octd(vec2 e){vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x>=0.?1.:-1.,v.y>=0.?1.:-1.);return normalize(v);}
`;
// gentle life for the princess: breathing, a slow sway of loose hair and cloth. amounts come from the vertex weights in aMsk
export const SWAY=/*glsl*/`
#ifdef LIVE
uniform vec4 uSwing;/* how the loose cloth and hair lag behind the body: x,y offset, z lift, w flutter */
vec3 live(vec3 p,vec4 m){float t=uTime;float br=sin(t*1.45);p.y-=br*.0024*m.x;float g=sin(t*1.9+p.z*5.+p.x*4.)*.6+sin(t*3.7+p.z*9.+p.y*5.)*.4;float w=m.y*m.y;p.xy+=uSwing.xy*w;p.z+=uSwing.z*w;p+=vec3(.6,.5,.1)*g*(.006+.020*uSwing.w)*m.y;return p;}
#endif
`;
const VS=HEAD+SWAY+/*glsl*/`void main(){vec3 p=uLo+aPos.xyz/65535.*uEx;vL=p;
#if defined(LIVE)&&!defined(EYE)
p=live(p,aMsk);
#endif
vec3 n=octd(aNrm/2047.);
#ifdef RIG
mat4 B=bones();p=(B*vec4(p,1.)).xyz;n=mat3(B)*n;
#endif
#ifdef HAIR
p+=n*uHW;
#endif
#ifdef INST
p=place(p,aMsk.x);n=qr(normalize(iQ),n);
#endif
vC=aCol;vM=aMsk;vA=vec4(aAmb.rgb*aAmb.rgb*4.,aAmb.a*aAmb.a*4.);
#if defined(RIG)&&defined(EYE)
vM.yzw=normalize(mat3(modelMatrix)*mat3(B)*(aMsk.yzw*2.-1.))*.5+.5;
#endif
vP=(modelMatrix*vec4(p,1.)).xyz;vN=mat3(modelMatrix)*n;vT=vec3(0);vU=vec2(0);
#ifdef GRAIN
vT=aTan.xyz/127.;
#ifdef RIG
vT=mat3(modelMatrix)*mat3(B)*vT;
#endif
#endif
#ifdef HASUV
vU=(aUV-32768.)/4096.;
#endif
#ifdef INST
vC.rgb*=pow(iT.rgb*2.,vec3(.45));
#if defined(GROW)&&(GROW==1||GROW==3)
{float l=dot(vC.rgb,vec3(.3,.6,.1));vC.rgb=mix(vec3(.95,.86,.62)*(.30+1.05*l),vC.rgb,vG);}
#endif
vA=vec4(iA.rgb*iA.rgb*4.,iA.a*iA.a*4.);
#endif
gl_Position=uVP*vec4(vP,1.);}`;
const DVS=/*glsl*/`precision highp float;in vec4 aPos,aMsk;uniform vec3 uLo,uStep;uniform float uEx,uTime;${INST}uniform mat4 modelMatrix,projectionMatrix,viewMatrix;${SWAY}void main(){vec3 p=uLo+aPos.xyz/65535.*uEx;
#ifdef LIVE
p=live(p,aMsk);
#endif
#ifdef RIG
p=(bones()*vec4(p,1.)).xyz;
#endif
#ifdef INST
p=place(p,aMsk.x);
#endif
gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`;
const FS=/*glsl*/`${COMMON}${TEXF}
#ifdef GROUND
${TURF}
#endif
uniform vec3 uHead,uTint;uniform vec2 uGlow;in vec3 vP,vN,vL,vT;in vec2 vU;in vec4 vC,vM,vA;out vec4 o;
#ifdef FAR
vec4 clump(vec3 p){vec3 i=floor(p-.5);float d=9.;vec3 q=vec3(0.,0.,1.);for(int k=0;k<8;k++){vec3 g=i+vec3(k&1,(k>>1)&1,k>>2);vec3 r=p-g-.5-(h33(g)-.5)*.8;float e=dot(r,r);if(e<d){d=e;q=r;}}d=sqrt(d);return vec4(q/max(d,1e-4),d);}
#endif
vec3 S(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
void main(){
#ifdef SIEVE
sieve(vP);
#ifndef LEAF
if(smoothstep(.45,1.5,length(uCam-vP))<h12(floor(gl_FragCoord.xy)))discard;
#endif
#ifdef LEAF
if(smoothstep(1.8,5.0,length(uCam-vP))<h12(floor(gl_FragCoord.xy)))discard;
#endif
#endif
#ifdef ARC
if(vM.w>uTint.x)discard;
#endif
vec3 gn=normalize(vN);if(!gl_FrontFacing)gn=-gn;vec3 n=gn;vec3 v=normalize(uCam-vP);vec3 alb=S(vC.rgb);float rough=vC.a;vec3 F0=vec3(.04);vec3 amb=vA.rgb*uAmbK;
#ifdef PROBE
{vec4 q=texture(uAmbD,gridUV(vP.xy));vec3 pl=max(q.rgb*q.rgb*4.,vec3(.42,.37,.33));/* living things never sink into black */amb*=mix(vec3(1.),pl,PROBE);}
#endif
float ao=clamp(vA.a,0.,1.);vec3 c;float cov=1.;
vec3 gw_=S(vC.rgb);
#ifdef TINTED
 alb*=mix(vec3(1.),uTint,vM.w);gw_*=mix(vec3(1.),uTint,vM.w);
#endif
#if defined(ROCK)
 float h1=triN(0.,vP,n,gn,.62,.95),h2=triN(0.,vP+3.1,n,gn,2.1,.65);float lf=vn(vP*1.3),lg=vn(vP*3.7+9.);float h=h1*.55+h2*.45;alb*=mix(.56,1.36,smoothstep(.12,.88,h));{float sp=vn(vP*150.),nd=1.-smoothstep(1.5,5.,length(uCam-vP));alb*=1.+nd*(.34*smoothstep(.66,.86,sp)-.30*smoothstep(.34,.16,sp));}alb=mix(alb,alb*vec3(1.12,.98,.82),lf*.8);alb=mix(alb,alb*vec3(.86,.97,1.08),smoothstep(.55,.8,lg)*.7);
 float li=smoothstep(.62,.80,vn(vP*11.)*.6+vn(vP*27.)*.4)*smoothstep(.45,.75,lf)*(1.-vM.x);alb=mix(alb,${v3('lichen')},li*.45);
 float mp=vn(vP*1.9+31.)*.30+vn(vP*5.3+11.)*.36+vn(vP*14.)*.34;float mo=smoothstep(.40,.62,vM.y*.80+(mp-.5)*1.7+(.5-h)*.60+(1.-ao)*.10+.01);if(mo>.01){vec3 mn=gn;float mh=triN(1.,vP,mn,gn,2.6,1.15);float mh2=triN(1.,vP+1.7,mn,gn,7.,.7);float q=mh*.6+mh2*.4;vec3 m=mix(${v3('mossDark',.62)},${v3('mossTip')},smoothstep(.18,.92,q)*(.55+.45*lf));m=mix(m,m*vec3(1.25,1.05,.6),smoothstep(.5,.8,lg)*.45);n=normalize(mix(n,mn,mo));alb=mix(alb,m,mo);rough=mix(rough,.97,mo);}n=normalize(n);
 float wet=vM.x*(1.-.55*mo);alb*=mix(vec3(1.),vec3(.40,.42,.44),wet);rough=mix(rough,.13+.22*(1.-h),wet);F0=mix(F0,vec3(.03),wet);ao*=mix(.7,1.,smoothstep(.1,.5,h));c=shade(alb,n,v,rough,F0,amb*mix(.75,1.,h),ao,vP,0.);c+=alb*mo*uSunCol*.10*pow(1.-clamp(dot(n,v),0.,1.),3.)*shadowAt(vP,gn);
#elif defined(GROUND)
 vec3 ns=gn,nr=gn,nt=gn;float mf=vn2(vP.xy*5.3+3.),mh;float s1=triN(3.,vP,ns,gn,1.35,.40),s2=triN(3.,vP+2.,ns,gn,4.7,.30),r1=triN(0.,vP,nr,gn,.62,.95),r2=triN(0.,vP+3.1,nr,gn,2.1,.65);float rk=smoothstep(.86,.62,gn.z+(r1-.5)*.18);alb=turf(vP,gn,greenAt(vP),mf,s1,s2,nt,mh);n=normalize(mix(nt,ns,.35));alb=mix(alb,${v3('rock',1.05)}*mix(.55,1.35,smoothstep(.12,.88,r1*.55+r2*.45)),rk);n=normalize(mix(n,nr,rk));c=shade(alb,n,v,.95,F0,amb*mix(.72,1.08,mh),ao,vP,0.);
#elif defined(WOOD)
 vec3 T=normalize(vT);vec3 lg=normalize(cross(dFdx(vL),dFdy(vL))),wg=normalize(cross(dFdx(vP),dFdy(vP)));float eg=smoothstep(.75,.9,abs(dot(lg,T)));vec3 r0=abs(T.z)<.8?vec3(0.,0.,1.):vec3(1.,0.,0.),b1=normalize(cross(T,r0)),b2=cross(T,b1);vec3 ax=abs(dot(lg,b2))>.62?b1:b2; /* the grain axis depends on the part, not on the triangle: rounding of the vertices would shift it */float al=dot(vL,T),ac=dot(vL,ax);if(eg>.5){al=dot(vL,b1)*1.6;ac=dot(vL,b2)*.9;}
 vec2 U1=vec2(ac*2.7+vM.w*7.3,al*.55+vM.w*3.1),U2=vec2(ac*8.3+vM.w,al*1.7);vec3 t=tx(U1,2.),t2=tx(U2,2.);vec2 b=(t.xy*2.-1.)*1.+(t2.xy*2.-1.)*.55;vec3 d1=dFdx(vP),d2=dFdy(vP);vec2 u1=dFdx(U1),u2=dFdy(U1);float dt=u1.x*u2.y-u1.y*u2.x;vec3 Ux=(d1*u2.y-d2*u1.y)*sign(dt),Uy=(d2*u1.x-d1*u2.x)*sign(dt);n=normalize(n+(normalize(Ux+1e-9)*b.x+normalize(Uy+1e-9)*b.y*.35)*(1.-vM.z)*.6);float h=t.b*.6+t2.b*.4;alb*=mix(.70,1.20,smoothstep(.15,.9,h))*mix(.90,1.10,vn(vP*vec3(5.)+vM.w*9.));alb=mix(alb,alb*vec3(.85,.95,1.02)+.012,smoothstep(.45,.75,vn(vP*2.3))*.5);float mo=smoothstep(.55,.75,vM.y+(h-.5)*.5)*(1.-vM.z);if(mo>.01){vec3 mn=gn;float mh=triN(1.,vP,mn,gn,3.6,1.);alb=mix(alb,mix(${v3('mossDark',.7)},${v3('mossTip',.8)},mh),mo);n=normalize(mix(n,mn,mo));rough=.97;}
 float wet=clamp(vM.x*(.45+1.1*vn(vL*vec3(5.5))),0.,1.);alb*=mix(1.,.38,wet);rough=mix(rough,.22+.2*h,wet);c=shade(alb,n,v,rough,F0,amb,ao,vP,0.);c=mix(c,vec3(0.),vM.z);c+=vM.z*${v3('glow',1.55)}*mix(vec3(.42,.27,.17),vec3(1.25,1.18,1.05),clamp(vM.y,0.,1.))*(.92+.08*sin(uTime*1.3+vP.x*4.));
#elif defined(PLASTER)
 float h1=triN(3.,vP,n,gn,1.3,.13),h2=triN(0.,vP,n,gn,.45,.12);alb*=mix(.88,1.06,h1*.6+h2*.4);amb*=clamp(1.+1.2*dot(normalize(n)-gn,vec3(-.35,-.35,.85)),.45,1.5);float st=vn(vec3(vP.xy*2.2,vP.z*.7));alb=mix(alb,alb*vec3(.86,.80,.70),smoothstep(.45,.8,st)*.45+smoothstep(1.75,1.25,vP.z)*.5);n=normalize(n);c=shade(alb,n,v,.93,vec3(.02),amb,ao,vP,0.);
#elif defined(FAR)
 // crowns far away: rounded leaf clumps in two sizes, fixed to the tree (their size grows with the distance of the tree from the scene, not of the camera)
 float ks=mix(4.6,1.5,smoothstep(13.,70.,length(vP.xy)));vec4 k1=clump(vP*ks),k2=clump(vP*ks*2.9+5.3);float f3_=vn(vP*ks*7.);
 {float e=abs(dot(gn,v));if(k1.w*.55+k2.w*.45+(f3_-.5)*.25>.26+1.25*e)discard;}
 float oc=smoothstep(.78,.20,k1.w)*.55+smoothstep(.74,.18,k2.w)*.45;n=normalize(gn*.55+k1.xyz*.80+k2.xyz*.62+(vec3(f3_,vn(vP*ks*7.+17.),vn(vP*ks*7.+31.))-.5)*.7);float id=h13(floor(vP*ks*.5)+3.),lo=vn(vP*ks*.33);
 alb*=mix(.26,1.42,oc)*mix(.80,1.20,f3_);alb=mix(alb,alb*vec3(1.22,1.05,.72),smoothstep(.45,.8,lo)*.6);alb=mix(alb,alb*vec3(.80,.95,1.12),smoothstep(.5,.2,lo)*.5);
 float nl=dot(n,uSun);c=alb*(uSunCol*clamp(nl*.82+.18,0.,1.)*mix(.35,1.,oc)+amb*(.50+.50*n.z)*mix(.45,1.1,oc));c+=alb*vec3(1.2,1.05,.4)*uSunCol*.25*oc*pow(max(dot(-v,uSun),0.),3.);
#elif defined(LEAF)
 #ifdef INST
 n=normalize(mix(n,vec3(0.,0.,1.),.30));amb*=mix(.45,1.,vM.y);
 #endif
 float sh=shadowAt(vP,vec3(0.,0.,.4));float nl=dot(n,uSun);c=alb*(uSunCol*sh*(max(nl,0.)*.85)+amb);c+=alb*vec3(1.18,1.08,.42)*uSunCol*sh*max(-nl,0.)*.60;vec3 H=normalize(uSun+v);c+=uSunCol*sh*ggx(clamp(dot(n,H),0.,1.),.36)*.010;c+=amb*.045*pow(1.-clamp(dot(n,v),0.,1.),4.);
#elif defined(SKIN)
 float d_=length(uCam-vP);float near=1.-smoothstep(.8,2.2,d_);vec3 q=vL*620.;float p0=vn(q),px=vn(q+vec3(.6,0,0)),py=vn(q+vec3(0,.6,0)),pz=vn(q+vec3(0,0,.6));vec3 nn=normalize(n-(vec3(px,py,pz)-p0)*.16*near);
 float sh=0.;{vec4 sq=uShadowMat*vec4(vP+gn*.010,1.);vec3 sp=sq.xyz*.5+.5;float sa=h12(gl_FragCoord.xy)*6.283,sr=3.2/float(textureSize(uShadow,0).x);for(int i=0;i<20;i++){float k=sqrt((float(i)+.5)/20.)*sr,b=float(i)*2.39996+sa;sh+=texture(uShadow,vec3(sp.xy+vec2(cos(b),sin(b))*k,sp.z-.0006));}sh/=20.;}float nl=dot(n,uSun);vec3 w=vec3(.36,.15,.09);vec3 df=clamp((nl+w)/(1.+w),0.,1.);df=df*df*.45+df*.55;vec3 shc=mix(vec3(sh),vec3(pow(sh,.45),pow(sh,.85),sh),.85);float mot=vn(vL*70.)*.6+vn(vL*190.)*.4;alb*=mix(vec3(.95,.90,.89),vec3(1.03,1.05,1.05),mot);
 alb*=vec3(.84,.88,.98);c=alb*(uSunCol*.86*df*shc+amb*vec3(1.02,.99,.98)*mix(.7,1.,ao));vec3 H=normalize(uSun+v);float nh=clamp(dot(nn,H),0.,1.),nv=clamp(dot(nn,v),.02,1.),vh=clamp(dot(v,H),0.,1.);float fr=.028+.972*pow(1.-vh,5.);float r1=rough*(.82+.35*mot);c+=uSunCol*sh*smoothstep(0.,.25,nl)*fr*(ggx(nh,r1*r1)*.55+ggx(nh,.34)*.45)*.62;vec3 R=reflect(-v,nn);c+=textureLod(uEnv,R,3.4).rgb*uEnvK*(.024+.30*pow(1.-nv,4.5))*ao;
#elif defined(EYE)
 float sh=max(shadowAt(vP,gn),.35);float th=vM.x*113.;float lid=smoothstep(.0,.55,dot(n,vec3(0.,0.,-1.))*-1.+.0);c=alb*(uSunCol*sh*clamp(dot(n,uSun)*.5+.5,0.,1.)*.70+amb*1.1);if(th<34.){vec3 k=uSun-n*dot(uSun,n);vec3 ax=normalize(cross(vec3(0,0,1),n)),ay=cross(n,ax);c*=.80+.75*smoothstep(6.,30.,th);}c*=mix(1.,.55,smoothstep(.10,.55,n.z));vec3 H=normalize(uSun+v);float nv=clamp(dot(n,v),0.,1.);float F=.03+.97*pow(1.-nv,5.);c=c*(1.-F)+textureLod(uEnv,reflect(-v,n),.8).rgb*uEnvK*(F*1.6+.02);c+=uSunCol*min(ggx(clamp(dot(n,H),0.,1.),.075)*.045,9.);{/* the cornea is a smaller sphere than the eye: reflections stay close to the axis of the gaze */vec3 gz=normalize(vM.yzw*2.-1.),sx=normalize(cross(vec3(0.,0.,1.),gz)),sy=cross(gz,sx);vec3 L=normalize(gz*.75+vec3(0.,0.,.42)+sx*-.38),h=normalize(v+L);vec2 q=vec2(dot(n,sx),dot(n,sy)),ce=vec2(dot(h,sx),dot(h,sy))*.55,e=q-ce;float w=(1.-smoothstep(.042,.062,abs(e.x+e.y*.25)))*(1.-smoothstep(.052,.074,abs(e.y)));c+=${v3('skyHorizon',1.)}*w*.95*step(th,40.);vec2 e2=q+ce*1.2;c+=${v3('skyHorizon',1.)}*.09*exp(-dot(e2,e2)*110.)*step(th,34.);}
#elif defined(HAIR)
 vec3 T=normalize(vT);float hx=dot(normalize(vN),normalize(cross(T,v))),hw=1.-smoothstep(.45,1.3,fwidth(hx));/* one modelled strand stands for a few hairs: finer lines across its width, a frayed outline (alpha to coverage) */float hf=hw>.01?vn(vec3(hx*2.7+vM.w*37.,vM.w*91.,dot(vL,vec3(31.,17.,23.))*.5)):.5;alb*=mix(1.,.50+1.0*hf,hw);cov=mix(1.,smoothstep(1.06,.62,abs(hx)+(hf-.5)*.75),hw);
 /* thinner than a pixel: light the lock, not the single strand */float hv=smoothstep(.5,2.2,length(fwidth(vP))/.0011);{vec3 nb=normalize((vP-uHead)*vec3(1.,1.,.35));n=normalize(mix(n,nb,.85*hv));}alb*=mix(1.,.235/max(dot(alb,vec3(.2126,.7152,.0722)),.05),.65*hv);
 float sh=.5*shadowAt(vP+uSun*.030,vec3(0))+.5*shadowAt(vP+uSun*.012+n*.010,vec3(0));float tl=dot(T,uSun),tv=dot(T,v);float sl=sqrt(max(1.-tl*tl,0.)),sv=sqrt(max(1.-tv*tv,0.));float wr=clamp(dot(n,uSun)*.5+.5,0.,1.);c=alb*(uSunCol*sh*sl*wr*.62+amb*.95);vec3 H=normalize(uSun+v);float jit=(vM.w-.5)*.16+(hf-.5)*.22*hw;float th1=dot(normalize(T+n*(-.10+jit)),H),th2=dot(normalize(T+n*(.13+jit)),H);float s1=pow(sqrt(max(1.-th1*th1,0.)),110.),s2=pow(sqrt(max(1.-th2*th2,0.)),26.);{float dh=smoothstep(1.6,4.2,length(uCam-vP));s1=mix(s1,pow(sqrt(max(1.-th1*th1,0.)),22.)*.35,dh);s2=mix(s2,pow(sqrt(max(1.-th2*th2,0.)),12.)*.7,dh);}c+=uSunCol*sh*wr*(s1*.17+s2*.46*alb*1.6);float bk=pow(max(dot(-v,uSun),0.),3.);c+=alb*uSunCol*sh*bk*.5;vec3 R=reflect(-v,n);c+=textureLod(uEnv,R,4.5).rgb*uEnvK*.045*ao;
#elif defined(SILK)
 vec3 em=vec3(0);float gold=0.;
 #ifdef HASUV
 float t=vU.y,a=vU.x*64.;float b=smoothstep(.004,.0,abs(t-.905))+smoothstep(.0035,.0,abs(t-.975));vec2 q=vec2(fract(a)-.5,(t-.940)*13.);float sc=smoothstep(.055,.02,abs(length(q*vec2(1.,1.25))-.34));vec2 q2=vec2(fract(a+.5)-.5,(t-.872)*13.);float dt_=smoothstep(.13,.08,length(q2));float pe=smoothstep(.05,.0,abs(length(q)-.17-.06*cos(5.*atan(q.y,q.x))));gold=clamp(b+sc*step(.905,t)*step(t,.975)+pe+dt_*step(t,.90),0.,1.);
 #endif
 vec3 tn=tx(vL.xz*3.3+vL.y*2.1,4.);float sh=shadowAt(vP,gn);float nl=dot(n,uSun);alb*=mix(.93,1.05,tn.b);float df=clamp((nl+.14)/1.14,0.,1.);{float wv=vn(vL*vec3(420.,420.,95.))*.5+vn(vL*vec3(95.,95.,420.))*.5;alb*=mix(1.,.88+.24*wv,1.-smoothstep(.9,2.4,length(uCam-vP)));}c=alb*(uSunCol*sh*df*.80+amb*mix(.55,1.,ao));c+=alb*uSunCol*sh*max(-nl,0.)*.22;float nv=clamp(dot(n,v),0.,1.);vec3 H=normalize(uSun+v);float nh=clamp(dot(n,H),0.,1.);c+=(alb*.7+.3)*uSunCol*sh*max(nl,0.)*ggx(nh,rough*rough*1.2)*.035;c+=(alb*.6+.4)*(amb*.30+uSunCol*sh*.05)*pow(1.-nv,3.);
 if(gold>.01){vec3 G=${v3('goldc')};vec3 cg=G*(uSunCol*sh*max(nl,0.)*(.35+ggx(nh,.2)*.22)+textureLod(uEnv,reflect(-v,n),3.).rgb*uEnvK*.8+amb*.2);c=mix(c,cg,gold*.9);}
#elif defined(FUR)
 // short hair: fine streaks along the coat, light that wraps round and a bright rim
 vec3 T=normalize(vT);float st=vn(vL*vec3(95.)+vM.w*7.)*.5+vn(vL*vec3(210.))*.5;vec3 b=normalize(cross(T,gn));float sl=1.-.82*vM.z;n=normalize(n+(b*(st-.5)*.9+T*(vn(vL*140.+5.)-.5)*.5)*sl);alb*=mix(1.,mix(.70,1.24,st),sl);float sh=shadowAt(vP,gn),nl=dot(n,uSun),nv=clamp(dot(n,v),0.,1.);c=alb*(uSunCol*sh*clamp((nl+.35)/1.35,0.,1.)*.92+amb*mix(.65,1.05,ao));c+=(alb*.7+.12)*(uSunCol*sh*.22+amb*.35)*pow(1.-nv,2.6);vec3 H=normalize(uSun+v);float th=dot(T,H);c+=uSunCol*sh*pow(max(1.-th*th,0.),18.)*.045*smoothstep(-.1,.5,nl);
#elif defined(METAL)
 vec3 R=reflect(-v,n);float sh=shadowAt(vP,gn);vec3 H=normalize(uSun+v);float nv=clamp(dot(n,v),.02,1.);vec3 F=alb+(1.-alb)*pow(1.-nv,5.);c=F*textureLod(uEnv,R,rough*6.).rgb*uEnvK*mix(.45,1.15,ao)+F*uSunCol*sh*max(dot(n,uSun),0.)*min(ggx(clamp(dot(n,H),0.,1.),rough*rough+.01)*.25,14.)+alb*amb*.12;
#elif defined(GLOSS)
 float sh=shadowAt(vP,gn);vec3 H=normalize(uSun+v);float nv=clamp(dot(n,v),.02,1.);float F=.05+.95*pow(1.-nv,5.);c=alb*(uSunCol*sh*clamp(dot(n,uSun)*.6+.4,0.,1.)*.8+amb)+textureLod(uEnv,reflect(-v,n),rough*6.).rgb*uEnvK*F+uSunCol*sh*min(ggx(clamp(dot(n,H),0.,1.),rough*rough+.004)*F*.25,12.);
#else
 c=shade(alb,n,v,rough,F0,amb,ao,vP,.15);
#endif
 #ifdef GLOW
 c+=gw_*(uGlow.x*vM.z+uGlow.y);
 #endif
 #ifdef ARC
 {float e=smoothstep(.0,.16,vM.y)*smoothstep(1.,.80,vM.y),en=smoothstep(uTint.x,uTint.x-.05,vM.w)*smoothstep(0.,.10,vM.w)*smoothstep(1.,.90,vM.w);float sh=.82+.18*sin(vM.w*60.-uTime*1.7+vM.y*9.)*sin(vM.w*23.+uTime*.9);float a=e*en*uGlow.x*smoothstep(3.5,9.,length(uCam-vP));o=vec4(aerial(gw_*sh*1.15,vP)*a,a*.62);return;}
 #endif
 o=vec4(aerial(max(c,0.),vP),cov);}`;
const DEF={rock:'ROCK',plaster:'PLASTER',bark:'WOOD',ground:'GROUND',wood:'WOOD',leaf:'LEAF',far:'FAR',petal:'LEAF',skin:'SKIN',eye:'EYE',hair:'HAIR',hairfine:'',silk:'SILK',gold:'METAL',pearl:'GLOSS',gem:'GLOSS',fur:'FUR',gloss:'GLOSS'};
export const NB=20;
const defs=(m,x='')=>{const D=DEF[m.mat],e=m.extra||{};return(D?`#define ${D}\n`:'')+(e.live?'#define LIVE\n':'')+(e.rig?`#define RIG\n#define NB ${e.nb||NB}\n`:'')+(e.grow?`#define GROW ${e.grow}\n`:'')+(e.tread?'#define TREAD\n':'')+(e.probe?`#define PROBE ${e.probe.toFixed(2)}\n`:'')+(e.sieve?'#define SIEVE\n':'')+(e.glow?'#define GLOW\n':'')+(e.tinted?'#define TINTED\n':'')+(e.arc?'#define ARC\n':'')+(m.inst||e.dyn?'#define INST\n':'')+(m.attrs.some(a=>a.name==='aTan')?'#define GRAIN\n':'')+(m.attrs.some(a=>a.name==='aUV')?'#define HASUV\n':'')+x;};
export async function detailTexture(url){const b=await createImageBitmap(await(await fetch(url)).blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'});const w=b.width,n=b.height/w;const c=document.createElement('canvas');c.width=w;c.height=w;const x=c.getContext('2d',{willReadFrequently:true});const d=new Uint8Array(w*w*n*4);for(let i=0;i<n;i++){x.clearRect(0,0,w,w);x.drawImage(b,0,-i*w);d.set(x.getImageData(0,0,w,w).data,i*w*w*4);}const t=new THREE.DataArrayTexture(d,w,w,n);t.format=THREE.RGBAFormat;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t;}
export function worldMaterials(U){return{get(m,u){return new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:defs(m)+VS,fragmentShader:defs(m)+FS,uniforms:{...U,...u},side:m.mat==='rock'||m.mat==='ground'?THREE.FrontSide:THREE.DoubleSide,alphaToCoverage:m.mat==='hair'});}};}
export function depthMaterial(U,m,u){return new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:defs(m)+DVS,fragmentShader:'precision mediump float;void main(){}',uniforms:{...U,...u},side:THREE.DoubleSide,colorWrite:false});}
