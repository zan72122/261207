// 描画の式。色は OKLCH で決め、線形で計算し、最後に OKLab で現像する
const G_COMMON=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;precision highp sampler3D;
#define PI 3.14159265
uniform mat4 uVP,uV,uSM;uniform vec3 uEye,uSun,uSunE;uniform vec4 uRes;uniform float uTime,uSeed;
float hash(vec2 p){return fract(52.9829189*fract(dot(p+uSeed*vec2(5.588,3.217),vec2(.06711056,.00583715))));}
vec3 octD(vec2 e){vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return normalize(n);}
vec3 qrot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec3 rgbm(vec4 e){vec3 c=e.rgb*e.a;return c*c*8.;}
vec3 lch(float L,float C,float h){h=radians(h);float a=C*cos(h),b=C*sin(h);float l=L+.3963377774*a+.2158037573*b,m=L-.1055613458*a-.0638541728*b,s=L-.0894841775*a-1.291485548*b;l=l*l*l;m=m*m*m;s=s*s*s;return max(vec3(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s),0.);}
`;
const G_SKY=`uniform vec3 uZen,uHor,uGlow,uGnd;
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec3 sky(vec3 d){if(d.y<0.)return mix(uHor*.6,uGnd,smoothstep(0.,-.15,d.y));vec3 c=mix(uHor,uZen,pow(clamp(d.y,0.,1.),.55));float s=max(dot(d,uSun),0.);c+=uGlow*(.20*pow(s,6.)+.35*pow(s,40.));vec2 p=d.xz/(d.y+.18)*1.15;float f=0.,a=.5;for(int i=0;i<6;i++){f+=a*vn(p);p=p*2.07+vec2(1.7,9.2);a*=.5;}float cl=smoothstep(.50,.78,f);vec3 cc=mix(uHor*1.05,vec3(1.62,1.56,1.46),smoothstep(.5,.9,f));return mix(c,cc,cl*.8*smoothstep(.02,.2,d.y));}
`;
const G_LIT=`uniform sampler2DShadow uShadow,uShadowD,uShadowP;uniform mat4 uSMP;uniform float uShPOn;uniform samplerCube uEnv;uniform float uEnvOn;uniform sampler2D uDet,uDet2,uDet3,uDet4;uniform sampler2D uWatH,uCaus;uniform vec4 uTopM;uniform float uWaterOn;
float shadow(vec3 p,vec3 n,float soft){vec4 q=uSM*vec4(p+n*.012,1);vec3 c=q.xyz*.5+.5;if(any(lessThan(c.xy,vec2(.002)))||any(greaterThan(c.xy,vec2(.998))))return 1.;float a=hash(gl_FragCoord.xy)*6.2832;float s=0.;mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));float r=soft/uRes.w;for(int i=0;i<8;i++){float f=(float(i)+.5)/8.;float t=float(i)*2.39996;vec2 o=R*vec2(cos(t),sin(t))*sqrt(f)*r;vec3 k=vec3(c.xy+o,c.z-.0006);s+=min(texture(uShadow,k),texture(uShadowD,k));}s/=8.;
 // 姫のまわりだけの細かい影の地図（1 画素 1.3 mm）。場面全体の地図では、触れている所の影が 3 cm ほど抜ける
 if(uShPOn>.5&&s>.01){vec3 d=(uSMP*vec4(p+n*.003,1)).xyz*.5+.5;if(all(greaterThan(d,vec3(.01)))&&all(lessThan(d,vec3(.99)))){float s2=0.;for(int i=0;i<8;i++){float f=(float(i)+.5)/8.;float t=float(i)*2.39996;vec2 o=R*vec2(cos(t),sin(t))*sqrt(f)*(soft>5.?.0040:.0014);s2+=texture(uShadowP,vec3(d.xy+o,d.z-.0006));}s=min(s,s2/8.);}}return s;}
vec3 fres(vec3 f0,float c){float x=1.-clamp(c,0.,1.);float x2=x*x;return f0+(1.-f0)*x2*x2*x;}
float ggx(float nh,float r){float a=r*r;a*=a;float d=nh*nh*(a-1.)+1.;return a/(PI*d*d);}
float visS(float nl,float nv,float r){float k=(r+1.);k=k*k/8.;return .25/((nl*(1.-k)+k)*(nv*(1.-k)+k));}
vec3 env(vec3 p,vec3 r,float rough){vec3 lo=vec3(-7.,-1.,-8.),hi=vec3(6.,9.,10.),c=vec3(-.6,1.1,.6);vec3 t=max((hi-p)/r,(lo-p)/r);float k=min(t.x,min(t.y,t.z));vec3 d=p+r*k-c;return textureLod(uEnv,d,clamp(rough*8.5,0.,7.)).rgb;}
// 水の中：水面の高さの地図から深さを知り、光の減りと、水面の網が集めた光（コースティクス）を掛ける
vec3 under(vec3 p,float ny,out float dep){dep=0.;if(uWaterOn<.5)return vec3(1);vec2 u=(p.xz-uTopM.xy)*uTopM.zw;if(any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1))))return vec3(1);
 float g=hash(gl_FragCoord.xy+3.)*6.2832;float h=texture(uWatH,u+vec2(cos(g),sin(g))*(.0004+.0011*hash(gl_FragCoord.yx+11.))).r;dep=h-p.y;if(dep<=0.||dep>1.1){dep=max(dep,0.)*step(dep,1.1);return vec3(1);}
 // 集めた光は、まわり約 30cm の平均で割る：水面が重なる所でも、受ける光の総量を変えない
 vec2 cu=(p.xz+uSun.xz/uSun.y*(dep*.72)-uTopM.xy)*uTopM.zw;float c=texture(uCaus,cu).r/max(textureLod(uCaus,cu,5.).r,.45);c=c/(1.+.10*c);{vec2 q=p.xz+uSun.xz/uSun.y*(dep*.72);float w=min(texture(uDet4,q*.62+uTime*vec2(.060,.043)).b,texture(uDet4,q.yx*.71-uTime*vec2(.051,.067)).b);float fc=.42+6.*pow(clamp((w-.35)/.5,0.,1.4),4.);c*=mix(1.,fc,smoothstep(.03,.16,dep)*.85);}float k=smoothstep(.0,.07,dep)*smoothstep(.15,.75,ny);return mix(vec3(1),vec3(clamp(c,.20,2.5)),k)*exp(-(vec3(.82,.15,.19)+.85*smoothstep(.12,.5,dep)+.12)*dep*1.25);}
`;
const VS_STATIC=`${G_COMMON}
layout(location=0) in vec4 aP;layout(location=1) in vec2 aN;layout(location=2) in vec4 aC;layout(location=3) in vec2 aU;layout(location=4) in vec4 aE;layout(location=5) in vec4 aD;
#ifdef INST
layout(location=6) in vec4 iP;layout(location=7) in vec4 iQ;layout(location=8) in vec4 iT;layout(location=9) in vec4 iE;layout(location=10) in vec4 iD;
#endif
uniform vec4 uLo;uniform vec4 uRot;uniform vec3 uPiv;uniform float uSway;
out vec3 vP,vN,vC,vE,vD,vL;out vec2 vU;out float vA,vW;
void main(){vec3 p=uLo.xyz+aP.xyz*uLo.w;vA=aP.w*65535./256.;vN=octD(aN);vC=aC.rgb*aC.rgb;vW=aC.a;vU=aU;vE=rgbm(aE);vD=aD.xyz;vL=p;
#ifdef INST
 float ph=iT.a*6.2832;vec3 q=p*iP.w;
 #ifdef BIG
 float sw=smoothstep(.5,4.5,p.y)*uSway;q+=vec3(sin(uTime*.9+ph+p.y*.7),0.,cos(uTime*.7+ph*1.7+p.x))*sw*.035+vec3(sin(uTime*3.1+p.x*9.+p.z*7.+ph))*uSway*.006*smoothstep(.3,1.,p.y);
 #else
 q.xz+=(vec2(sin(uTime*1.7+iP.x*2.1+iP.z*1.3+ph*.4),cos(uTime*1.3+iP.z*1.9+ph*.3))*.25+.12)*p.y*uSway*iP.w*.6;
 #endif
 vP=qrot(iQ,q)+iP.xyz;vN=qrot(iQ,vN);vC*=iT.rgb*2.*1.;vE=rgbm(iE);vD=iD.xyz;vL=vec3(ph,iP.x,iP.z);
#else
 #ifdef ROT
 float c=uRot.x,s=uRot.y;p=vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);vN=vec3(c*vN.x-s*vN.y,s*vN.x+c*vN.y,vN.z);p+=uPiv;
 #endif
 vP=p;
