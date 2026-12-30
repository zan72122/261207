/* GLSL ES 3.00。ポストプロセスは使わず、1パスで画面に直接描く（iPad の帯域を空けておく）。 */
(function (root) {
'use strict';
const HEAD = `#version 300 es
precision highp float; precision highp int;
float ss(float a,float b,float x){ x=clamp((x-a)/(b-a),0.,1.); return x*x*(3.-2.*x); } // 組み込みの smoothstep は a>b のとき結果が未定義なので自前で持つ
uniform mat4 uVP; uniform vec3 uEye; uniform float uT;
uniform vec3 uSun, uSunC, uTop, uHor, uGnd, uAmb; uniform float uNight;
`;
const LIT = `
vec3 env(vec3 r){ // 空・水平線・砂の映り込み
  float y=r.y; vec3 s=mix(uHor,uTop,ss(0.,.75,y)); s=mix(s,uGnd,ss(.06,-.22,y));
  return s; }
float win(vec3 r){ // 空の明るい一角の映り込み。ふちのやわらかい、まるい四角
  vec3 L=normalize(vec3(-.50,.70,.58)), X=normalize(cross(vec3(0,1,0),L)), Y=cross(L,X);
  vec2 p=vec2(dot(r,X),dot(r,Y)); p.y+=p.x*p.x*.55; float f=step(0.,dot(r,L));
  vec2 q=abs(p)-vec2(.15,.055); float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.13;
  return f*(ss(.10,-.07,d)*.85+.15*ss(.35,-.1,d)); }
float spot(vec3 r,vec3 L,float k){ return pow(max(dot(r,L),0.),k); }
vec3 fin(vec3 c){ c=c*(1.+c*.10)/(1.+c*.24); return pow(clamp(c,0.,1.),vec3(1./2.2)); }
`;
const NOISE = `
float h31(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
`;
const RIND = `
uniform vec3 uRA,uRB; uniform float uSeed;
float stripe(vec3 d){ // しま。もとの球の座標で描くので、形といっしょに伸びる
  float a=atan(d.z,d.x)/6.28318, k=9.;
  float w=(n3(d*3.1+uSeed)-.5)*.62+(n3(d*8.5+uSeed)-.5)*.42+(n3(d*21.+uSeed)-.5)*.16;
  float f=abs(fract(a*k+w)-.5)*2.; float wd=.46+.14*n3(d*2.3+uSeed+9.);
  return ss(wd+.10,wd-.07,f)*ss(1.,.955,abs(d.y)); }
vec3 rind(vec3 d,out float s){ s=stripe(d); float m=n3(d*17.+uSeed);
  vec3 c=mix(uRB*(.90+.2*m),uRA*(.86+.3*m),s); return mix(c,uRB*1.12,ss(.93,.99,d.y)*.8); }
`;
/* ---- 背景：空・海・砂丘。砂から先は画面座標の書き割り ---- */
const BG_VS = `#version 300 es
precision highp float; layout(location=0) in vec2 a; out vec2 vU; void main(){ vU=a; gl_Position=vec4(a,.99999,1.); }`;
const BG_FS = HEAD + LIT + `
in vec2 vU; out vec4 O; uniform vec3 uFw,uRt,uUp; uniform sampler2D uNoise,uShade,uCloud,uDent; uniform vec4 uBall[8]; uniform vec3 uSeaA,uSeaB,uSand; uniform float uHorY,uCl,uRainK,uBow,uRt3; uniform vec3 uFlash; uniform vec4 uWave; // uWave=波先, ぬれた線, 雨のしめり, 波の強さ
void main(){
  vec3 rd=normalize(uFw+uRt*vU.x+uUp*vU.y); vec3 c;
  float y=vU.y; float t=-uEye.y/min(rd.y,-1e-4); vec3 p=uEye+rd*t;
  float crest=-6.1+.55*sin(p.x*.33+.7)+.22*sin(p.x*.9);
  if(rd.y<0.&&p.z>crest){
    vec2 u=p.xz; vec4 n1=texture(uNoise,u*.11), n2=texture(uNoise,u*.43+.3), n3_=texture(uNoise,u*1.9);
    float rp=sin((u.y*2.1+u.x*.55+n1.x*5.)*3.); float ripple=rp*.5+.5;
    c=uSand*(1.10+.10*n1.y+.05*(n3_.x-.5)); c*=mix(.955,1.03,ripple*ss(-9.,-1.,-abs(u.y+1.)+2.));
    c+=uSand*ss(.985,1.,n3_.z*n2.w*1.55)*.55;                       // 砂のきらめき
    vec2 q=(u-vec2(0.,-1.))/vec2(20.,14.)+.5; vec3 sh=vec3(0.);
    sh+=textureLod(uShade,q,1.).rgb*.30; for(int i=0;i<4;i++){ float a=float(i)*1.5708+.6; sh+=textureLod(uShade,q+vec2(cos(a),sin(a))*vec2(.009,.012),2.).rgb*.175; }
    float ao=1.; for(int i=0;i<8;i++){ float r=uBall[i].w; if(r>0.){ float d=length(u-uBall[i].xz)/r; ao*=1.-.50*ss(1.35,.35,d)*ss(2.1,.9,uBall[i].y/r); } }
    /* 砂のくぼみ：高さの絵から傾きを出し、太陽の側と影の側をつくる */
    vec2 e=vec2(.0019,.0027); float h0=texture(uDent,q).r, dx=texture(uDent,q+vec2(e.x,0.)).r-texture(uDent,q-vec2(e.x,0.)).r, dz=texture(uDent,q+vec2(0.,e.y)).r-texture(uDent,q-vec2(0.,e.y)).r;
    float sl=clamp(dx*1.9+dz*.95,-.40,.20); c*=1.+sl*1.35; c*=mix(vec3(1.),vec3(.76,.71,.80),ss(.49,.05,h0)*.80);
    c*=sh*1.5; c*=mix(vec3(.62,.60,.72),vec3(1.),ao);
    /* 波：うすい水が砂をすべる。引いたあとは、ぬれた色が残る */
    float zc=p.z-crest, wob=.22*sin(p.x*1.3+uT*.9)+.16*sin(p.x*2.9-uT*1.3)+(n1.x-.5)*1.1*min(1.,uWave.x*.4), k=uWave.x+wob-zc, wt=max(ss(-.15,.35,uWave.y+wob*.6-zc)*.9,uWave.z*(.75+.25*n1.y));
    c*=mix(vec3(1.),vec3(.80,.79,.82),wt); c=mix(c,uHor,wt*.07);
    if(k>0.){ float wv=texture(uNoise,u*.21+vec2(uT*.03,-uT*.05)).y+texture(uNoise,u*.37-vec2(uT*.04,uT*.02)).x; vec3 wc=mix(uSeaB,mix(uSeaB,uSeaA,.72),ss(.6,6.5,k))*mix(1.,.72+.28*sh.g*1.5,.8); c=mix(c,wc,.40+.46*ss(0.,2.6,k)); c+=uHor*ss(1.10,1.42,wv)*.17;
      float fo=ss(0.,.05,k)*ss(.42,.10,k)*(.55+.45*n2.x)+.45*ss(.62,.78,n2.y)*ss(.3,.6,k)*ss(1.7,.8,k); c=mix(c,vec3(.93,.97,.98)*mix(vec3(1.),uSunC,.5),fo*.85*(1.-.35*uNight)); }
    float ed=ss(crest,crest+1.6,p.z); c=mix(c*mix(vec3(1.),uSunC*.55,.5)*1.06,c,ed);
    c*=mix(1.,.90,ss(3.5,9.,length(u*vec2(.55,.9)-vec2(0.,1.2))));
    c+=uFlash*exp(-dot(u,u)*.03)*.5;
  } else {
    float hy=uHorY; float d=(hy-y);
    if(y<hy){ float z=.16/(d+.012); vec2 w=vec2(vU.x*z*.9,z*.55);           // 海
      float a=texture(uNoise,w*.16+vec2(uT*.006,uT*.012)).x, b=texture(uNoise,w*.41-vec2(uT*.011,uT*.004)).y;
      float k=ss(0.,.14,d); c=mix(uSeaB,uSeaA,k); c+=(a-.5)*.10+(b-.5)*.07;
      float gl=.7*ss(.72,1.02,a*.55+b*.55+.10*sin(uT*1.7+w.x*7.)); c+=gl*(uSunC*.5+uHor*.35)*(1.-.45*k);
      c=mix(uHor,c,ss(0.,.022,d));
    } else {
      float h=(y-hy); c=mix(uHor,uTop,ss(0.,.55,h));
      vec2 q=vec2(vU.x*.36+.5+uCl,(h)/.56); vec4 cl=texture(uCloud,q); float ca=cl.a*step(h,.55)*ss(0.,.02,h);
      vec3 cc=mix(mix(uHor,uTop,.45)*.94,mix(vec3(1.),uSunC,.35)*1.03,cl.r); cc*=mix(vec3(1.),vec3(.80,.82,.88),uRainK); if(uBow>.01){ /* 雨あがりの、うすいにじ（雲のうしろ） */
      vec2 b=vec2(vU.x*uRt3,(vU.y-.30)); float t=(length(b)-.52)/.085; vec3 rc=clamp(vec3(ss(.45,1.,t)+ss(.30,.0,t)*.55, ss(.10,.42,t)*ss(1.,.62,t), ss(.62,.25,t)),0.,1.); c=mix(c,c*.72+rc*.42,ss(0.,.18,t)*ss(1.,.82,t)*uBow*.55*ss(.56,.66,vU.y)); }
    c=mix(c,cc,ca*mix(.93,.38,uNight));
      if(uNight>.01){ vec2 g=vec2(vU.x*1.33,h)*26.; vec2 id=floor(g); float r=fract(sin(dot(id,vec2(12.9,78.2)))*43758.5); vec2 o=fract(g)-.5-vec2(fract(r*7.)-.5,fract(r*13.)-.5)*.6;
        c+=uNight*(1.-ca)*step(.62,r)*ss(.10,.0,length(o))*(.55+.45*sin(uT*2.+r*40.))*vec3(1.,.95,.8); }
    }
  }
  O=vec4(fin(c),1.);
}`;
/* ---- 雲を最初に1回だけ焼く ---- */
const CLOUD_FS = `#version 300 es
precision highp float; float ss(float a,float b,float x){ x=clamp((x-a)/(b-a),0.,1.); return x*x*(3.-2.*x); } in vec2 vU; out vec4 O; uniform sampler2D uNoise;
float n(vec2 p){ return texture(uNoise,p).x; }
float f(vec2 p){ return n(p)*.5+n(p*2.1+.3)*.27+n(p*4.3+.7)*.15+n(p*9.1)*.08; }
float dens(vec2 u){ // 入道雲：底が平らで、もこもこした玉の集まり（画面に貼ると横6.6:縦1）
  float d=-9.; for(int i=0;i<60;i++){ float k=float(i), c=floor(k/12.); vec4 r=fract(sin(vec4(k*12.9+1.,k*78.2,k*37.7,k*4.1))*43758.5); vec3 h=fract(sin(vec3(c*3.1+.4,c*7.7+.2,c*1.3+.9))*917.3);
    float big=c==1.||c==3.?1.:.52; float cx=(c+.5+(h.x-.5)*.45)*1.32; float a=(r.x-.5)*2.; float px=cx+a*.62*big*(.7+.3*h.y); float py=.05+r.y*r.y*.62*big*(1.-a*a*.8); float rad=(.075+.10*r.z)*(.45+.55*big)*(1.1-py*.5);
    vec2 q=vec2(u.x*6.6-px,u.y-py); q.x-=6.6*floor(q.x/6.6+.5); d=max(d,1.-length(q)/rad); }
  float n=(f(u*vec2(3.3,.5))-.5)*.75+(f(u*vec2(9.9,1.5)+.2)-.5)*.40; return min(d,(u.y-.035)*14.)+n; }
void main(){ vec2 u=vU*.5+.5; float d=dens(u); float a=ss(.02,.16,d)*ss(1.,.9,u.y)*ss(.0,.05,u.y);
  float l=clamp(.60+(dens(u)-dens(u+vec2(-.0065,.045)))*.55+u.y*.40,0.,1.); O=vec4(l,l,l,a); }`;
/* ---- 地面に落ちる影と、透けた色の光（真上から見た小さな絵に描いてぼかす） ---- */
const SHADE_VS = `#version 300 es
precision highp float; layout(location=0) in vec3 aP; uniform vec3 uSun; uniform mat4 uM;
void main(){ vec3 p=(uM*vec4(aP,1.)).xyz; p.y=max(p.y,0.); p-=uSun*(p.y/uSun.y); vec2 q=(p.xz-vec2(0.,-1.))/vec2(10.,7.); gl_Position=vec4(q,0.,1.); }`;
const SHADE_FS = `#version 300 es
precision mediump float; uniform vec3 uTint; out vec4 O; void main(){ O=vec4(uTint,1.); }`;
const BLOB_VS = `#version 300 es
precision highp float; layout(location=0) in vec2 a; layout(location=1) in vec4 iP; layout(location=3) in vec4 iC; uniform vec3 uSun; out vec2 vU; out vec4 vC;
void main(){ vU=a; vec3 p=iP.xyz; float h=max(p.y,0.); p-=uSun*(p.y/uSun.y); float s=iP.w*(1.25+h*.22); vC=vec4(iC.rgb,.50/(1.+h*.9)); vec2 q=(p.xz+a*s-vec2(0.,-1.))/vec2(10.,7.); gl_Position=vec4(q,0.,1.); }`;
const BLOB_FS = `#version 300 es
precision mediump float; float ss(float a,float b,float x){ x=clamp((x-a)/(b-a),0.,1.); return x*x*(3.-2.*x); } in vec2 vU; in vec4 vC; out vec4 O; void main(){ float k=ss(1.,.25,length(vU))*vC.a; O=vec4(mix(vec3(1.),vec3(.45,.46,.6)+vC.rgb*.35,k),1.); }`;
/* ---- 実 ---- */
const FRUIT_VS = HEAD + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aD;
uniform vec3 uC; uniform float uSwell,uSz; uniform vec4 uBall[8]; uniform int uMe;
out vec3 vP,vN,vD; out float vA;
void main(){ vec3 p=uC+(aP-uC)*(1.+uSwell); p.y=max(p.y,aP.y*.5); vP=p; vN=aN; vD=aD;
  float a=mix(.42,1.,ss(-.25,.9,p.y/uSz)); // 地面に近いほど暗い
  for(int i=0;i<8;i++){ if(i==uMe||uBall[i].w<=0.) continue; vec3 q=uBall[i].xyz-p; float d=length(q); float r=uBall[i].w; float w=max(0.,dot(aN,q/d)*.6+.4); a*=1.-.62*w*clamp(r*r/(d*d),0.,1.)*ss(3.2*r,r*.9,d); }
  vA=a; gl_Position=uVP*vec4(p,1.); }`;
const FRUIT_FS = HEAD + LIT + NOISE + RIND + `
in vec3 vP,vN,vD; in float vA; out vec4 O;
uniform vec3 uCol,uCol2; uniform float uG,uGlow,uCrack,uRain,uSz; uniform vec3 uCk,uC;
vec3 hue(float h){ return pow(clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.)*.86+.14,vec3(1.5)); }
float zig(float t,float s){ return (abs(fract(t*1.55+s*.61)-.5)-.25)*.34+(abs(fract(t*4.3+s*1.37)-.5)-.25)*.13; }
void main(){
  vec3 N=normalize(vN), V=normalize(uEye-vP), D=normalize(vD); float nv=clamp(dot(N,V),0.,1.);
  float st; vec3 base=rind(D,st);
  float nl=dot(N,uSun), wrap=clamp(nl*.62+.38,0.,1.);
  vec3 amb=mix(uGnd*.55,uAmb,N.y*.5+.5);
  vec3 c=base*(uSunC*wrap*.95+amb*.72)*vA;
  /* 中身の色が透ける。薄いところ・光が抜けるところほど明るい */
  float lv=mix(-1.02,1.22,ss(.20,1.,uG));                       // 果汁の高さ＝育ち具合。下から満ちてくる
  float tr=ss(.07,-.07,D.y+(n3(D*3.3+uSeed)-.5)*.34+.035*sin(uT*2.3+D.x*5.)-lv);
  float edge=ss(.16,.0,abs(D.y+(n3(D*3.3+uSeed)-.5)*.34+.035*sin(uT*2.3+D.x*5.)-lv+.05))*step(uG,.995)*step(.25,uG);
  float sw=n3(vD*1.7+vec3(0.,uT*.22,uT*.1)-V*.9);                      // 中でゆっくり動く濃淡
  vec3 core=uCol; if(uRain>.01){ float rr=length(cross(normalize(vP-uC),V)); core=mix(core,hue(rr*.62+sw*.42+vD.y*.12+uT*.05),uRain); }
  float thru=pow(clamp(dot(V,-normalize(uSun+N*.55)),0.,1.),1.6);
  float deep=pow(nv,1.25), low=ss(.9,-.5,dot(N,uSun));
  float lum=(.62+.50*deep+.42*low+.30*(sw-.5))*mix(.86,1.,vA)*mix(.92,1.06,uSunC.x*.8)+thru*.55+uGlow*(.22+.55*deep);
  vec3 inn=core*lum; inn+=core*core*lum*.35;                             // 光っても白くせず、色を濃くする
  /* 明るい帯だけがゼリーになって中身の色で光り、濃いしまは緑のまま残る（赤×緑の茶色をつくらない） */
  float k=tr*(1.-st)*mix(.60,.98,deep); c=mix(c,inn,k);
  vec3 gs=uRA*(1.25+.9*low+1.1*uGlow*deep); c=mix(c,gs*(uSunC*wrap*.6+amb*.6)*mix(.8,1.,vA)+uRB*uRA*.8*low,tr*st*.7);
  c+=mix(core,vec3(1.),.35)*edge*(1.-st)*.22;                            // 果汁の水面のきらめき
  /* ひび：触ったところから広がり、中の光がもれる */
  if(uCrack>.001){ float cd=clamp(dot(D,uCk),-1.,1.), rho=acos(cd); vec3 X=normalize(cross(vec3(.03,1.,.02),uCk)),Y=cross(uCk,X); vec2 q=vec2(dot(D,X),dot(D,Y)); q*=rho/max(length(q),1e-4); float tw=.45*sin(uSeed*5.); q=mat2(cos(tw),sin(tw),-sin(tw),cos(tw))*q;
    /* 太い1本が走り、そこから細い枝が分かれる（放射状にすると虫の脚に見える） */
    float o=zig(0.,uSeed), L=.25+uCrack*2.1, W=.010+.034*uCrack, best=(abs(q.x-zig(q.y,uSeed)+o)-W*ss(L,L*.3,abs(q.y)))*.8+max(abs(q.y)-L,0.);
    for(int i=0;i<5;i++){ float fi=float(i), sd=i%2==0?1.:-1., y0=(fi<2.5?1.:-1.)*(.16+.34*mod(fi,3.)), l=(uCrack*1.9-abs(y0)*1.1)*(.6+.4*sin(fi*2.7+uSeed)*sin(fi*2.7+uSeed)); if(l<=0.) continue;
      float t=(q.x-zig(y0,uSeed)+o)*sd, dy=q.y-y0-t*(.55+.3*sin(fi*4.1+uSeed))*sign(y0)-zig(t,fi*1.7+uSeed)*.8+zig(0.,fi*1.7+uSeed)*.8; best=min(best,length(vec2(max(max(-t,t-l),0.),dy*.8))-W*.62*ss(l,0.,t)); }
    float ln=ss(.014,-.006,best), ha=exp(-max(best,0.)*13.)*uCrack; c=mix(c,mix(core,vec3(1.,.98,.9),.62)*1.75,ln); c+=core*ha*.75; }
  /* つや */
  vec3 R=reflect(-V,N); float fr=.035+.965*pow(1.-nv,5.);
  c=mix(c,env(R)*1.05,min(fr*.85,.8)*mix(.5,1.,vA)); c+=(win(R)*.78+spot(R,uSun,240.)*.5)*mix(vec3(1.),uSunC,.4)*(1.-.5*uNight);
  c+=mix(uSunC*.4,uRB,tr)*pow(1.-nv,2.4)*max(N.y*.6+.3,0.)*.30;
  O=vec4(fin(c),1.);
}`;
/* ---- 割れた半分。cap=1 が断面で、aX=(半径比·cosφ, 半径比·sinφ) ---- */
const HALF_VS = HEAD + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aD; layout(location=3) in vec3 aX;
uniform mat4 uM; out vec3 vP,vN,vD,vX;
void main(){ vec4 p=uM*vec4(aP,1.); vP=p.xyz; vN=mat3(uM)*aN; vD=aD; vX=aX; gl_Position=uVP*p; }`;
const HALF_FS = HEAD + LIT + NOISE + RIND + `
in vec3 vP,vN,vD,vX; out vec4 O; uniform vec3 uCol; uniform float uRain,uLift; uniform vec3 uRing[12]; uniform int uNR; uniform sampler2D uNoise;
vec3 hue(float h){ return pow(clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.)*.86+.14,vec3(1.5)); }
vec3 flesh(float r){ vec3 c=uCol; if(uNR>0){ float f=clamp(r/.88,0.,.999)*float(uNR); int i=int(f); c=mix(uRing[i],uRing[min(i+1,uNR-1)],ss(.72,1.,fract(f))); } return mix(c,hue(r*1.05+.02),uRain); }
void main(){ vec3 N=normalize(vN), V=normalize(uEye-vP); vec3 c; float g=1.;
  if(vX.z<.5){ float st; c=rind(normalize(vD),st); }
  else { float r=length(vX.xy), a=atan(vX.y,vX.x); vec2 tq=vX.xy*.5+uSeed*.137; vec4 tA=texture(uNoise,tq*.55), tB=texture(uNoise,tq*1.7+.4); float e=(tA.x-.5)*.035;
    vec3 f=flesh(r+e); f*=.95+.10*tB.x; f+=ss(.62,.95,texture(uNoise,tq*.62+.1).y)*.055; f=mix(f,min(f*1.12+.05,vec3(1.)),ss(.55,0.,r));
    vec3 w=vec3(.93,1.,.80); c=mix(f,w,ss(.80,.885,r+e)); c=mix(c,uRB,ss(.915,.945,r)); c=mix(c,uRA,ss(.962,.985,r));
    N=normalize(N+vec3(tB.x-.5,texture(uNoise,tq*1.7+.77).x-.5,0.)*.12*step(r,.88));
    /* 種：つやのあるしずく形を輪に並べる */
    for(int j=0;j<2;j++){ float R=j==0?.60:.34, n=j==0?9.:5.; float k=a/6.28318*n+float(j)*.5+uSeed; float id=floor(k); float da=(fract(k)-.5)/n*6.28318; float jr=R+.05*sin(id*5.3+uSeed); vec2 q=vec2(sin(da)*r,cos(da)*r-jr); float wd=.030*(1.-.55*ss(-.05,.07,-q.y)); float d=length(q*vec2(1.,.52))-wd; float s=ss(.010,-.006,d); c=mix(c,vec3(.10,.045,.03),s*.93); g=mix(g,1.8,s); c=mix(c,f*.62,ss(.03,.0,abs(d))*.35*(1.-s)); }
  }
  float nl=clamp(dot(N,uSun)*.55+.45,0.,1.); vec3 amb=mix(uGnd*.6,uAmb,N.y*.5+.5); vec3 k=c*(uSunC*nl*.85+amb*.78); k=mix(k,c*(1.05+.1*uSunC),uLift*.6+.18*vX.z);
  vec3 R=reflect(-V,N); float nv=clamp(dot(N,V),0.,1.); float fr=.03+.97*pow(1.-nv,5.); k=mix(k,env(R),fr*mix(.6,.25,vX.z)); k+=(win(R)*mix(.45,.10,vX.z)+spot(R,uSun,60.)*.4)*g*(1.-.4*uNight);
  O=vec4(fin(k),1.); }`;
/* ---- グミ（インスタンス） ---- */
const GUM_VS = HEAD + `
layout(location=0) in vec3 aP; layout(location=2) in vec3 aN; layout(location=1) in vec4 iP; layout(location=3) in vec4 iC; layout(location=4) in vec4 iQ;
out vec3 vP,vN,vC,vL;
vec3 rot(vec4 q,vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
void main(){ vec3 p=rot(iQ,aP), n=rot(iQ,aN); float s=iC.w; vec3 k=vec3(1.-s*.5,1.+s,1.-s*.5); p*=k; n=normalize(n/k); vL=p; vP=iP.xyz+p*iP.w; vN=n; vC=iC.rgb; gl_Position=uVP*vec4(vP,1.); }`;
const GUM_FS = HEAD + LIT + `
in vec3 vP,vN,vC,vL; out vec4 O;
void main(){ vec3 N=normalize(vN),V=normalize(uEye-vP); float nv=clamp(dot(N,V),0.,1.); float w=clamp(dot(N,uSun)*.5+.5,0.,1.);
  float thru=pow(clamp(dot(V,-normalize(uSun+N*.5)),0.,1.),1.5), low=ss(.7,-.8,dot(N,uSun));
  vec3 c=vC*(uSunC*w*.52+uAmb*.45+.16)+vC*vC*low*.55+vC*thru*.6; c*=.80+.35*nv; c*=mix(.72,1.,ss(-.1,.35,vP.y));
  vec3 R=reflect(-V,N); float fr=.04+.96*pow(1.-nv,5.); c=mix(c,env(R),fr*.65); c+=win(R)*.55+spot(R,uSun,70.)*.8; O=vec4(fin(c),1.); }`;
/* ---- 葉・つる・ひまわり（頂点色） ---- */
const LEAF_VS = HEAD + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC; layout(location=3) in vec4 aB; // aB=根元xyz, ゆれやすさ
uniform vec4 uBall[8]; uniform vec4 uGust; out vec3 vP,vN,vC; out float vA;
void main(){ vec3 p=aP; float k=aB.w; float ph=aB.x*1.7+aB.z*2.3; float sw=sin(uT*1.6+ph)+.5*sin(uT*2.7+ph*2.); p.x+=sw*.035*k; p.y+=cos(uT*1.3+ph)*.02*k;
  vec2 gd=aB.xz-uGust.xy; float gr=length(gd); float gk=(gr-uGust.w)*.9, gu=uGust.z*exp(-gk*gk); p.xz+=gd/(gr+.1)*gu*k*.8; p.y+=gu*k*.7*sin(gr*5.+uT*22.);
  float a=1.; for(int i=0;i<8;i++){ float r=uBall[i].w; if(r<=0.) continue; vec3 d=p-uBall[i].xyz; float l=length(d); float R=r*1.06; if(l<R){ vec3 e=normalize(vec3(d.x,max(d.y,.0)*.4,d.z)); p.xz+=(d.xz/(length(d.xz)+.001))*(R-l)*1.1*min(1.,k*2.+.25); } a*=1.-.45*ss(1.7*r,.9*r,l); }
  vP=p; vN=aN; vC=aC.rgb; vA=a; gl_Position=uVP*vec4(p,1.); }`;
const LEAF_FS = HEAD + LIT + `
in vec3 vP,vN,vC; in float vA; out vec4 O;
void main(){ vec3 V=normalize(uEye-vP), N=normalize(vN); if(dot(N,V)<0.) N=-N; float w=clamp(dot(N,uSun)*.6+.4,0.,1.); float th=clamp(-dot(N,uSun)*.8+.2,0.,1.);
  vec3 c=vC*(uSunC*w+uAmb*.62)+vC*vec3(1.1,1.2,.4)*th*.5*uSunC; c*=mix(.55,1.,vA); vec3 R=reflect(-V,N); c+=(spot(R,uSun,14.)*.10+win(R)*.05)*uSunC; O=vec4(fin(c),1.); }`;
const SOLID_VS = HEAD + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC; uniform mat4 uM; uniform vec3 uSp,uPet; out vec3 vP,vN,vC; out float vA;
void main(){ vec3 p=aP,n=aN; if(aC.w>.5){ float s=sin(uSp.x),c=cos(uSp.x); vec2 q=p.xy-vec2(0.,1.); p.xy=mat2(c,s,-s,c)*q*uSp.y+vec2(0.,1.); n.xy=mat2(c,s,-s,c)*n.xy; } vec4 w=uM*vec4(p,1.); vP=w.xyz; vN=normalize(mat3(uM)*n); vC=aC.w>1.5?uPet*aC.r:aC.rgb; vA=1.; gl_Position=uVP*w; }`;
/* ---- 光・しずく・きらきら ---- */
const PART_VS = HEAD + `
layout(location=0) in vec2 a; layout(location=1) in vec4 iP; layout(location=3) in vec4 iC; layout(location=4) in vec4 iK; // iK=種類,回転,加算度,縦横
uniform vec3 uRt,uUp; out vec2 vU; out vec4 vC; flat out vec2 vK;
void main(){ vU=a; vC=iC; vK=iK.xz; float c=cos(iK.y),s=sin(iK.y); vec2 q=mat2(c,s,-s,c)*(a*vec2(1.,iK.w))*iP.w; vec3 p=iP.xyz+normalize(uRt)*q.x+normalize(uUp)*q.y; gl_Position=uVP*vec4(p,1.); }`;
const PART_FS = `#version 300 es
precision highp float; float ss(float a,float b,float x){ x=clamp((x-a)/(b-a),0.,1.); return x*x*(3.-2.*x); } in vec2 vU; in vec4 vC; flat in vec2 vK; out vec4 O;
void main(){ float r=length(vU), a; vec3 c=vC.rgb; int k=int(vK.x+.5);
  if(k==0) a=pow(max(0.,1.-r),2.);                                                        // 光
  else if(k==1){ a=ss(1.,.86,r); c=mix(c,vec3(1.),ss(.42,.0,length(vU-vec2(-.32,.38)))*.9+pow(r,5.)*.25); }  // しずく
  else if(k==2){ vec2 q=abs(vU); a=ss(.0,1.,max(0.,1.-r)*.16/(q.x*q.y*6.+.05)); }  // きらきら
  else if(k==3) a=ss(.16,.0,abs(r-.80))*(1.-ss(.9,1.,r));                  // 輪
  else if(k==5) a=ss(1.,.2,abs(vU.x))*ss(1.,.3,abs(vU.y));                 // 雨
  else { a=ss(1.,.9,r); c*=.85+.3*vU.y; }                                          // 花びら
  a*=vC.a; O=vec4(c*a,a*(1.-vK.y)); }`;
/* ---- 砂の高さの絵に、くぼみを押す（.5=平ら、0=深い、1=ふち） ---- */
const STAMP_VS = `#version 300 es
precision highp float; layout(location=0) in vec2 a; out vec2 vU; uniform vec4 uAt; void main(){ vU=a; gl_Position=vec4(((uAt.xy+a*uAt.zw)-vec2(0.,-1.))/vec2(10.,7.),0.,1.); }`;
const STAMP_FS = `#version 300 es
precision highp float; float ss(float a,float b,float x){ x=clamp((x-a)/(b-a),0.,1.); return x*x*(3.-2.*x); } in vec2 vU; out vec4 O; uniform vec2 uD; uniform sampler2D uNoise; uniform vec4 uAt;
void main(){ if(uD.y>1.5){ float r=length(vU), n=texture(uNoise,(uAt.xy+vU*uAt.zw)*1.3).y-.5; O=vec4(vec3(.5-uD.x*.5*ss(1.,.25,r+n*.12)),1.); return; } if(uD.y>.5){ float w=(texture(uNoise,vec2(uAt.x+vU.x*.4,.3)).x-.5)*.10; float a=uD.x*ss(1.,.9,vU.y+w); O=vec4(vec3(.5*a),a); return; }
  float n=texture(uNoise,(uAt.xy+vU*uAt.zw)*.6).y-.5, r=length(vU)*(1.+n*.16), a=uD.x*ss(.78,.18,r), b=uD.x*.42*ss(.62,.80,r)*ss(1.,.84,r); O=vec4(vec3(b),a+b); }`;
root.SHD = { STAMP_VS, STAMP_FS, BG_VS, BG_FS, CLOUD_FS, SHADE_VS, SHADE_FS, BLOB_VS, BLOB_FS, FRUIT_VS, FRUIT_FS, HALF_VS, HALF_FS, GUM_VS, GUM_FS, LEAF_VS, LEAF_FS, SOLID_VS, PART_VS, PART_FS };
})(window);