#endif
 gl_Position=uVP*vec4(vP,1);}`;
const FS_STATIC=`${G_COMMON}${G_LIT}
in vec3 vP,vN,vC,vE,vD,vL;in vec2 vU;in float vA,vW;
uniform float uCubePass;
layout(location=0) out vec4 oC;
// 三方向から貼った高さの模様。勾配（高さ m ／世界 m）も足し込む。amp は凹凸の高さ m
float triG(sampler2D t,vec3 p,vec3 w,float s,float amp,float fd,inout vec3 g){vec4 a=texture(t,p.zy*s),b=texture(t,p.xz*s),c=texture(t,p.xy*s);float k=-(1024./5.)*s*amp*fd;vec2 x=(a.rg*2.-1.)*k*w.x,y=(b.rg*2.-1.)*k*w.y,z=(c.rg*2.-1.)*k*w.z;g+=vec3(0,x.y,x.x)+vec3(y.x,0,y.y)+vec3(z.x,z.y,0);return a.a*w.x+b.a*w.y+c.a*w.z;}
vec4 tri(sampler2D t,vec3 p,vec3 w,float s){return texture(t,p.zy*s)*w.x+texture(t,p.xz*s)*w.y+texture(t,p.xy*s)*w.z;}
void main(){vec3 N=normalize(vN),V=normalize(uEye-vP),G=N;if(!gl_FrontFacing&&(TWOSIDE==1)){N=-N;G=-G;}vec3 al=vC;float ro=.8,spec=1.,trans=0.,wet=vW;vec3 f0=vec3(.04),ex=vec3(0),tcol=vec3(0);float dirK=1.;float dep;vec3 un=under(vP,abs(G.y),dep);
 #if MAT==0||MAT==3||MAT==19
 {vec3 w=pow(abs(G),vec3(5));w/=w.x+w.y+w.z;float moss=MAT==0?clamp(fract(vA*.5)*2.,0.,1.):0.;float soil=MAT==0?step(1.99,vA):0.;
  float fd=1.-smoothstep(14.,34.,length(uEye-vP));float k=MAT==19?.35:MAT==3?.55:1.;if(soil>.5)k=.5;vec3 gr=vec3(0),gm=vec3(0);
  float a=triG(uDet,vP,w,.55,.030*k,fd,gr),b=triG(uDet,vP+3.1,w,1.9,.0110*k,fd,gr),c=triG(uDet,vP+1.7,w,6.3,.0028*k,fd,gr),m1=0.,m2=0.;
  if(MAT==0){m1=triG(uDet3,vP,w,2.6,.0062,fd,gm);m2=triG(uDet3,vP+.7,w,.8,.016,fd,gm);}
  // 苔は岩のくぼみと上の面から広がる。縁を模様で割る
  if(MAT==0){moss=smoothstep(.30,.62,moss+(m2-.5)*.9+(.5-a)*.45);if(soil>.5)moss*=.8;}
  float rk=1.-moss;vec3 g=mix(gr,gm,moss);N=normalize(G-(g-G*dot(g,G)));
  float cav=a*.45+b*.33+c*.22;al*=mix(1.,.22+1.55*cav,rk*(MAT==19?.5:.95));al=mix(al,al*vec3(1.16,1.0,.80),rk*smoothstep(.55,.8,b)*.5);
  float mv=m1*.62+m2*.38;al*=mix(vec3(1),mix(vec3(.34,.42,.36),vec3(1.62,1.50,1.05),smoothstep(.25,.75,mv)),moss);
  ro=mix(.80,.95,moss);if(MAT!=0)ro=.85;
  float uw=smoothstep(.0,.03,dep);wet=max(wet*(1.-.55*moss),uw);al*=mix(1.,.50,wet*(1.-.3*moss));ro=mix(ro,.16+.30*(1.-cav),wet*(1.-uw)*(1.-.75*moss));if(uw>.5)spec=0.;dirK=1.;}
 #elif MAT==1||MAT==2
 {vec2 u=vec2(vU.x*.55,vU.y*5.5);float endg=step(99.,vA);vec4 a=texture(uDet2,u*vec2(1.,.5)),b=texture(uDet2,u*vec2(2.7,1.7)+.37);vec4 r=texture(uDet,vL.xy*1.3+vL.z);
  float g=a.b*.55+b.b*.45;float ck=1.-smoothstep(.10,.30,min(a.b,b.b+.06));g=clamp((g-.47)*1.9+.5,0.,1.);if(endg>.5){g=.4+.4*r.a;ck=0.;}al*=.44+g*1.02;al*=(.74+.52*r.a)*(1.-.62*ck);al=mix(al,vec3(dot(al,vec3(.3,.6,.1))),.22*smoothstep(.35,.75,r.a));vec3 T=normalize(cross(G,vec3(.21,.93,.3))),B=cross(G,T);vec3 bp=vec3((a.rg-.5)*1.3+(b.rg-.5)*.8,0.);N=normalize(N+(T*bp.x+B*bp.y)*.85);ro=.78;
  #if MAT==1
  if(DYN==1){wet=.8;}wet=clamp(max(wet,smoothstep(.55,.12,vP.y)*step(-3.2,vP.z)),0.,1.);al*=mix(1.,.62,wet);ro=mix(ro,.27+.25*(1.-g),wet);
  #else
  ro=.86;
  #endif
 }
 #elif MAT==4
 {vec4 r=texture(uDet,vL.xy*4.+vL.z*3.);al*=.6+.8*r.a;ro=.5;f0=al*.8+.03;al*=.35;}
 #elif MAT==5
 {// 窓：奥の部屋の灯りと、手前に下がる布。視線を奥へ伸ばして当たった所の色を引くので、回り込むと見え方が変わる
  float vg=max(abs(dot(V,G)),.25);vec2 wc=vP.x<1.7?vec2(1.02,2.62):vP.x>3.?vec2(3.62,2.05):vec2(2.36,3.92);
  vec3 q=vP-V*(1.3/vg);float beam=smoothstep(.10,.14,abs(fract(q.x*.55+.2)-.5));vec2 lq=q.xy-wc-vec2(.10,-.02);float glw=exp(-dot(lq,lq)*3.2);float sh_=smoothstep(.02,.05,abs(lq.y+.30))*mix(1.,smoothstep(.02,.045,abs(fract(q.x*2.1)-.5)),step(lq.y,-.30));vec3 room=mix(lch(.17,.030,48.),lch(.72,.085,74.),glw)*(.35+.65*beam)*mix(.45,1.,sh_)*.28;
  vec3 k=vP-V*(.07/vg);vec2 u=(k.xy-wc)/vec2(.27,.34);float ty=clamp((.95-u.y)/1.45,0.,1.);float ed=mix(.10,.70,ty)-.05*sin(ty*3.1416);float m=smoothstep(ed-.02,ed+.02,abs(u.x)+.02*sin(u.y*9.));float fo=.5+.5*sin(abs(u.x)*30.+u.y*3.*sign(u.x)+sin(u.y*4.));
  vec3 cl=lch(.90,.025,85.)*((vE*.75+uSunE*shadow(vP,G,2.)*max(dot(G,uSun),0.)*.16)*(.55+.45*fo)+lch(.8,.10,72.)*.05);ex=mix(room,cl,m);ro=.05;al=vec3(.006);f0=vec3(.085);}
 #elif MAT==6||MAT==8
 {tcol=al*vec3(1.30,1.22,.50)*1.05;trans=MAT==6?.85:.75;ro=.52;float ao=vA;
  #ifdef BIG
  vec3 e=vE;ao=clamp(vA,0.,1.);al*=mix(.55,1.05,ao);tcol*=mix(.35,1.,ao);dirK=0.;ex=al*e*(mix(.30,1.,ao)-1.)*(.6+.4*N.y);al*=1.;
  #else
  float t=clamp(vA,0.,1.);al*=mix(.55,1.08,t);tcol*=t;ex=-al*vE*(1.-mix(.45,1.,t));
  #endif
  float rib=abs(vU.x-.5);al*=1.-.12*smoothstep(.06,.0,rib);}
 #elif MAT==7
 {vec4 a=texture(uDet,vec2(vU.y*3.,vU.x*.7)),b=texture(uDet2,vec2(vU.x*1.4,vU.y*6.));al*=.55+a.a*.6+.3*b.b;vec3 T=normalize(cross(G,vec3(0,1,.1))),B=cross(G,T);N=normalize(N+(T*(b.r-.5)+B*(a.r-.5))*1.2);ro=.9;}
 #elif MAT==9
 {tcol=al*.6;trans=.6;ro=.45;float t=clamp(vA,0.,1.);al*=mix(.7,1.,t);}
 #elif MAT==10
 {vec4 a=texture(uDet,vL.xy*21.+vL.z*17.),b=texture(uDet,vL.zy*47.+vL.x*23.);float lip=smoothstep(1.2,1.9,vA),por=1.-clamp(vA,0.,1.);vec3 T=normalize(cross(G,vec3(.3,.9,.1))),B=cross(G,T);N=normalize(N+(T*(a.r+b.r-1.)+B*(a.g+b.g-1.))*.05*por);dirK=.25;al*=.96+.08*a.a;ro=mix(.44,.24,lip);{float wh=1.-smoothstep(.05,.13,length(vP-vec3(.39,.80,.73)));ro=mix(ro,.17,wh);al*=1.-.12*wh;}f0=vec3(.032);}
 #elif MAT==11
 {float lace=clamp(vA,0.,1.);vec2 u=vU*vec2(260.,260.);float wv=texture(uDet2,vU*vec2(9.,2.)).b;{vec4 cr=texture(uDet3,vL.xz*1.9+vL.y*1.3);vec3 T=normalize(cross(G,vec3(.1,.2,1.))),B=cross(G,T);N=normalize(N+(T*(cr.r-.5)+B*(cr.g-.5))*.10);}al*=.93+.12*wv;ro=mix(.56,.78,lace);f0=mix(vec3(.036)+al*.035,vec3(.03),lace);tcol=al*.5;trans=mix(.10,.4,lace);}
 #elif MAT==13
 {ro=.24;f0=mix(al,vec3(1.,.78,.42),.15);al*=.04;}
 #elif MAT==14
 {ro=.14;f0=vec3(.06);ex=fres(vec3(.02),dot(N,V)).x*lch(.86,.04,20.)*.18;}
 #elif MAT==15
 {ro=.22;f0=vec3(.03);}
 #elif MAT==16
 {ro=.5;f0=vec3(.0);}
 #elif MAT==17
 {al=vec3(0);ro=.045;f0=vec3(.035);}
 #endif
 #if MAT==12
 // 髪：頂点の「法線」に毛の向きを入れてある。鏡面は毛に直交する円錐の二層
 vec3 T=normalize(vN);N=normalize(V-T*dot(V,T));G=N;
 float sh=shadow(vP,uSun,2.);float tl=dot(T,uSun),tv=dot(T,V);float sl=sqrt(max(0.,1.-tl*tl)),sv=sqrt(max(0.,1.-tv*tv));vec3 H=normalize(uSun+V);float th=dot(T,H);
 float s1=pow(sqrt(max(0.,1.-pow(th+.07,2.))),160.),s2=pow(sqrt(max(0.,1.-pow(th-.12,2.))),34.);float cphi=dot(normalize(uSun-T*tl),normalize(V-T*tv));
 vec3 hc=al;vec3 dif=hc*sl*(.55+.45*cphi)*.32*PI/PI;vec3 L=uSunE*sh*(dif+vec3(1.,.93,.82)*s1*.12*min(1.,dot(al,vec3(.3,.6,.1))*7.)*smoothstep(-.2,.6,cphi)+hc*s2*.85+pow(hc,vec3(.6))*pow(max(0.,-cphi),3.)*.35*sl);
 vec3 amb=hc*vE*(.75+.35*dot(N,vD));vec3 eR=env(vP,reflect(-V,N),.6);L+=amb+hc*eR*.16;oC=vec4(L,1);return;
 #else
 float nl=dot(N,uSun),nv=max(dot(N,V),.02);float sh=shadow(vP+G*.004+(MAT==10?/* 肌は、頬の丸みで自分の影が点になって出るのを防ぐ */G*.020*(1.-clamp(dot(G,uSun),0.,1.))+uSun*.006:vec3(0)),dot(G,uSun)>0.?G:-G,MAT==10?6.:1.6+min(dep,.8)*30./* 水の中では、波に曲げられて影の縁がぼける */);
 vec3 sun=uSunE*sh*un;vec3 kd=vec3(0);
 #if MAT==10
 sun*=vec3(pow(max(sh,1e-4),-.13),pow(max(sh,1e-4),-.04),1.);
 #endif
 #if MAT==10
 // 皮膚：赤い光ほど遠くまで回り込む（体内散乱の近似）
 {vec3 wr=vec3(.42,.27,.21);vec3 d=clamp((nl+wr)/(1.+wr),0.,1.);d*=d*(3.-2.*d)*.35+.65;kd=d/PI*sun;}
 #else
 kd=sun*max(nl,0.)/PI;
 #endif
 vec3 L=al*kd;if(trans>0.)L+=tcol*sun*max(-nl,0.)/PI*trans+tcol*sun*.06*trans;
 float occ=clamp(dot(vE,vec3(.3,.6,.1))*1.7,0.,1.);
 float df=mix(1.,clamp(1.+1.25*(dot(N,vD)-dot(G,vD)),.25,1.9),dirK);vec3 irr=vE*df;
 if(dep>0.)irr*=exp(-vec3(1.5,.30,.36)*dep*1.1);
 #if MAT==10
 irr=mix(irr,vec3(dot(irr,vec3(.3,.6,.1)))*vec3(1.36,.95,.76),.78)*1.36;
 #elif MAT==15
 irr=vec3(dot(irr,vec3(.3,.6,.1)))*vec3(1.13,1.,.86)*2.05;
 #endif
 L+=al*irr+ex;
 vec3 H=normalize(uSun+V);float nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);
 /* 水の中の岩は照り返さない（岩と水の屈折率が近い） */float uw=1.-.94*smoothstep(0.,.04,dep);if(spec>0.){float nlp=max(nl,0.);L+=uw*sun*nlp*ggx(nh,max(ro,.05))*visS(nlp,nv,ro)*fres(f0,vh);
  #if MAT==11
  // 絹：糸の向きに伸びる照りと、縁の柔らかな照り
  vec3 T=normalize(cross(G,vec3(.1,.2,1.)));float th=dot(T,H);L+=sun*max(nl,0.)*pow(max(0.,1.-th*th),16.)*al*.13;L+=al*(irr*.55+sun*.05)*pow(1.-nv,3.);
  #endif
  if(uEnvOn>.5){vec3 R=reflect(-V,N);R=normalize(mix(R,N,ro*ro*.6));vec3 F=f0+(max(vec3(1.-ro),f0)-f0)*pow(1.-nv,5.);L+=env(vP,R,ro)*F*occ*uw;}}
 #if MAT==17
 {vec3 R=reflect(-V,N);float f=fres(vec3(.03),nv).x;oC=vec4(env(vP,R,.05)*f*1.1+sun*pow(max(dot(R,uSun),0.),900.)*14./* 瞳に入れる灯り：姫の正面の明るい空き地を映したもの（目だけに効く） */+vec3(1.,.985,.95)*1.9*smoothstep(.972,.986,dot(R,normalize(vec3(.97,.12,-.10)))),f+.9*smoothstep(.972,.986,dot(R,normalize(vec3(.97,.12,-.10)))));return;}
 #endif
 oC=vec4(max(L,0.),1);
 #endif
}`;
const FS_DEPTH=`#version 300 es
precision mediump float;void main(){}`;
const VS_FULL=`#version 300 es
out vec2 vUV;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vUV=p*.5+.5;gl_Position=vec4(p,.99999,1);}`;
const FS_SKY=`${G_COMMON}${G_SKY}in vec2 vUV;uniform mat4 uIVP;out vec4 oC;void main(){vec4 a=uIVP*vec4(vUV*2.-1.,1,1);vec3 d=normalize(a.xyz/a.w-uEye);vec3 c=sky(d);c+=uSunE*18.*smoothstep(.99985,.99995,dot(d,uSun));oC=vec4(c,1);}`;
// 凹凸と木目の模様を起動時に焼く（外部画像は使わない）
const FS_DET=`#version 300 es
precision highp float;in vec2 vUV;uniform float uK;out vec4 oC;
float h(vec2 p,float s){p=mod(p,s);p=fract(p*vec2(.1031,.1030)+.137);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float vn(vec2 p,float s){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i,s),h(i+vec2(1,0),s),f.x),mix(h(i+vec2(0,1),s),h(i+vec2(1,1),s),f.x),f.y);}
float fb(vec2 u,vec2 f,int o){float r=0.,a=.5;for(int i=0;i<o;i++){r+=a*vn(u*f+float(i)*17.,max(f.x,f.y)==f.x?f.x:f.y);f*=2.;a*=.5;}return r;}
float fbs(vec2 u,vec2 f,int o){float r=0.,a=.5;for(int i=0;i<o;i++){vec2 q=u*f;vec2 ii=floor(q),ff=fract(q);ff=ff*ff*(3.-2.*ff);
  #define HH(d) h(vec2(mod(ii.x+d.x,f.x),mod(ii.y+d.y,f.y))+float(i)*31.,1e4)
  r+=a*mix(mix(HH(vec2(0,0)),HH(vec2(1,0)),ff.x),mix(HH(vec2(0,1)),HH(vec2(1,1)),ff.x),ff.y);f*=2.;a*=.5;}return r;}
float rock(vec2 u){vec2 q=u+vec2(fbs(u,vec2(4),3),fbs(u+.4,vec2(4),3))*.10;float a=fbs(q,vec2(5),8);a=smoothstep(.18,.82,a);float c=1.-abs(fbs(q+.31,vec2(4),6)*2.-1.);c=smoothstep(.93,1.,c);float c2=1.-abs(fbs(q+.77,vec2(9),5)*2.-1.);c2=smoothstep(.95,1.,c2);float p=smoothstep(.60,.72,fbs(u+.7,vec2(44),3));float st=floor(a*5.)/5.;return clamp(mix(a,st,.35)-c*.42-c2*.20-p*.14+.06,0.,1.);}
float cel(vec2 u,float n,float sd,out float id){vec2 q=u*n;vec2 i=floor(q),f=fract(q);float d=9.;id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=mod(i+vec2(x,y),n)+sd;vec2 o=vec2(h(c+.5,1e4),h(c+57.5,1e4));float l=length(vec2(x,y)+o-f);if(l<d){d=l;id=h(c+91.5,1e4);}}return d;}
float cel2(vec2 u,float n,float sd){vec2 q=u*n;vec2 i=floor(q),f=fract(q);float d=9.,e=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=mod(i+vec2(x,y),n)+sd;vec2 o=vec2(h(c+.5,1e4),h(c+57.5,1e4));float l=length(vec2(x,y)+o-f);if(l<d){e=d;d=l;}else if(l<e)e=l;}return e-d;}
float moss(vec2 u){float i1,i2;vec2 w=u+(vec2(fbs(u,vec2(24),3),fbs(u+.37,vec2(24),3))-.5)*.030;float a=1.-smoothstep(0.,.95,cel(w,34.,0.,i1)),b=1.-smoothstep(0.,.9,cel(w+.013,150.,300.,i2));float cu=smoothstep(.15,.85,fbs(u,vec2(7),6)),fi=fbs(u+.2,vec2(260),2);return clamp(cu*.46+a*(.10+.16*i1)+b*(.12+.16*i2)+fi*.16-.04,0.,1.);}
// 水：さざ波の高さと、泡の網目（気泡の寄り合う縁が白く残る形）
float rip(vec2 u){vec2 q=u+(vec2(fbs(u,vec2(6),3),fbs(u+.31,vec2(6),3))-.5)*.16;float a=fbs(q,vec2(9),3),b=fbs(q+.17,vec2(23),3);return (1.-abs(a*2.-1.))*.62+b*.38;}
float lace(vec2 u){vec2 q=u+(vec2(fbs(u,vec2(8),4),fbs(u+.31,vec2(8),4))-.5)*.10;float c1=1.-smoothstep(0.,.42,cel2(q,11.,0.)),c2=1.-smoothstep(0.,.50,cel2(q+.02,31.,50.)),c3=1.-smoothstep(.0,.6,cel2(q,83.,90.));float f=fbs(u+.6,vec2(5),6);return clamp(.10+f*.62+c1*.22+c2*.15+c3*.09-.12,0.,1.);}
// 浮いた泡：大小の穴のあいた網（先に閉じる所ほど値が大きい）と、細かな気泡の丸み
float froth(vec2 u){vec2 q=u+(vec2(fbs(u,vec2(7),4),fbs(u+.31,vec2(7),4))-.5)*.13;float a=cel2(q,9.,0.),b=cel2(q+.03,24.,50.),c=cel2(q+.07,61.,90.);float net=1.-min(1.,a*1.05)*.55-min(1.,b*1.1)*.33-min(1.,c*1.1)*.16;float f=fbs(u+.6,vec2(4),4);return clamp(net*.78+f*.52-.18,0.,1.);}
float bub(vec2 u){float i1,i2;float a=cel(u,64.,0.,i1),b=cel(u+.013,140.,300.,i2);float r1=.35+.45*i1,r2=.4+.4*i2;return sqrt(max(0.,1.-a*a/(r1*r1)))*.62*r1+sqrt(max(0.,1.-b*b/(r2*r2)))*.38*r2;}
float wood(vec2 u){float w=fbs(u,vec2(2,5),3)*.10;float g=fbs(vec2(u.x,u.y+w),vec2(4,56),4);float r=fbs(vec2(u.x,u.y+w*.5),vec2(2,150),2);float ck=smoothstep(.70,.80,fbs(u+.2,vec2(3,70),2));return clamp(g*.75+r*.45-.10-ck*.35,0.,1.);}
void main(){float e=1./1024.;vec2 u=vUV;if(uK<.5){float a=rock(u),b=rock(u+vec2(e,0)),c=rock(u+vec2(0,e));vec2 n=vec2(a-b,a-c)*5.;oC=vec4(clamp(n*.5+.5,0.,1.),.5,a);}else if(uK>3.5){float a=bub(u),b=bub(u+vec2(e,0)),c=bub(u+vec2(0,e));oC=vec4(clamp(vec2(a-b,a-c)*3.+.5,0.,1.),a,froth(u));}else if(uK>2.5){float a=rip(u),b=rip(u+vec2(e,0)),c=rip(u+vec2(0,e));oC=vec4(clamp(vec2(a-b,a-c)*7.+.5,0.,1.),a,lace(u));}else if(uK>1.5){float a=moss(u),b=moss(u+vec2(e,0)),c=moss(u+vec2(0,e));oC=vec4(clamp(vec2(a-b,a-c)*2.5+.5,0.,1.),.5,a);}else{float a=wood(u),b=wood(u+vec2(e,0)),c=wood(u+vec2(0,e));vec2 n=vec2(a-b,a-c)*5.;float m=fbs(u,vec2(48),4);oC=vec4(clamp(n*.5+.5,0.,1.),a,m);}}`;
// ---- 粒子計算の水面
const VS_WATER=`${G_COMMON}
layout(location=0) in vec4 aP;layout(location=1) in vec2 aN;layout(location=2) in vec4 aV;uniform vec4 uLo;uniform float uDt;out vec3 vP,vN,vU;out float vA,vW;
void main(){vec3 p=uLo.xyz+aP.xyz*uLo.w;uint q=uint(aP.w*65535.+.5);vA=float(q&255u)/255.;vW=float(q>>8)/255.;vU=aV.xyz*127./12.;p+=vU*uDt;vP=p;vN=octD(aN);gl_Position=uVP*vec4(p,1);}`;
const FS_THICK=`#version 300 es
precision highp float;in vec3 vP;uniform vec3 uEye;uniform mat4 uV;uniform sampler2D uDep;uniform vec2 uNF;uniform vec4 uRes;out vec4 oC;
/* 水の表と裏の距離を足し引きして厚みにする。固い物より奥の面は、固い物の表面で止めて数える（数え落とすと、岩の裏の水の形が斑点になって透ける） */
void main(){vec3 r=vP-uEye;float d=length(r);float z=uNF.x*uNF.y/(uNF.y-texture(uDep,gl_FragCoord.xy/uRes.xy).r*(uNF.y-uNF.x));vec3 fw=-vec3(uV[0].z,uV[1].z,uV[2].z);d=min(d,z/max(.2,dot(r/d,fw)));oC=gl_FrontFacing?vec4(-d,-1,0,1):vec4(d,1,0,1);}`;
const FS_WATER=`${G_COMMON}${G_LIT}${G_SKY}
in vec3 vP,vN,vU;in float vA,vW;uniform sampler2D uScn,uDep,uThk,uDet5,uScnF,uDepF;uniform mat4 uIVP;uniform vec2 uNF;uniform float uTint,uFoam,uTap;out vec4 oC;
float lin(float d){return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}
vec3 ssr(vec3 p,vec3 r,vec3 fb){vec4 a=uV*vec4(p,1);float st=.06*(1.+hash(gl_FragCoord.xy+7.)*.9);float t=st;for(int i=0;i<30;i++){vec3 q=p+r*t;vec4 c=uVP*vec4(q,1);if(c.w<.05)break;vec2 u=c.xy/c.w*.5+.5;if(any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1))))break;float d=lin(texture(uDepF,u).r);float k=c.w-d;if(k>0.&&k<.16+t*.10&&d<uNF.y*.9){vec2 e=min(u,1.-u);float w=smoothstep(0.,.08,min(e.x,e.y));return mix(fb,textureLod(uScnF,u,0.).rgb,w);}st*=1.17;t+=st;if(t>22.)break;}return fb;}
// 粒子の速度で模様を運ぶ。流れの線に沿って数点を平均し（線積分）、筋にする。二つの位相を重ねて途切れなくする
float tx(vec3 q){vec3 w=abs(vN);w*=w;w*=w;w/=w.x+w.y+w.z;return texture(uDet4,q.zy).a*w.x+texture(uDet4,q.xz).a*w.y+texture(uDet4,q.xy).a*w.z;}
// 粒の間隔より細かいさざ波。粒子の速度で運び、速い所ほど立てる（計算ではなく描画の細部）
vec2 rpl(vec3 p,vec3 u,float s){float k=uTime*1.1;float a=fract(k),b=fract(k+.5);vec2 ra=texture(uDet4,(p.xz-u.xz*(a-.5)*.42)*s+floor(k)*.37).rg,rb=texture(uDet4,(p.xz-u.xz*(b-.5)*.42)*s+floor(k+.5)*.61).rg;return mix(ra,rb,abs(a*2.-1.))*2.-1.;}
float adv(vec3 p,vec3 u,float s,float len_){float k=uTime*.9;float a=fract(k),b=fract(k+.5);float sp=length(u);vec3 d=u/max(sp,.05)*len_*smoothstep(.1,2.5,sp);vec3 pa=(p-u*(a-.5)*.45)*s+floor(k)*.37,pb=(p-u*(b-.5)*.45)*s+floor(k+.5)*.61;float na=0.,nb=0.;float jt=(hash(gl_FragCoord.xy+s)-.5)*uTap;/* 点の間隔が揃っていると模様の写しが梯子のように並ぶので、不揃いに置く */const float O[6]=float[6](-1.93,-1.17,-.36,.27,1.02,1.99);for(int i=0;i<6;i++){float q=(O[i]+jt*.7)*s*.5;na+=tx(pa+d*q);nb+=tx(pb+d*q);}float m=abs(a*2.-1.);float n=mix(na,nb,m)/6.;
 // 平均で縮んだ濃淡を戻す
 float g=mix(1.,2.05,smoothstep(.1,2.5,sp))*mix(1.35,1.,m*m+(1.-m)*(1.-m));return clamp(.5+(n-.5)*g,0.,1.);}
// 泡の高さ：運ばれる模様を引き伸ばさずに読む（隣の画素との差ではなく、面の上の 3 点で読んで傾きを出す）
float hgt(vec3 p,vec3 u){float k=uTime*.9;float a=fract(k),b=fract(k+.5);vec3 pa=(p-u*(a-.5)*.45)*2.3+floor(k)*.37,pb=(p-u*(b-.5)*.45)*2.3+floor(k+.5)*.61;return mix(tx(pa),tx(pb),abs(a*2.-1.));}
// 浮いた泡の網：流れで運び、二つの位相を重ねる（重ねて薄まった濃淡は戻す）
vec4 fro(vec3 p,vec3 u,float s){float k=uTime*.55;float a=fract(k),b=fract(k+.5);vec4 A=texture(uDet5,(p.xz-u.xz*(a-.5)*.9)*s+floor(k)*.37),B=texture(uDet5,(p.xz-u.xz*(b-.5)*.9)*s+floor(k+.5)*.61);float m=abs(a*2.-1.);vec4 c=mix(A,B,m);c.a=clamp(.5+(c.a-.5)*mix(1.35,1.,m*m+(1.-m)*(1.-m)),0.,1.);return c;}
void main(){vec2 uv=gl_FragCoord.xy/uRes.xy;vec3 V=normalize(uEye-vP);vec3 N=normalize(vN);float dist=length(uEye-vP);{float sp0=length(vU);float am=(.15+.30*smoothstep(.25,2.6,sp0)+.34*smoothstep(.6,2.2,sp0)*(1.-smoothstep(.5,1.,vW)))*smoothstep(.15,.7,abs(N.y))*(1.-smoothstep(9.,22.,dist))*mix(.4,1.,uFoam)*(1.+.5*smoothstep(.5,1.5,sp0)*(1.-smoothstep(.5,1.,vW)));float br=smoothstep(.35,1.4,sp0)*(1.-smoothstep(.6,1.,vW));vec2 r=rpl(vP,vU,.95)*.6+rpl(vP+1.3,vU,2.7)*mix(.4,.65,br)+rpl(vP+2.9,vU,6.1)*.5*br*(1.-smoothstep(4.,9.,dist));N=normalize(N-vec3(r.x,0.,r.y)*am);}if(dot(N,V)<0.)N=normalize(N-V*(dot(N,V)*1.02));
vec4 th=texture(uThk,uv);float od=lin(texture(uDep,uv).r);vec3 fw=-vec3(uV[0].z,uV[1].z,uV[2].z);float cosv=max(.2,dot(-V,fw));float bot=od/cosv-dist;
 float thick=th.r+(th.g<-.5?(-th.g)*(od/cosv):0.);thick=clamp(min(thick,bot),0.004,3.);
 // 屈折：曲がった光線の行き先を画面へ投影して背景を拾う。手前の物や画面の外を拾ったら戻す
 float s0=od/cosv-dist;/* 水底に貼りつく裏面は大半を捨ててあるが、消し残りがある。厚みが水底までとほぼ同じなら、捨てた所と同じ扱いにする */bool open_=th.g<-.5||thick>s0-.09;if(open_&&th.g>-.5)thick=clamp(s0,.004,3.);float Lr=min(open_?s0:min(thick,s0),1.2);vec3 Td=refract(-V,N,.7519);vec4 qc=uVP*vec4(vP+Td*Lr*.92,1);
 vec3 T2=Td;bool jet=uFoam<.5&&!open_&&thick<s0*.5;/* 宙に浮く細い水の柱や玉：入る所と出る所で二度曲げる（出口の面は、丸い断面とみなして入口の面から求める） */if(jet){T2=refract(Td,-reflect(N,Td),1.33);if(dot(T2,T2)<.1)T2=Td;qc=uVP*vec4(vP+Td*thick+T2*min(s0,7.),1);}vec2 ru=qc.xy/qc.w*.5+.5;vec2 e2=min(ru,1.-ru);float ed=smoothstep(0.,.03,min(e2.x,e2.y));float ej=qc.w>.05?ed:0.;ru=jet?clamp(ru,.002,.998):mix(uv,clamp(ru,.001,.999),ed);float rz=texture(uDep,ru).r;float rd=lin(rz);if(rd<dist*cosv-.015){/* 曲げた先に手前の物があるとき：真後ろを見る */ru=uv;rz=texture(uDep,uv).r;}
 if(uFoam<.5&&s0<.06&&lin(rz)>od+.05){/* 肌の上の薄い膜：曲げた先が肌を外れたら、真後ろの肌を見る */ru=uv;rz=texture(uDep,uv).r;}else if(uFoam<.5&&open_)ru=mix(uv,ru,smoothstep(.003,.02,s0));
 vec4 wp=uIVP*vec4(vec3(ru,rz)*2.-1.,1);if(uFoam>.5&&open_&&N.y>.6&&wp.y/wp.w>vP.y+.02){/* 曲げた先が、水面より上に出ている岩だった：水の中に濡れ岩の照りが浮かんでしまうので、真後ろの水底を見る */ru=uv;rz=texture(uDep,uv).r;wp=uIVP*vec4(vec3(ru,rz)*2.-1.,1);}float bd=length(wp.xyz/wp.w-vP);float pth=max(open_?min(bd,min(4.,s0*1.5+.10)):min(thick,bd),.003);
 vec3 bg=textureLod(uScn,ru,min(2.5,vA*4.)).rgb;if(jet){/* 二度曲げた像だけだと暗い枝のように見える。真後ろの景色と、上から回り込む空の明るさを混ぜる */float sm=1.-smoothstep(.006,.020,thick);vec3 up=env(vP,normalize(vec3(T2.x,abs(T2.y)+.35,T2.z)),.2);bg=mix(mix(env(vP,T2,.08),bg,ej),textureLod(uScn,uv,0.).rgb,.42+.40*sm);bg=mix(bg,up,.14+.06*sm);}
 float sh=shadow(vP,N,2.);vec3 irr=mix(uHor,uZen,.45)*.62;
 vec3 ab=(vec3(.82,.15,.19)+.36*smoothstep(.15,1.,s0))*uTint;vec3 T=exp(-ab*pth);
 float nl=dot(N,uSun);vec3 body=lch(.60,.046,190.)*(uSunE*(.3+.7*sh)*.045+irr*.16);vec3 col=bg*T+body*(1.-exp(-pth*.55*uTint));
 // 光を背に受けた薄い水の透け
 float back=pow(clamp(dot(-V,uSun)*.5+.5,0.,1.),4.);col+=lch(.80,.09,178.)*uSunE*sh*back*.05*(1.-exp(-thick*9.));
 float nv=max(dot(N,V),0.);float F=.02+.98*pow(1.-nv,5.);if(uFoam<.5)F=min(1.,F*1.7+.015)*(open_?mix(.2,1.,smoothstep(.004,.03,s0)):1.);vec3 R=reflect(-V,N);R.y=abs(R.y)*.98+.02;
 vec3 eR=env(vP,R,.07);vec3 rf=ssr(vP+N*.02,R,eR);rf=mix(eR,rf,smoothstep(.55,.88,N.y)*smoothstep(.05,.22,s0)*(1.-smoothstep(1.,2.2,length(vU)))*(uFoam>.5?smoothstep(-.12,-.03,vP.y):1.)/* 段を下った渓流では、波立った面が姫の衣装を細切れに映す */);/* 傾いた面の画面内反射は、離れた物の色を点々と拾うので使わない */vec3 H=normalize(uSun+V);float nh=max(dot(N,H),0.);float rgh=.085;
 vec3 sp=uSunE*sh*max(nl,0.)*ggx(nh,rgh)*visS(max(nl,.01),max(nv,.05),rgh)*(.02+.98*pow(1.-max(dot(V,H),0.),5.));sp=min(sp,vec3(26.));if(uFoam<.5)sp*=vec3(.88,1.,1.18);
 /* 落ちる膜は粒より薄く、向きが三角ごとにしか分からない。鏡のような照り返しは針金に見えるので弱める */sp*=1.-.93*uFoam*smoothstep(1.2,2.6,length(vU))*(1.-smoothstep(.55,.85,N.y));
 // 空気：水中の気泡（青みのある乳白）と、水面に集まった泡（粒子の速度で運ばれるレース模様）を分けて重ねる
 float a=vA,sp_=length(vU);float vf=uFoam*smoothstep(.50,.88,-vU.y/max(sp_,.2))*smoothstep(1.2,2.2,sp_);/* 落ちている水。粒より薄い膜は落ちるほど裂けて空気を含む。計算に出ない細かさなので、落ちる速さから補う */
 a=max(a,vf*(.08+.64*smoothstep(2.1,4.6,sp_+(texture(uDet4,vec2(vP.x*.9+vP.z*.4,.13)).a-.5)*2.6+(texture(uDet4,vec2(vP.x*3.1,.71)).a-.5)*1.4)));/* 滝つぼで池の面より上に跳ね上がった水は、泡だらけになっている（粒の空気だけだと、青緑の氷の欠けらに見える） */{float pl=uFoam*(1.-smoothstep(.6,1.,vP.y))*(1.-smoothstep(.6,.85,vP.x));float st_=1.-smoothstep(.62,.93,normalize(vN).y);
  a=max(a,.78*pl*max(smoothstep(.15,.23,vP.y),smoothstep(.02,.06,vP.y)*(1.-smoothstep(-2.45,-2.05,vP.z+.25*(texture(uDet4,vP.xz*.8).a-.5)))*(1.-smoothstep(-1.1,-.8,vP.x))));a=max(a,.72*pl*st_*smoothstep(.10,.26,a)*smoothstep(.0,.04,vP.y));}float fast=max(mix(smoothstep(1.3,3.4,sp_),0.,vf),vf*smoothstep(1.8,3.3,sp_));float pw=smoothstep(.40,.78,N.y)*(1.-smoothstep(1.5,3.1,sp_));/* 平らで遅い水面：引き伸ばした筋ではなく、泡の網 */{/* 水車の桶に入った水：車と一緒に動くので、面は荒れず、泡は切れ切れに浮く */float bk=uFoam*smoothstep(.85,1.,vP.x)*smoothstep(.15,.4,vP.y)*smoothstep(.45,.80,N.y)*(1.-vf);pw=max(pw,bk);a*=1.-.84*bk;N=normalize(mix(N,vec3(0,1,0),.6*bk));fast*=1.-bk;}float shal=(1.-smoothstep(.35,1.,vW))*smoothstep(.7,1.8,sp_);float n1=adv(vP,vU,1.5,mix(.22,.34,shal)),n2=adv(vP+3.3,vU,4.7,mix(.07,.15,shal));float n=n1*.55+n2*.45;vec4 f1=vec4(.5,.5,.5,.5),f2=f1;if(pw>.01){f1=fro(vP,vU,.85);f2=fro(vP+7.7,vU,2.6);n=mix(n,clamp(f1.a*.62+f2.a*.38,0.,1.),pw);}
 float a2=clamp(a*1.75,0.,1.),ef=1.;
 // 泡の起伏：流れに引かれた模様を高さとみなし、面の向きを画面の傾きから起こす
 vec3 Nf=N;if(a2>.02&&dist<16.){float e_=max(dist*.0022,.006);float fk=.16+.84*max(smoothstep(.30,.95,a2),fast*.8);/* 泡の無い乳白色の水には、起伏をほとんど付けない（うろこに見える） */vec3 t1=normalize(cross(N,abs(N.x)<.8?vec3(1,0,0):vec3(0,0,1))),t2=cross(N,t1);float h0=hgt(vP,vU);vec3 gr=(t1*(hgt(vP+t1*e_,vU)-h0)+t2*(hgt(vP+t2*e_,vU)-h0))/e_;vec3 fd_=vU/max(sp_,.05);gr-=fd_*dot(gr,fd_)*.75*fast;Nf=normalize(N-gr*fk*mix(.045,.06,fast)*(1.-.8*pw)*smoothstep(16.,5.,dist));vec2 bn=(f2.rg-.5)*1.3+(f1.rg-.5)*.5;Nf=normalize(Nf-vec3(bn.x,0.,bn.y)*pw*fk*smoothstep(8.,2.,dist)*1.6);}
 float pit=mix(smoothstep(.18,.72,n2*.6+n1*.4),smoothstep(.25,.80,f1.a*.5+f2.a*.5),pw);float nf=dot(Nf,uSun);
 /* 泡まじりで落ちる水は中で光が散るので、裏まで明るい */float wr=mix(.45,1.7,fast*(1.-smoothstep(.4,.8,N.y)));
 vec3 irF=mix(irr,vec3(dot(irr,vec3(.3,.6,.1)))*vec3(.98,1.,1.03),.55)*mix(.66,1.,sh);/* 日陰の泡：空の青だけで塗ると布に見えるので、まわりの岩や木の照り返しを混ぜて色を抜く */vec3 Lf=uSunE*(sh*clamp((nf+wr)/(1.+wr),0.,1.)*mix(.44,.97,pit)+.05)/PI+irF*mix(.52+.48*Nf.y,.80+.20*Nf.y,sh)*mix(mix(.34,.70,sh),1.08,pit);
 /* 乳白色の濃さに使う深さは、周りの数点でならす。沈んだ岩の輪郭が、水面に線となって出ないように */float tm=min(thick,.8);if(open_){float r_=clamp(.075/dist,.004,.05),a0=hash(gl_FragCoord.xy+3.)*6.28,su_=clamp(s0,0.,.8),w_=1.;for(int i=0;i<6;i++){float a_=a0+float(i)*2.4;vec2 o_=vec2(cos(a_),sin(a_)*uRes.x/uRes.y)*r_*sqrt((float(i)+.7)/6.);float z=lin(texture(uDep,uv+o_).r)/cosv-dist;if(z>0.){su_+=min(z,.8);w_+=1.;}}tm=su_/w_;}
 float milk=(1.-exp(-a2*a2*(1.0+6.5*tm)))*mix(.35,1.,uFoam)*(1.-.78*shal);vec3 mc=mix(lch(.80,.040,195.),lch(.93,.020,205.),clamp(fast*.6+a2*a2*.8,0.,1.));col=mix(col,mc*Lf*(.70+.5*n),milk*.88);
 float cov=max(smoothstep(.05,1.02,a2),fast*smoothstep(.08,.70,a2)*.74);float edge=1.-cov;float sf=mix(mix(mix(.13,.26,fast),.20,shal),.075,pw);cov=mix(cov,smoothstep(.02,.95,a2)*.80,shal);edge=1.-cov;float lace=smoothstep(edge-.05,edge+sf,n*1.16-.10);{/* 縁：白波は縁ほど細かく崩れて透ける。網の切れ端をそのまま白く塗ると、破れた布や紙吹雪に見える */float gv=abs(dot(normalize(vN),V)),thin_=1.-smoothstep(.05,.14,thick);ef=open_?mix(1.,smoothstep(.004,.075,s0),smoothstep(-2.2,-1.9,vP.z)*(1.-vf)):mix(1.,smoothstep(.04,.52,gv+(n2-.5)*.45),thin_);lace*=mix(1.,smoothstep(.25,.75,ef+(n-.5)*.9),uFoam);milk*=ef;}lace*=smoothstep(.03,.14,a2)*mix(.30,1.,uFoam);/* 細い筋は向こうが透ける */{float tn=1.-exp(-thick*85.);lace*=mix(1.,.15+.85*tn,open_?vf:1.);milk*=mix(1.,tn,open_?vf:1.);}
 vec3 foam=mix(lch(.86,.030,215.),lch(.955,.008,205.),pit)*Lf;col=mix(col,foam,lace*.93);float fo=max(lace,milk*.6);
 // 泡の細かい凹凸で、照り返しを散らす
 if(vf>.01){vec3 R2=reflect(-V,Nf);R2.y=abs(R2.y);float F2=.02+.98*pow(1.-max(dot(Nf,V),0.),5.);rf=mix(rf,env(vP,R2,.10),vf);F=mix(F,min(1.,F2*1.9+.03),vf);}
 if(uFoam<.5&&!open_)rf*=mix(.30,1.,sh);/* 日陰で落ちる粒は、空ではなく暗い物に囲まれている */col=mix(col,rf,F*(1.-fo*.80));col+=sp*(1.-fo*.65);
 /* 肌や布の上の一粒より薄い膜は、縁ほど見えなくする */if(uFoam<.5&&open_){vec3 b0=textureLod(uScn,uv,0.).rgb;float k=smoothstep(.004,.022,s0)*(vP.y>.62?.42:1.);col=mix(b0*.95,col,k)+sp*(1.-k)*.7;}else if(uFoam<.5&&!jet){/* 宙の小さな滴：向こうがほぼそのまま見え、日の当たる所だけ光る */float k=smoothstep(.003,.012,thick);col=mix(mix(textureLod(uScn,uv,0.).rgb,col,.30),col,k)+sp*(1.-k)*.6;}
 oC=vec4(clamp(col,0.,60.),1);}`;
// 上から見た水面の高さと、水面の網が集める光
const VS_TOP=`${G_COMMON}
layout(location=0) in vec4 aP;layout(location=1) in vec2 aN;uniform vec4 uLo,uTopM;uniform float uMode;out vec3 vA0,vB0;out float vH,vK;
void main(){vec3 p=uLo.xyz+aP.xyz*uLo.w;uint q=uint(aP.w*65535.+.5);vec3 N=octD(aN);vH=p.y;vA0=p;vK=1.-float(q&255u)/255.;vec3 o=p;if(uMode>.5){float d=.34;vec3 r=refract(-uSun,N,.752),r0=refract(-uSun,vec3(0,1,0),.752);o.xz+=(r.xz/max(-r.y,.3)-r0.xz/max(-r0.y,.3))*d;vK*=smoothstep(.3,.8,N.y);}vB0=o;vec2 u=(o.xz-uTopM.xy)*uTopM.zw;gl_Position=vec4(u*2.-1.,uMode>.5?0.:-p.y*.2,1);}`;
const FS_TOPH=`#version 300 es
precision highp float;in float vH;out vec4 oC;void main(){oC=vec4(vH,0,0,1);}`;
const FS_CAUS=`#version 300 es
precision highp float;in vec3 vA0,vB0;in float vH,vK;out vec4 oC;void main(){float a=length(cross(dFdx(vec3(vA0.x,0,vA0.z)),dFdy(vec3(vA0.x,0,vA0.z)))),b=length(cross(dFdx(vec3(vB0.x,0,vB0.z)),dFdy(vec3(vB0.x,0,vB0.z))));oC=vec4(clamp(a/max(b,1e-9),0.,9.)*vK+.25*(1.-vK),0,0,1);}`;
// ---- しぶき：一粒ずつの立体。放たれた時刻からの経過で弾道を計算する
const VS_DROP=`${G_COMMON}
layout(location=0) in vec3 aP;layout(location=1) in vec4 iA;layout(location=2) in float iB;layout(location=3) in vec3 iC;layout(location=4) in float iR;uniform vec4 uLo;uniform vec2 uLoop;uniform float uShut;out vec3 vP,vN;out float vF;
void main(){vec3 o=uLo.xyz+iA.xyz*uLo.w;float t=uLoop.y-iA.w*uLoop.x;t-=floor(t/uLoop.x)*uLoop.x;float life=iB*1.2;vec3 v0=iC.xyz*127./12.;const float kd=.9,vt=9.81/kd;float E=(1.-exp(-kd*t))/kd;vec3 p=o+vec3(v0.x*E,(v0.y+vt)*E-vt*t,v0.z*E);vec3 v=vec3(v0.x,v0.y+vt,v0.z)*exp(-kd*t)-vec3(0,vt,0);float r=iR*.008;{float h_=fract(iA.w*917.31+iA.x*433.7);r*=mix(.42,1.45,h_*h_*h_);}float sp=length(v);vec3 d=v/max(sp,1e-4);vec3 s=normalize(cross(d,vec3(.13,.2,.97))),u=cross(s,d);float st=1.+min(.20+sp*uShut*.35/max(r,1e-4),2.4);r*=smoothstep(0.,.04,t)*smoothstep(life,life-.05,t);if(t>life)r=0.;float w=r/pow(st,.33);vec3 q=(s*aP.x+u*aP.y)*w+d*aP.z*w*st;vP=p+q;vN=normalize((s*aP.x+u*aP.y)+d*aP.z/st);vF=min(1.,r/.004);gl_Position=r>0.?uVP*vec4(vP,1):vec4(2,2,2,1);}`;
const FS_DROP=`${G_COMMON}${G_LIT}${G_SKY}in vec3 vP,vN;in float vF;out vec4 oC;void main(){vec3 N=normalize(vN),V=normalize(uEye-vP);float nv=max(dot(N,V),0.);float sh=shadow(vP,uSun,2.);vec3 irr=mix(uHor,uZen,.45)*.62;vec3 R=reflect(-V,N);vec3 T=refract(-V,N,.75);float F=.02+.98*pow(1.-nv,5.);vec3 c=mix(env(vP,T,.12)*.92,env(vP,R,.1),F);vec3 H=normalize(uSun+V);c+=uSunE*sh*(ggx(max(dot(N,H),0.),.22)*.06+.10*pow(max(dot(-N,uSun),0.),2.)+.05)+irr*.28;oC=vec4(c,1);}`;
// ---- 粒子そのもの（計算の点を球として見せる）
const VS_PART=`${G_COMMON}
layout(location=0) in vec3 aP;layout(location=1) in vec4 iA;layout(location=2) in vec4 iC;uniform vec4 uLo;uniform float uDt,uR;out vec3 vP,vN,vC;
void main(){vec3 v=iC.xyz*127./12.;vec3 p=uLo.xyz+iA.xyz*uLo.w+v*uDt;vN=aP;vP=p+aP*uR;float s=clamp(length(v)/6.5,0.,1.);vC=mix(mix(lch(.42,.13,262.),lch(.70,.13,205.),smoothstep(0.,.35,s)),mix(lch(.80,.15,120.),lch(.72,.19,45.),smoothstep(.6,1.,s)),smoothstep(.3,.65,s));gl_Position=uVP*vec4(vP,1);}`;
const FS_PART=`${G_COMMON}${G_LIT}${G_SKY}in vec3 vP,vN,vC;out vec4 oC;void main(){vec3 N=normalize(vN);float sh=shadow(vP,N,2.);oC=vec4(vC*(uSunE*sh*max(dot(N,uSun),0.)/PI+mix(uHor,uZen,.4)*(.45+.25*N.y)),1);}`;
// ---- 代用の水：板状の面と流れる模様だけ（粒子の計算は使わない）
const VS_FAKE=`${G_COMMON}
layout(location=0) in vec4 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aF;out vec3 vP,vN;out vec4 vF;
void main(){vec3 p=aP.xyz;float k=aP.w;if(k>1.1)p+=aN*.0022*sin(aF.y*60.-uTime*38.+aF.x*9.);else if(k<.5)p.y+=.012*sin(p.x*5.+uTime*2.1)+.010*sin(p.z*7.-uTime*2.7+p.x*2.)+.006*sin((p.x+p.z)*13.+uTime*4.);else p+=aN*(.03*sin(p.y*6.+uTime*9.+p.x*8.));vP=p;vN=aN;vF=aF;gl_Position=uVP*vec4(p,1);}`;
const FS_FAKE=`${G_COMMON}${G_LIT}${G_SKY}
in vec3 vP,vN;in vec4 vF;uniform sampler2D uScn,uDep,uDet5;uniform vec2 uNF;uniform mat4 uIVP;out vec4 oC;
float lin(float d){return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}
void main(){vec2 uv=gl_FragCoord.xy/uRes.xy;vec3 V=normalize(uEye-vP),N=normalize(vN);float dist=length(uEye-vP);vec2 q=vF.xy;float fall=vF.z;
 vec2 a=texture(uDet2,q*vec2(.9,.7)-vec2(0.,uTime*.35)).ra,b=texture(uDet2,q*vec2(1.7,1.3)+vec2(.3,-uTime*.55)).ra;vec4 r1=texture(uDet,q*.8-vec2(0,uTime*.22)),r2=texture(uDet,q*1.9+vec2(uTime*.05,-uTime*.30));
 vec3 T=normalize(cross(N,vec3(.02,.1,1.))),B=cross(N,T);N=normalize(N+(T*(r1.r+r2.r-1.)+B*(r1.g+r2.g-1.))*.55);if(dot(N,V)<0.)N=-N;
 float od=lin(texture(uDep,uv).r);vec3 fw=-vec3(uV[0].z,uV[1].z,uV[2].z);float cv=max(.2,dot(-V,fw));float bot=max(od/cv-dist,0.);
 vec3 Td=refract(-V,N,.7519);vec4 qc=uVP*vec4(vP+Td*min(bot,fall>.3?.04:1.2)*.92,1);vec2 ru=qc.xy/qc.w*.5+.5;vec2 e2=min(ru,1.-ru);ru=mix(uv,clamp(ru,.001,.999),smoothstep(0.,.03,min(e2.x,e2.y)));float rz=texture(uDep,ru).r;if(lin(rz)<dist*cv-.015){ru=uv;rz=texture(uDep,uv).r;}vec4 wp=uIVP*vec4(vec3(ru,rz)*2.-1.,1);float pth=min(length(wp.xyz/wp.w-vP),fall>.3?.05:4.);
 vec3 bg=texture(uScn,ru).rgb;vec3 irr=mix(uHor,uZen,.45)*.62;float sh=shadow(vP,N,2.);vec3 col=bg*exp(-vec3(.82,.15,.19)*pth)+lch(.60,.046,190.)*(uSunE*(.3+.7*sh)*.045+irr*.16)*(1.-exp(-pth*.55));float nv=max(dot(N,V),0.),F=.02+.98*pow(1.-nv,5.);vec3 R=reflect(-V,N);R.y=abs(R.y);col=mix(col,env(vP,R,.03),F);
 vec3 H=normalize(uSun+V);col+=min(uSunE*sh*max(dot(N,uSun),0.)*ggx(max(dot(N,H),0.),.1)*visS(max(dot(N,uSun),.01),max(nv,.05),.1)*.03,vec3(20.));
 /* 泡の模様は、計算版と同じ絵を使う。ただし流れの速さは知らないので、決めた向きへ一様に流すだけ */
 vec2 fq=vec2(q.x*1.5,q.y*.22);float st=texture(uDet4,fq*vec2(1.,1.)-vec2(0.,uTime*.42)).a*.55+texture(uDet4,fq*vec2(3.1,2.3)-vec2(.2,uTime*.9)).a*.45;float fr_=texture(uDet5,q*vec2(.85,.6)-vec2(0.,uTime*.10)).a*.6+texture(uDet5,q*vec2(2.6,1.9)-vec2(.3,uTime*.22)).a*.4;float fo=fall>.9?smoothstep(.46,.74,st+vF.w*.16):fall>.3?0.:smoothstep(.80-.52*vF.w,.90-.52*vF.w,fr_)*smoothstep(.03,.14,vF.w);
 vec3 foam=lch(.955,.012,205.)*(uSunE*sh*clamp((dot(N,uSun)+.45)/1.45,0.,1.)/PI+irr*.9)*mix(.62,1.,smoothstep(.3,.75,fall>.9?st:fr_));col=mix(col,foam,fo*.92);if(fall>.3&&fall<.9){vec3 R3=reflect(-V,N);R3.y=abs(R3.y);col=mix(col,env(vP,normalize(R3+vec3(0,.4,0)),.1),.38);}float al=fall>.9?clamp(.30+fo,0.,1.)*smoothstep(0.,.10,.5-abs(vF.x/1.95)+.10*(st-.5)):1.;if(fall<.3)al=smoothstep(0.,.02,bot);oC=vec4(mix(bg,col,al),1);}`;
// ---- 霧（しぶきの通り道の濃さを、太陽の影つきで積む）
const FS_MIST=`${G_COMMON}${G_LIT}${G_SKY}in vec2 vUV;uniform mat4 uIVP;uniform sampler2D uDep;uniform vec2 uNF;uniform sampler3D uMist;uniform vec3 uMlo,uMhi;uniform float uMistK;out vec4 oC;
float lin(float d){return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}
void main(){vec4 a=uIVP*vec4(vUV*2.-1.,1,1);vec3 d=normalize(a.xyz/a.w-uEye);vec3 fw=-vec3(uV[0].z,uV[1].z,uV[2].z);float tm=lin(texture(uDep,vUV).r)/max(dot(d,fw),.1);vec3 iv=1./d,t0=(uMlo-uEye)*iv,t1=(uMhi-uEye)*iv;vec3 lo=min(t0,t1),hi=max(t0,t1);float s=max(max(lo.x,lo.y),max(lo.z,0.)),e=min(min(hi.x,hi.y),min(hi.z,tm));vec3 L=vec3(0);float Tr=1.;
 float cs=dot(d,uSun);float ph=.35+.65*pow(max(0.,cs*.5+.5),6.)*2.2;
 if(e>s){const int N=14;float dt=(e-s)/float(N);float t=s+dt*hash(gl_FragCoord.xy);for(int i=0;i<N;i++){vec3 p=uEye+d*t;float m=texture(uMist,(p-uMlo)/(uMhi-uMlo)).r;m=m*m*uMistK*(1.+1.9*exp(-max(p.y-.08,0.)/.17));if(m>.002){vec4 q=uSM*vec4(p,1);vec3 c=q.xyz*.5+.5;float sh=min(texture(uShadow,vec3(c.xy,c.z-.001)),texture(uShadowD,vec3(c.xy,c.z-.001)));float ex=exp(-m*dt);L+=Tr*(1.-ex)*(uSunE*sh*ph*.24+mix(uHor,uZen,.35)*.62);Tr*=ex;}t+=dt;}}
 // 谷にたまる薄い靄（遠くほど空の色へ）
 float far=min(tm,60.);
 // 森の空気：太陽の影の中では暗く、日の筋では明るい（影の地図を視線に沿って積む）
 {const int N=18;float s0=2.,s1=min(tm,24.);if(s1>s0){float dt=(s1-s0)/float(N);float t=s0+dt*hash(gl_FragCoord.yx+5.);float ex=exp(-.0034*dt);float fph=.55+.9*pow(max(cs*.5+.5,0.),4.);for(int i=0;i<N;i++){vec3 p=uEye+d*t;vec4 q=uSM*vec4(p,1);vec3 c=q.xyz*.5+.5;float sh=any(lessThan(c.xy,vec2(.01)))||any(greaterThan(c.xy,vec2(.99)))?.35:texture(uShadow,vec3(c.xy,c.z-.001));float hh=.55+.9*smoothstep(1.,4.5,p.y);L+=Tr*(1.-ex)*hh*(uSunE*sh*fph*.17+mix(uHor,uZen,.5)*.30);Tr*=mix(1.,ex,hh);t+=dt;}}}
 float hz=1.-exp(-max(0.,far-9.)*.0085);L+=Tr*hz*uHor*(.55+.5*pow(max(cs,0.),4.));Tr*=1.-hz;oC=vec4(L,Tr);}`;
const FS_COPY=`#version 300 es
precision highp float;in vec2 vUV;uniform sampler2D uT;out vec4 oC;void main(){oC=texture(uT,vUV);}`;
const FS_DOWN=`#version 300 es
precision highp float;in vec2 vUV;uniform sampler2D uT;uniform vec2 uPx;uniform float uFirst;out vec4 oC;void main(){vec3 c=vec3(0);float w=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec3 s=texture(uT,vUV+vec2(i,j)*uPx).rgb;float k=1.;if(uFirst>.5){float l=max(s.r,max(s.g,s.b));s*=smoothstep(1.6,5.,l);k=1./(1.+l*.25);}c+=s*k;w+=k;}oC=vec4(c/w,1);}`;
// 時間方向の平滑化：前のコマまでの画を、奥行きから元の場所を割り出して読み、今の画の近所の色の幅に収めてから混ぜる
const FS_TAA=`#version 300 es
precision highp float;in vec2 vUV;uniform sampler2D uT,uHis,uDep;uniform mat4 uIVP,uPVP;uniform vec4 uRes;uniform float uOK;out vec4 oC;
vec3 tm(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 it(vec3 c){return c/max(1e-3,1.-max(c.r,max(c.g,c.b)));}
void main(){ivec2 p=ivec2(gl_FragCoord.xy),m=ivec2(uRes.xy)-1;vec3 c=vec3(0),a=vec3(0),b=vec3(0);float dz=1.;ivec2 dp=p;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){ivec2 q=clamp(p+ivec2(i,j),ivec2(0),m);vec3 s=tm(max(texelFetch(uT,q,0).rgb,0.));if(i==0&&j==0)c=s;a+=s;b+=s*s;float z=texelFetch(uDep,q,0).r;if(z<dz){dz=z;dp=q;}}
 a/=9.;b=sqrt(max(b/9.-a*a,0.));vec4 w=uIVP*vec4(vec3((vec2(dp)+.5)/uRes.xy,dz)*2.-1.,1);vec4 h=uPVP*vec4(w.xyz/w.w,1);vec2 u=h.xy/h.w*.5+.5+(gl_FragCoord.xy-(vec2(dp)+.5))/uRes.xy;float ok=uOK*step(0.,h.w)*step(0.,min(min(u.x,u.y),min(1.-u.x,1.-u.y)));
 vec3 H=tm(max(texture(uHis,u).rgb,0.));H=clamp(H,a-b*1.25,a+b*1.25);oC=vec4(it(mix(c,H,.90*ok)),1);}`;
const FS_POST=`${G_COMMON}in vec2 vUV;uniform sampler2D uT,uB0,uB1,uB2;uniform float uExp,uN,uDbg;out vec4 oC;
vec3 toLab(vec3 c){float l=.4122214708*c.r+.5363325363*c.g+.0514459929*c.b,m=.2119034982*c.r+.6806995451*c.g+.1073969566*c.b,s=.0883024619*c.r+.2817188376*c.g+.6299787005*c.b;l=pow(max(l,0.),1./3.);m=pow(max(m,0.),1./3.);s=pow(max(s,0.),1./3.);return vec3(.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s);}
vec3 frLab(vec3 c){float l=c.x+.3963377774*c.y+.2158037573*c.z,m=c.x-.1055613458*c.y-.0638541728*c.z,s=c.x-.0894841775*c.y-1.291485548*c.z;l=l*l*l;m=m*m*m;s=s*s*s;return vec3(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s);}
void main(){vec3 c=texture(uT,vUV).rgb/uN;c+=(texture(uB0,vUV).rgb*.35+texture(uB1,vUV).rgb*.35+texture(uB2,vUV).rgb*.3)*.10;vec2 q=vUV-.5;c*=1.-.42*dot(q,q);c*=uExp;
 vec3 k=toLab(c);float L=k.x;
 // 明るさの現像：L の上で肩と足を付ける。純白・純黒には届かせない
 float x=L;float hi=x<.62?x:.62+.355*(1.-exp(-(x-.62)/.355*1.0));float lo=hi;lo=hi<.30?mix(hi,hi*hi/.30,.30):hi;L=clamp(lo,.075,.982);
 float C=length(k.yz);vec2 h=C>1e-5?k.yz/C:vec2(.6,.8);
 // 影は暗い青紫へ、光は暖色へわずかに寄せる
 vec2 ab=k.yz*1.08*pow(clamp(L/max(x,1e-3),0.,1.),1.7);ab+=vec2(.004,-.016)*smoothstep(.34,.06,L);ab+=vec2(.0015,.006)*smoothstep(.70,.98,L);C=length(ab);if(C<.004)ab=normalize(ab+vec2(1e-5,2e-5))*.004;
 vec3 o=vec3(L,ab);vec3 r=frLab(o);float a=0.,b=1.;if(any(lessThan(r,vec3(-.0002)))||any(greaterThan(r,vec3(1.0002)))){for(int i=0;i<8;i++){float m=(a+b)*.5;r=frLab(vec3(L,ab*m));if(any(lessThan(r,vec3(-.0002)))||any(greaterThan(r,vec3(1.0002))))b=m;else a=m;}r=frLab(vec3(L,ab*a));}
 r=clamp(r,0.,1.);r=mix(12.92*r,1.055*pow(r,vec3(1./2.4))-.055,step(.0031308,r));r+=(hash(gl_FragCoord.xy+3.)-.5)/255.;oC=vec4(r,1);}`;
