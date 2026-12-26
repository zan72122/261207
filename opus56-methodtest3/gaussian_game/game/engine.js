// 描画器：ガウスの温室（WebGL2）＋床・ガラス・庭の面＋姫などのメッシュを、一枚の絵に合わせる
'use strict';
const GLSL_COM=`
precision highp float; precision highp int; precision highp usampler2D; precision highp sampler2DArray; precision highp sampler2D; precision highp sampler3D;
uniform sampler2DArray ENV; uniform vec3 sunD,sunC0; uniform float time,sunK; uniform vec4 mood; // mood = 環境光の倍率 rgb、晴れ間 0..1
const float PI=3.14159265;
vec2 oct(vec3 d){d/=abs(d.x)+abs(d.y)+abs(d.z); vec2 p=d.xz; if(d.y<0.)p=(1.-abs(p.yx))*vec2(p.x>=0.?1.:-1.,p.y>=0.?1.:-1.); return p*.5+.5;}
vec3 env(vec3 d,float r){float l=clamp(r,0.,1.)*4.;float a=floor(l);vec2 u=oct(d)*(126./128.)+1./128.;
  return mix(textureLod(ENV,vec3(u,a),0.).rgb,textureLod(ENV,vec3(u,min(a+1.,4.)),0.).rgb,l-a)*mood.rgb;}
float D_ggx(float nh,float a){float a2=a*a;float d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d);}
vec3 hazeC(vec3 dv){float g=pow(max(dot(dv,sunD),0.),3.); return mix(vec3(.50,.66,.74),vec3(1.25,1.02,.70),clamp(.18+g*sunK,0.,1.))*(.62+.9*g*sunK)*mood.rgb;}
vec3 hueRot(vec3 c,float a){vec3 l=mat3(.4122214708,.2119034982,.0883024619,.5363325363,.6806995451,.2817188376,.0514459929,.1073969566,.6299787005)*c;l=pow(max(l,0.),vec3(1./3.));
 vec3 L=mat3(.2104542553,1.9779984951,.0259040371,.7936177850,-2.4285922050,.7827717662,-.0040720468,.4505937099,-.8086757660)*l; float s=sin(a),q=cos(a);vec2 b=vec2(L.y*q-L.z*s,L.y*s+L.z*q);float m=length(b);float h=atan(b.y,b.x);float mx=.150*max(L.x,.25);
 mx*=1.-.42*exp(-pow((mod(h-1.95+3.14159,6.2831853)-3.14159)/.55,2.))-.35*exp(-pow((mod(h-3.0+3.14159,6.2831853)-3.14159)/.6,2.)); b*=min(1.,mx/max(m,1e-4)); l=mat3(1.,1.,1.,.3963377774,-.1055613458,-.0894841775,.2158037573,-.0638541728,-1.2914855480)*vec3(L.x,b);l=l*l*l;
 return max(mat3(4.0767416621,-1.2684380046,-.0041960863,-3.3077115913,2.6097574011,-.7034186147,.2309699292,-.3413193965,1.7076147010)*l,0.);}
`;
const VS=`#version 300 es
${GLSL_COM}
layout(location=0) in vec2 corner; layout(location=1) in uint aIdx;
uniform usampler2D T; uniform sampler2D OBJ;
uniform mat4 V; uniform vec4 P; uniform vec2 VP; uniform vec3 eye;
uniform float pxVar, motion, haze, shaftK, mirB; uniform vec4 calm; // calm = 姫の近くで草をよける
uniform vec4 seeA, seeB; // 姫の頭上と裾（目から見た傾き x,y と奥行き）、w は「目のすぐ前」とみなす距離
flat out vec4 vC; flat out vec3 vT; out vec2 vQ;
const float R2=7.3;
vec3 e5(uint c){float e=exp2(float(c>>27)-24.);return vec3(float(c&511u),float((c>>9)&511u),float((c>>18)&511u))*e;}
vec4 quat(uint q){uint m=q&3u; vec3 v=(vec3(float((q>>2)&127u),float((q>>9)&127u),float((q>>16)&127u))/127.*2.-1.)*0.70710678;
  float w=sqrt(max(0.,1.-dot(v,v))); return m==0u?vec4(w,v):m==1u?vec4(v.x,w,v.yz):m==2u?vec4(v.xy,w,v.z):vec4(v,w);}
mat3 rot(vec4 q){float x=q.x,y=q.y,z=q.z,w=q.w;
  return mat3(1.-2.*(y*y+z*z),2.*(x*y+z*w),2.*(x*z-y*w), 2.*(x*y-z*w),1.-2.*(x*x+z*z),2.*(y*z+x*w), 2.*(x*z+y*w),2.*(y*z-x*w),1.-2.*(x*x+y*y));}
vec3 sway(vec3 p,uint g,float w,float tt){if(g==0u||w==0.)return vec3(0);
  if(g==1u){float a=tt*.9+p.x*1.7+p.z*1.3; return vec3(sin(a)+.4*sin(a*2.3+1.),.25*sin(a*1.4),cos(a*.8+.5))*w*w*.022;}
  if(g==2u){float a=tt*1.15+p.y*3.2; return vec3(sin(a)*.8+.35*sin(a*2.1+p.x*9.),0.,cos(a*.83+1.))*w*w*.020;}
  return vec3(0);}
float back(float t){t=clamp(t,0.,1.);float u=t-1.;return 1.+2.4*u*u*u+1.4*u*u;} // 少し行き過ぎて戻る
void main(){ vec3 sunC=sunC0*2.2*sunK;
  uint id=aIdx&0x1fffffu; float fw=float((aIdx>>21)&15u)/15.;
  ivec2 uv=ivec2(int(id&2047u)*2,int(id>>11)); uvec4 a=texelFetch(T,uv,0),b=texelFetch(T,uv+ivec2(1,0),0);
  gl_Position=vec4(0,0,2,1); vC=vec4(0); vT=vec3(0); vQ=vec2(0);
  vec3 p=uintBitsToFloat(a.xyz); mat3 R=rot(quat(a.w));
  vec3 s=exp(vec3(float(b.y&255u),float((b.y>>8)&255u),float((b.y>>16)&255u))*(13./255.)-11.5);
  float tau=exp(float(b.y>>24)*(9.2/255.)-6.0);
  uint w=b.z; uint mt=w&7u; bool thin=((w>>3)&1u)==1u; float sv=float((w>>4)&15u)/15.,sp=float((w>>8)&31u)/31.,ro=float((w>>13)&31u)/31.; float swW=float((w>>18)&31u)/31.; uint swG=(w>>23)&7u; float ph=float((w>>26)&31u)/31.;
  uint ob=(a.w>>23)|((w>>31)<<9);
  vec3 cA=e5(b.x),cB=e5(b.w); float glow=0.;
  if(ob>0u){ vec4 o0=texelFetch(OBJ,ivec2(0,int(ob)),0),o1=texelFetch(OBJ,ivec2(1,int(ob)),0),o2=texelFetch(OBJ,ivec2(2,int(ob)),0),o3=texelFetch(OBJ,ivec2(3,int(ob)),0),o4=texelFetch(OBJ,ivec2(4,int(ob)),0);
    int ty=int(o0.w+.5); vec3 q=p-o0.xyz; float r=o1.w;
    if(ty<=2){ // 草と土：注いだ所から、うるおいの輪が広がる
      float wet=mix(o3.x,o3.y,smoothstep(o3.z,o3.z-.55,distance(p.xz,o4.xy))); float dry=1.-wet; float front=exp(-pow((distance(p.xz,o4.xy)-o3.z+.2)/.22,2.))*o3.w;
      if(ty==1){ p.y-=dry*ph*ph*.085; p.xz+=(R[2].xz*.05+vec2(-.02*sign(p.x),0.))*dry*ph; p.y+=front*.018*ph; s*=1.+front*.06;
        vec3 l=vec3(dot(cA,vec3(.25,.6,.15))),m=vec3(dot(cB,vec3(.25,.6,.15))); cA=mix(cA,l*vec3(1.16,.98,.52),dry*.62)*(1.-.10*dry); cB=mix(cB,m*vec3(1.16,.98,.52),dry*.62)*(1.-.10*dry); sp*=1.-.75*dry; }
      else { cA=mix(cA*(1.-.10*wet),cA*vec3(1.75,1.52,1.30)+.012,dry); cB=cA; sp=mix(sp,.02,dry); }
    } else if(ty>=3&&ty<=8){ // 花：つぼみ → 開く
      float o=o3.x,bn=o3.y; vec3 ax=o1.xyz; float lo; float gl0=.45+1.2*dot(cA,vec3(.3,.55,.15)); if(o3.z!=0.&&o>.12){cA=hueRot(cA,o3.z);cB=hueRot(cB,o3.z);}
      vec3 green=mix(vec3(.10,.19,.055),vec3(.17,.27,.085),clamp(dot(R[2],ax)*.5+.5,0.,1.))*gl0;
      if(ty==3){ lo=clamp((o-ph*.55)/.45,0.,1.); float k=mix(.34,1.,back(lo))*(1.+.10*bn); p=o0.xyz+q*k; s*=mix(.42,1.,lo); cA=mix(green*1.25,cA,smoothstep(.12,.75,lo)); cB=mix(green*1.25,cB,smoothstep(.12,.75,lo)); }
      else if(ty==5||ty==8){ lo=o; float h=dot(q,ax); vec3 rd=q-ax*h; float k=mix(ty==5?.20:.16,1.,back(lo))*(1.+.10*bn); float hh=mix(ty==5?.80:.62,1.,smoothstep(0.,.8,lo)); if(ty==8)h+=length(rd)*.55*(1.-smoothstep(0.,.9,lo)); p=o0.xyz+ax*h*hh+rd*k; s*=mix(.55,1.,lo); float g=smoothstep(.08,.7,lo); cA=mix(green*1.3,cA,g);cB=mix(green*1.3,cB,g); }
      else if(ty==4){ lo=clamp((o-ph*.70)/.30,0.,1.); vec3 c0=o0.xyz+ax*dot(q,ax); float k=mix(.22,1.,back(lo))*(1.+.10*bn); p=c0+(p-c0)*k; s*=mix(.40,1.,lo); float g=smoothstep(.1,.7,lo); cA=mix(green,cA,g);cB=mix(green,cB,g); }
      else if(ty==6){ lo=o; float k=mix(.30,1.,back(lo))*(1.+.10*bn); p=o0.xyz+q*k; s*=mix(.42,1.,lo); float g=smoothstep(.1,.7,lo); cA=mix(green*1.2,cA,g);cB=mix(green*1.2,cB,g); }
      else { lo=clamp((o-ph*.45)/.55,0.,1.); float h=dot(q,ax); vec3 rd=q-ax*h; p=o0.xyz+ax*h*mix(.42,1.,smoothstep(0.,1.,o))+rd*mix(.30,1.,back(lo))*(1.+.12*bn); s*=mix(.45,1.,lo); float g=smoothstep(.1,.7,lo); cA=mix(green*1.15,cA,g);cB=mix(green*1.15,cB,g); }
      p+=ax*(bn*.012);
    } else if(ty==9){ p.x+=sin(time*.9+o0.x*9.)*.006*ph; p.y+=o3.y*.010*ph*sin(time*9.); }
  }
  { vec2 d=p.xz-calm.xy; float l=length(d); if(l<calm.w&&p.y<1.2&&swG==1u)p.xz+=d/max(l,.02)*(calm.w-l)*.35*swW; }
  p+=sway(p,swG,swW,time)*motion;
  vec3 pc=(V*vec4(p,1.)).xyz; float z=-pc.z; if(z<P.z)return;
  // 姫を隠す手前の草木と、目のすぐ前の草木は透かす（縁石と壁は残す）
  float see=1.;
  if(seeA.z>0.&&mt!=6u&&mt!=4u&&(swG>0u||p.y>.40)){ float ds=length(pc); see=smoothstep(seeA.w*.42,seeA.w,ds);
    vec2 q=pc.xy/z,ab=seeB.xy-seeA.xy; float h=clamp(dot(q-seeA.xy,ab)/max(dot(ab,ab),1e-4),0.,1.),D=mix(seeA.z,seeB.z,h); float r=mix(.30,.64,smoothstep(.12,1.,h))/D;
    see*=mix(1.,smoothstep(r,r*1.45,length(q-seeA.xy-ab*h)),smoothstep(D-.42,D-.85,z)); if(see<.02)return; see*=see*see; }
  vec3 v=normalize(eye-p); float smin=min(s.x,min(s.y,s.z));
  vec3 n=R[2]; float nv=dot(n,v); vec3 c=mt==2u?cA:mix(cB,cA,smoothstep(-.12,.12,nv)); vec3 nn=nv<0.?-n:n; float anv=abs(nv);
  c*=mix(mood.rgb,vec3(1.04,1.,.93)*sunK,sv*.68);
  vec3 l=(transpose(R)*v)/s; float te=tau*min(1./(smin*length(l)),8.);
  float kind=0.;
  if(mt==1u){ float a2=max(ro*ro,.02); vec3 r=reflect(-v,nn); float F=.04+.96*pow(1.-anv,5.); c+=env(r,ro)*F*sp*1.2; vec3 h=normalize(v+sunD); float nl=max(dot(nn,sunD),0.),nh=max(dot(nn,h),0.);
    c+=sunC*sv*sp*min(D_ggx(nh,a2)*.25*F*nl/max(anv,.15),6.); }
  else if(mt==4u){ kind=2.; c=cA*(.55+.30*sunC*max(sv,.35))*1.15; }
  else if(mt==6u){ kind=1.; float g=.72,cs=dot(-v,sunD); c*=((1.-g*g)/pow(1.+g*g-2.*g*cs,1.5)*.25+.12)*shaftK; }
  if(mt!=6u){ vec3 dv=-v; float ds=distance(p,eye),hz=1.-exp(-max(ds-1.2,0.)*haze); c=mix(c,hazeC(dv),hz); }
  mat3 W=mat3(V); mat3 C=W*mat3(R[0]*s.x,R[1]*s.y,R[2]*s.z); float iz=1./z; vec2 f=P.xy*iz;
  vec3 j0=vec3(f.x,0.,f.x*pc.x*iz), j1=vec3(0.,f.y,f.y*pc.y*iz); vec3 r0=j0*C, r1=j1*C;
  float A=dot(r0,r0),B=dot(r0,r1),D=dot(r1,r1); float d0=max(A*D-B*B,1e-7);
  A+=pxVar; D+=pxVar; if(mirB>0.){float h=max(p.y,0.)*mirB*f.y;D+=h*h;A+=h*h*.08;}
  float det=A*D-B*B; float ar=sqrt(d0/det); float cap=thin?1.4:9.; te=min(te,cap/(1.-ar+.02))*ar*fw*see; if(te<.003)return;
  // 裾の短い核 (1-r²/7.3)³ を使う：四角の面積がガウスの 6 割で済む。覆いの量が合うよう少しだけ太らせる
  float tr=.5*(A+D),di=sqrt(max(.25*(A-D)*(A-D)+B*B,0.)); float l1=tr+di,l2=max(tr-di,.02);
  vec2 e1=abs(B)>1e-6?normalize(vec2(B,l1-A)):(A>=D?vec2(1,0):vec2(0,1)); vec2 e2=vec2(-e1.y,e1.x);
  float gr=1.07; float x=.006/te; float ext=sqrt(max(R2*(1.-pow(min(x,.9),1./3.)),.2)); // 見えない縁は描かない
  float m1=min(sqrt(l1)*ext*gr,1400.),m2=min(sqrt(l2)*ext*gr,1400.);
  vec2 ctr=vec2(P.x*pc.x*iz,P.y*pc.y*iz); if(any(greaterThan(abs(ctr),VP*.5+vec2(m1))))return;
  vec2 o=corner.x*m1*e1+corner.y*m2*e2; const float F0=60.; gl_Position=vec4((ctr+o)/(VP*.5),(F0+P.z)/(F0-P.z)-2.*F0*P.z/((F0-P.z)*z),1.);
  vQ=(kind>1.5?o/max(m1,1e-3)*1.02:corner*ext); vC=vec4(c,kind); vT=vec3(te,1./R2,sv);
}`;
const FS=`#version 300 es
precision highp float; flat in vec4 vC; flat in vec3 vT; in vec2 vQ; out vec4 o; uniform vec3 sunV; uniform vec3 sunL;
void main(){ float r2=dot(vQ,vQ);
 if(vC.w>1.5){ // 露：小さな球レンズ。光の来る側が暗く、反対側に集まって明るい。芯に一点の照り
   float q=1.-r2; if(q<=0.){o=vec4(0);return;} vec3 n=vec3(vQ,sqrt(q)); float d=dot(n.xy,normalize(sunV.xy+vec2(1e-4))); vec3 c=vC.rgb*mix(1.45,.42,smoothstep(-.8,.75,d))*(1.-.35*smoothstep(.55,1.,r2)); c+=mix(vec3(.30,.38,.42),vec3(.8),n.y*.5+.5)*.35*pow(1.-n.z,2.);
   vec3 h=normalize(sunV+vec3(0,0,1)); c+=sunL*smoothstep(.965,.992,dot(n,h))*(.35+.65*vT.z)*1.6; float a=smoothstep(0.,.25,q)*min(vT.x,1.); o=vec4(c*a,a); return; }
 float g=max(1.-r2*vT.y,0.); float t=vT.x*g*g*g; if(vC.w>.5){o=vec4(vC.rgb*t,0.);return;} float a=1.-exp(-t); o=vec4(vC.rgb*a,a);}`;
const QV=`#version 300 es
layout(location=0) in vec2 corner; out vec2 u; void main(){u=corner*.5+.5;gl_Position=vec4(corner,0,1);}`;
// ---- 空と庭 ----
const NOISE=`float hs(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z)*2.-1.;}
float fbm(vec3 p,int o,float g){float s=0.,a=1.,n=0.;for(int i=0;i<o;i++){s+=a*vn(p);n+=a;a*=g;p=p*2.03+17.3;}return s/n;}
`;
const OKL=`vec3 lch(float L,float C,float h){h*=.01745329;float a=C*cos(h),b=C*sin(h);float l=L+.3963377774*a+.2158037573*b,m=L-.1055613458*a-.0638541728*b,s=L-.0894841775*a-1.2914855480*b;l*=l*l;m*=m*m;s*=s*s;return max(vec3(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.7076147010*s),0.);}
`;
const SKYF=`#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform vec3 sunD; uniform float cloud;
${NOISE}${OKL}
void main(){vec2 p=(u*(514./512.)-1./512.)*2.-1.; vec3 d=vec3(p.x,1.-abs(p.x)-abs(p.y),p.y); if(d.y<0.){vec2 q=(1.-abs(d.zx))*vec2(d.x>=0.?1.:-1.,d.z>=0.?1.:-1.);d.xz=q;} d=normalize(d); d.y=max(d.y,-.02);
 float up=d.y,s=max(dot(d,sunD),0.);vec3 zen=mix(lch(.55,.145,252.),lch(.62,.135,248.),cloud),mid=mix(lch(.70,.115,246.),lch(.81,.090,234.),cloud),hor=lch(.95,.040,85.),opp=lch(.80,.050,285.);
 float az=.5+.5*dot(normalize(vec3(d.x,0,d.z)+1e-5),normalize(vec3(sunD.x,0,sunD.z)));vec3 h=mix(opp,hor,smoothstep(.15,.9,az)),c=mix(h,mid,smoothstep(0.,.32,up));c=mix(c,zen,smoothstep(.25,.95,up));
 vec3 q=d/(max(up,0.)+.35);float n=fbm(vec3(q.x*1.25+3.1,q.z*1.25,.3),6,.55)*.5+.5;float cl=smoothstep(.60-.41*cloud,.82-.34*cloud,n)*smoothstep(-.02,.12,up);
 float th=smoothstep(.55-.15*cloud,.9,n);vec3 cw=mix(lch(.965,.022,80.),lch(.70,.060,282.),th*.70);cw=mix(cw,lch(.97,.05,78.),pow(s,6.)*.8*(1.-.5*cloud));
 vec3 r=mix(c*1.05,cw*1.35*(1.-.22*cloud),cl*(.85+.1*cloud));r+=lch(.95,.07,78.)*(pow(s,8.)*.9+pow(s,90.)*5.)*(1.-.62*cloud); o=vec4(r,1);}`;
const BOW=`vec4 rainbow(vec3 d){ vec3 ax=normalize(vec3(.13,-.035,-1.)); float a=acos(clamp(dot(d,ax),-1.,1.)); float x=(a-.545)/.088; if(x<-.35||x>1.35)return vec4(0); float h=x<.25?mix(306.,250.,smoothstep(-.1,.25,x)):x<.5?mix(250.,155.,(x-.25)*4.):x<.72?mix(155.,95.,(x-.5)/.22):mix(95.,22.,smoothstep(.72,1.05,x)); float w=smoothstep(-.28,.12,x)*smoothstep(1.28,.92,x); vec3 c=lch(.85,.115,h)*1.22; float a1=w*smoothstep(-.02,.16,d.y); 
 return vec4(c,a1); }
`;
const OUTS=`uniform sampler2D SKY0,SKY1,TREES,HEDL,HEDR;
vec3 dec(vec4 t){return t.rgb*t.rgb*3.;}
vec3 outside(vec3 ro,vec3 rd){ // 手前から：生け垣 → 芝 → 木立 → 空
 vec3 acc=vec3(0);float T=1.; if(abs(rd.x)>1e-4){float t=((rd.x>0.?6.2:-6.2)-ro.x)/rd.x;vec3 p=ro+rd*t;if(p.z>-13.&&p.z<10.&&p.y>-.12&&p.y<1.35){vec2 h=vec2((p.z+13.)/23.,(p.y+.12)/1.47);vec4 s=rd.x>0.?texture(HEDR,h):texture(HEDL,h);acc+=dec(s);T*=1.-s.a;}}
 if(rd.y<-1e-3){float t=(-.12-ro.y)/rd.y;vec3 p=ro+rd*t;float r=length(p.xz); if(r<15.){float n=fbm(vec3(p.xz*2.7,1.),4,.6),m=vn(vec3(p.xz*26.,5.));vec3 g=mix(vec3(.050,.115,.030),vec3(.185,.265,.075),clamp(.5+.55*n+.22*m,0.,1.))*(.9+.5*sunK*smoothstep(-.3,.4,n));return acc+T*g*mood.rgb*1.05;}}
 float a=dot(rd.xz,rd.xz),b=dot(ro.xz,rd.xz),c=dot(ro.xz,ro.xz)-225.;float t=(-b+sqrt(max(b*b-a*c,0.)))/max(a,1e-5);vec3 p=ro+rd*t;vec2 w=vec2(atan(p.x,-p.z)/6.2831853+.5,(p.y+.12)/8.12);
 if(w.y<1.){vec4 s=textureLod(TREES,vec2(w.x,max(w.y,.004)),0.);acc+=T*dec(s)*mix(mood.rgb,vec3(1),.3)*(.72+.35*sunK);T*=1.-s.a;}
 vec2 k=oct(vec3(rd.x,max(rd.y,-.01),rd.z));k=k*(510./512.)+1./512.; vec3 sk=mix(texture(SKY0,k).rgb,texture(SKY1,k).rgb,clamp(mood.a,0.,1.));  return acc+T*sk;}
`;
const BGF=`#version 300 es
${GLSL_COM}${NOISE}${OKL}${OUTS}
in vec2 u; out vec4 o; uniform mat4 V; uniform vec4 P; uniform vec2 VP; uniform vec3 eye; uniform float rain;
void main(){vec2 q=(u-.5)*VP;vec3 d=normalize(transpose(mat3(V))*vec3(q/P.xy,-1.)); vec3 c=outside(eye,d);if(rain>0.){vec3 g=vec3(dot(c,vec3(.25,.6,.15)));c=mix(c,mix(c,g,.35)*vec3(.38,.46,.54),rain);}o=vec4(c,1.);}`;
const GLV=`#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec2 uv; layout(location=2) in vec4 at; layout(location=3) in vec3 tl; uniform mat4 V; uniform vec4 P; uniform vec2 VP; out vec3 w; out vec2 q; flat out vec4 A; flat out vec3 tilt;
void main(){w=p;q=uv;A=at;tilt=tl;vec3 c=(V*vec4(p,1)).xyz;const float F0=60.;gl_Position=vec4(c.xy*P.xy/(VP*.5),-c.z*(F0+P.z)/(F0-P.z)-2.*F0*P.z/(F0-P.z),-c.z);}`;
const GLF=`#version 300 es
${GLSL_COM}
in vec3 w; in vec2 q; flat in vec4 A; flat in vec3 tilt; out vec4 o; uniform sampler2D FILM,DROPS; uniform vec3 eye; uniform float bow,rain;
${OKL}${BOW}
float h1(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
// 通り雨：外を落ちる筋（方位と高さで三つの奥行き）、ガラスを打つ粒の輪、つたって流れる水
float rainOut(vec3 d){float ph=atan(d.x,d.z),el=asin(clamp(d.y,-1.,1.)),m=0.;for(int i=0;i<3;i++){float k=float(i),n=34.+22.*k;float x=ph*n+el*(3.+k)*1.7+k*7.3;float id=floor(x),r=h1(vec2(id,k*19.+3.));float y=el*(3.2+.8*k)+time*(3.6-.7*k)*(.85+.3*r)+r*9.;float cy=floor(y),r2=h1(vec2(id*1.7+k,cy)),fy=fract(y),fx=fract(x)-.5+.3*(r2-.5);float w=max(fwidth(x),.05);m+=smoothstep(.09+w,.02,abs(fx))*smoothstep(0.,.25,fy)*smoothstep(.62,.45,fy)*step(.42,r2)*(.9-.2*k);}return m*smoothstep(1.25,.75,abs(el));}
vec2 rainGlass(vec3 w,vec3 n){float an=atan(max(w.y-2.35,0.)/2.45,abs(w.x)/3.7),v=w.y<2.35?w.y:2.35+an*3.05,h=abs(n.z)>.7?w.x:w.z;vec2 p=vec2(h,v)*5.5;float fw=max(length(fwidth(p)),1e-3),fade=smoothstep(.9,.25,fw);vec2 id=floor(p);float r=h1(id+7.),tt=time*(.75+.6*r)+r*11.,t=fract(tt);vec2 c=.5+.36*(vec2(h1(id+floor(tt)*3.1),h1(id*1.3+floor(tt)*5.7))-.5);float d=length(fract(p)-c);float ring=smoothstep(.05+fw,0.,abs(d-t*.40))*(1.-t)*(1.-t)+smoothstep(.10+fw,.02,d)*smoothstep(.20,.0,t)*1.4;
 float cx=h*8.,ci=floor(cx),cr=h1(vec2(ci,5.)),wob=.5+.24*sin(v*5.+cr*30.)+.1*sin(v*13.+cr*9.),sy=v*.55+time*(.22+.38*cr)+cr*7.,f=fract(sy);float tr=smoothstep(.10+fw,.02,abs(fract(cx)-wob))*(pow(1.-f,2.5)*.55+smoothstep(.06,.0,abs(f-.03))*1.2)*step(.35,h1(vec2(ci,floor(sy))));return vec2(ring,tr)*fade;}
void main(){vec3 v=normalize(eye-w);vec3 n=normalize(cross(dFdx(w),dFdy(w)));if(dot(n,v)<0.)n=-n;n=normalize(n+tilt*sign(dot(n,n)));float nv=max(dot(n,v),0.);
 vec4 f=texture(FILM,(A.xy+clamp(q,.0625,.9375)*vec2(8,16))/vec2(textureSize(FILM,0)));f.a*=mix(1.05,.50,mood.a); vec3 fc=f.rgb*f.rgb*1.5*mix(1.05,.50,mood.a); float path=1./max(nv,.22); float fa=1.-pow(max(1.-f.a,1e-3),min(path,2.6)); fc*=fa/max(f.a,1e-3);
 vec2 dq=vec2(A.w>.5?1.-q.x:q.x,q.y); vec2 px=fwidth(dq)*vec2(192,384); vec4 d=textureGrad(DROPS,vec2((A.z+clamp(dq.x,.004,.996))/8.,dq.y),dFdx(dq)*vec2(.125,1),dFdy(dq)*vec2(.125,1));vec3 dc=d.rgb*d.rgb*2.2;
 float sunG=pow(max(dot(-v,sunD),0.),10.); vec3 lit=mix(mood.rgb,vec3(1.05,1.,.9)*sunK,.35+.4*sunG); fc*=lit*(.92+.55*sunG*sunK); dc*=lit;
 vec3 c=dc+fc*(1.-d.a);float a=d.a+fa*(1.-d.a); vec3 r=reflect(-v,n);float F=.05+.95*pow(1.-nv,3.4);c+=env(r,.18)*vec3(.86,1.,1.03)*F*.42;
 if(bow>0.){vec4 rb=rainbow(-v);float k=rb.a*bow*.80*(.90+.10*sin(time*.5+w.z*1.7+w.x*2.));c=rb.rgb*k+c*(1.-k*.8);a=k+a*(1.-k); float s=dot(w,normalize(vec3(.35,.55,.75)))*1.9+.25*sin(w.z*1.3);float x=fract(s);vec3 r2=lch(.84,.09,mix(310.,15.,x))*smoothstep(0.,.25,x)*smoothstep(1.,.75,x)*smoothstep(2.2,3.2,w.y);c+=r2*bow*.10*(.5+.5*sin(time*.35+s*2.));}
 if(rain>.01){float ro=rainOut(-v)*.66*rain;vec3 rc=lch(.93,.022,232.)*(.85+.5*sunK);c=rc*ro+c*(1.-ro*.55);a=ro+a*(1.-ro);vec2 g=rainGlass(w,n)*rain;float k=clamp(g.x*.70+g.y*.62,0.,.85);c=rc*1.08*k+c*(1.-k);a=k+a*(1.-k);c*=1.-.25*rain*(1.-k)*(1.-ro);}
 o=vec4(c,a);}`;
const FLV=`#version 300 es
layout(location=0) in vec2 corner; uniform mat4 V; uniform vec4 P; uniform vec2 VP; out vec3 w;
void main(){vec2 k=corner*.5+.5;w=vec3(mix(-1.62,1.62,k.x),0.,mix(-9.,6.6,k.y));vec3 c=(V*vec4(w,1)).xyz;const float F0=60.;gl_Position=vec4(c.xy*P.xy/(VP*.5),-c.z*(F0+P.z)/(F0-P.z)-2.*F0*P.z/(F0-P.z),-c.z);}`;
const FLF=`#version 300 es
${GLSL_COM}${OKL}
in vec3 w; out vec4 o; uniform sampler2D FA,FN,FE,MIR; uniform highp sampler2DShadow SHD; uniform mat4 SM; uniform float shOn; uniform vec3 eye; uniform vec2 VP; uniform vec4 rip[16]; uniform vec4 blob[3]; uniform float haze,bow,mlod;
void main(){vec2 t=vec2((w.x+1.55)/3.1,(w.z+9.)/15.6); vec3 al=texture(FA,t).rgb;al=pow(al,vec3(2.2)); vec3 m=texture(FN,t).rgb; vec4 E=texture(FE,t); vec3 amb=E.rgb*E.rgb*2.;
 float sp=m.b,pud=smoothstep(.82,.98,sp); vec3 n=vec3((m.r*255.-128.)/127.,0,(m.g*255.-128.)/127.); n.y=sqrt(max(1.-dot(n.xz,n.xz),.2));
 // 雫の波紋：輪が広がりながら消える
 vec2 g=vec2(0); float ring=0.; for(int i=0;i<16;i++){float ag=rip[i].z;if(ag<=0.||ag>3.4)continue;vec2 d=w.xz-rip[i].xy;float r=length(d);float R=.34*(1.-exp(-ag*1.35));if(r>R+.06)continue;float A=rip[i].w*exp(-ag*1.15);float x=(r-R)*95.;float e=exp(-pow((r-R)/.040,2.));float k=sin(x)*e*A; g+=d/max(r,.01)*k; ring+=cos(x)*e*A;}
 float wt=mix(.55,1.,pud); n=normalize(n+vec3(g.x,0,g.y)*.42*wt);
 vec3 v=normalize(eye-w);float nv=max(dot(n,v),0.);float F=clamp(.075+.925*pow(1.-nv,3.6),0.,.97);
 float sh=1.; if(shOn>.5){vec4 s=SM*vec4(w,1.);s.xyz=s.xyz*.5+.5;if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.){sh=0.;for(int i=0;i<9;i++){vec2 k=(vec2(i%3,i/3)-1.)*.0034;sh+=texture(SHD,vec3(s.xy+k,s.z-.002));}sh/=9.;}}
 float ao=1.; for(int i=0;i<3;i++){vec2 d=(w.xz-blob[i].xy)/blob[i].z;ao*=1.-blob[i].w*exp(-dot(d,d));}
 vec3 c=al*(amb*mood.rgb*ao+sunC0*sunK*E.a*sh*(.62*.954)*mix(1.,ao,.4));
 float t0=max(F*sp,.004); vec2 su=gl_FragCoord.xy/VP; su+=vec2(n.x,n.z*.6)*.055+g*.004; float ds=distance(eye,w); vec3 mr=textureLod(MIR,clamp(su,.002,.998),mix(2.6,.6,pud)*mlod).rgb;
 c=c*(1.-t0)+mr*t0; vec3 h=normalize(v+sunD);float ro=mix(.45,.05,pud),a2=max(ro*ro,.03); c+=sunC0*2.2*sunK*E.a*sh*min(D_ggx(max(dot(n,h),0.),a2)*.02,3.)*(1.-t0); c+=env(reflect(-v,n),.6)*F*(1.-sp)*.6;
 c+=ring*.05*wt*mood.rgb*(1.-pud*.4);
 if(bow>0.){float s=dot(w.xz,vec2(.8,.45))*1.15+.2*sin(w.z*2.);float x=fract(s);c+=al*lch(.82,.10,mix(310.,15.,x))*smoothstep(0.,.3,x)*smoothstep(1.,.7,x)*bow*.75*E.a;}
 vec3 dv=-v;float hz=1.-exp(-max(ds-1.2,0.)*haze);c=mix(c,hazeC(dv),hz);
 float ed=smoothstep(1.62,1.52,abs(w.x)); o=vec4(c,1.);}`;
// ---- 仕上げ ----
const DOWN=`#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D S; uniform vec2 px; uniform float first;
void main(){vec3 c=vec3(0);for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec2 d=(vec2(x,y)-.5)*2.;vec3 s=texture(S,u+d*px).rgb;if(first>.5){float l=max(s.r,max(s.g,s.b));s=min(s,vec3(12.))*smoothstep(1.7,4.2,l);}c+=s;}o=vec4(c*.25,1);}`;
const UP=`#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D S; uniform vec2 px; uniform float k;
void main(){vec3 c=texture(S,u).rgb*.4;for(int i=0;i<4;i++){vec2 d=vec2((i&1)*2-1,(i>>1)*2-1);c+=texture(S,u+d*px*.9).rgb*.15;}o=vec4(c*k,1);}`;
const POST=`#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D S,BL; uniform float expo,bloomK,seed,vig,cont,sharp,warm; uniform vec2 px;
vec3 toLab(vec3 c){vec3 l=mat3(.4122214708,.2119034982,.0883024619,.5363325363,.6806995451,.2817188376,.0514459929,.1073969566,.6299787005)*c;l=pow(max(l,0.),vec3(1./3.));
 return mat3(.2104542553,1.9779984951,.0259040371,.7936177850,-2.4285922050,.7827717662,-.0040720468,.4505937099,-.8086757660)*l;}
vec3 fromLab(vec3 L){vec3 l=mat3(1.,1.,1.,.3963377774,-.1055613458,-.0894841775,.2158037573,-.0638541728,-1.2914855480)*L;l=l*l*l;
 return mat3(4.0767416621,-1.2684380046,-.0041960863,-3.3077115913,2.6097574011,-.7034186147,.2309699292,-.3413193965,1.7076147010)*l;}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453);}
vec3 gam(vec3 c){return mix(1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,c*12.92,step(c,vec3(.0031308)));}
void main(){ vec3 c=texture(S,u).rgb; if(sharp>0.){vec3 q=texture(S,u+vec2(px.x,0)).rgb+texture(S,u-vec2(px.x,0)).rgb+texture(S,u+vec2(0,px.y)).rgb+texture(S,u-vec2(0,px.y)).rgb;vec3 d=c-q*.25;float lm=max(c.r,max(c.g,c.b))+.05;c=max(c+clamp(d,-lm*.35,lm*.35)*sharp,0.);}
 c+=texture(BL,u).rgb*bloomK; c*=expo;
 float q=length((u-.5)*vec2(1.,.85)); c*=1.-vig*smoothstep(.35,.95,q);
 vec3 L=toLab(c); float x=L.x; float t=x<.5?x*.95:.475+.55*(1.-exp(-(x-.5)*.95/.55)); t=min(t,1.); t=mix(t, t*t*(3.-2.*t), cont);
 float k=t/max(x,1e-4); L.yz*=mix(1.,k,.80)*1.08*(1.-.42*smoothstep(.70,1.02,t)); L.x=t;
 L.x=.032+L.x*.958; float sh=1.-smoothstep(.10,.50,L.x), hi=smoothstep(.72,.98,L.x); L.yz+=sh*vec2(.010,-.022)+hi*vec2(.004,.012)+warm*vec2(.004,.011);
 float C2=length(L.yz); vec2 dir=C2>1e-4?L.yz/C2:vec2(.3,-.95); C2=max(C2,.008); L.yz=dir*C2;
 vec3 r=fromLab(L); for(int i=0;i<4;i++){ if(max(r.r,max(r.g,r.b))>1.||min(r.r,min(r.g,r.b))<0.){L.yz*=.88; r=fromLab(L);} }
 r=gam(clamp(r,.0004,.985)); r+=(h(gl_FragCoord.xy)-.5)/255.; ivec3 e=ivec3(r*255.+.5); if(e.r==e.g&&e.g==e.b) r.b+=1.6/255.; o=vec4(r,1);} `;
const COPY=`#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D S; void main(){o=texture(S,u);}`;
const SUN=(()=>{const v=[-.76,.62,-.20],l=Math.hypot(...v);return v.map(x=>x/l);})();
function oklch(L,C,h){h*=Math.PI/180;const a=C*Math.cos(h),b=C*Math.sin(h);const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(v=>Math.max(v,0));}
const SUNC=oklch(.93,.080,72).map(v=>v*3);
class Engine{
  constructor(cv){this.cv=cv;const g=this.g=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance'});if(!g)throw new Error('WebGL2 が使えません');
    this.hdr=!!g.getExtension('EXT_color_buffer_float')||!!g.getExtension('EXT_color_buffer_half_float');g.getExtension('OES_texture_float_linear');this.tq=g.getExtension('EXT_disjoint_timer_query_webgl2');
    this.p={s:this.prog(VS,FS),bg:this.prog(QV,BGF),gl:this.prog(GLV,GLF),fl:this.prog(FLV,FLF),d:this.prog(QV,DOWN),u:this.prog(QV,UP),post:this.prog(QV,POST),cp:this.prog(QV,COPY)};
    const q=this.qb=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,q);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);
    const mk=()=>{const v=g.createVertexArray();g.bindVertexArray(v);g.bindBuffer(g.ARRAY_BUFFER,q);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);return v;};
    this.qv=mk();const sp=()=>{const v=mk(),b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.enableVertexAttribArray(1);g.vertexAttribIPointer(1,1,g.UNSIGNED_INT,0,0);g.vertexAttribDivisor(1,1);return{v,b,n:0,cap:0};};this.ordA=sp();this.ordM=sp();this.split=[];this.dummyShadow();
    this.time=0;this.W=0;this.H=0;this.meshes=null;this.rip=new Float32Array(64);this.blob=new Float32Array(12);this.o={expo:1.12,cont:.80,bloomK:.5,vig:.30,pxVar:.16,haze:.006,motion:1,sharp:0,warm:0,sunK:1,mood:[1,1,1],clear:1,bow:0,shaft:1,mirScale:.4,calm:[0,0,0,0]};}
  prog(v,f){const g=this.g,p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(h)+'\n'+s.split('\n').slice(0,4).join('\n'));g.attachShader(p,h);}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(p));
    const u={};for(let i=0,n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i<n;i++){const a=g.getActiveUniform(p,i);u[a.name.replace('[0]','')]=g.getUniformLocation(p,a.name);}return{p,u};}
  tex2(w,h,ifmt,fmt,type,data,filt,wrap,mip){const g=this.g,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_ALIGNMENT,1);if(data&&data.width)g.texImage2D(g.TEXTURE_2D,0,ifmt,fmt,type,data);else g.texImage2D(g.TEXTURE_2D,0,ifmt,w,h,0,fmt,type,data);
    if(mip)g.generateMipmap(g.TEXTURE_2D);this.filt(g.TEXTURE_2D,mip?g.LINEAR_MIPMAP_LINEAR:filt,filt,wrap||g.CLAMP_TO_EDGE);return t;}
  filt(tg,mn,mg,wr){const g=this.g;g.texParameteri(tg,g.TEXTURE_MIN_FILTER,mn);g.texParameteri(tg,g.TEXTURE_MAG_FILTER,mg);g.texParameteri(tg,g.TEXTURE_WRAP_S,wr);g.texParameteri(tg,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);}
  // pack: {tex, env, probe, floorA, floorN(ImageBitmap)}
  setWorld(k){const g=this.g,dv=new DataView(k.tex.buffer,k.tex.byteOffset,k.tex.byteLength);let o=0;const img=(wrap,mip)=>{const w=dv.getInt32(o,true),h=dv.getInt32(o+4,true);const d=k.tex.subarray(o+12,o+12+w*h*4);o+=12+w*h*4;return this.tex2(w,h,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,d,g.LINEAR,wrap,mip);};
    this.t={FE:img(),TREES:img(g.REPEAT),HEDL:img(null,true),HEDR:img(null,true)};
    const np=dv.getInt32(o,true);o+=4;const pan=new Float32Array(k.tex.slice(o,o+np*82*4).buffer);o+=np*82*4;this.t.FILM=img();this.t.DROPS=img(null,true);this.panes=pan;
    const vx=[],ix=[];for(let i=0;i<np;i++){const r=pan.subarray(i*82,i*82+82),b=vx.length/12;for(let y=0;y<5;y++)for(let x=0;x<5;x++){const q=4+(y*5+x)*3;vx.push(r[q],r[q+1],r[q+2],x/4,y/4,(i%24)*8,(i/24|0)*16,(i*7+((i/5)|0)*3)%8,(i*5)%3%2,r[79],r[80],r[81]);}for(let y=0;y<4;y++)for(let x=0;x<4;x++){const a=b+y*5+x;ix.push(a,a+1,a+5,a+5,a+1,a+6);}}
    this.gv=g.createVertexArray();g.bindVertexArray(this.gv);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(vx),g.STATIC_DRAW);[[0,3,0],[1,2,12],[2,4,20],[3,3,36]].forEach(([l,n,of])=>{g.enableVertexAttribArray(l);g.vertexAttribPointer(l,n,g.FLOAT,false,48,of);});g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),g.STATIC_DRAW);this.gn=ix.length;g.bindVertexArray(null);
    this.t.FA=this.tex2(0,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,k.floorA,g.LINEAR,null,true);this.t.FN=this.tex2(0,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,k.floorN,g.LINEAR,null,true);const af=g.getExtension('EXT_texture_filter_anisotropic');if(af)for(const t of[this.t.FA,this.t.FN]){g.bindTexture(g.TEXTURE_2D,t);g.texParameterf(g.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,4);}
    this.env=g.createTexture();g.bindTexture(g.TEXTURE_2D_ARRAY,this.env);g.texImage3D(g.TEXTURE_2D_ARRAY,0,g.RGB9_E5,128,128,5,0,g.RGB,g.UNSIGNED_INT_5_9_9_9_REV,new Uint32Array(k.env.slice().buffer));this.filt(g.TEXTURE_2D_ARRAY,g.LINEAR,g.LINEAR,g.CLAMP_TO_EDGE);
    // 光の格子 → 3D テクスチャ 4 枚
    const pd=new DataView(k.probe.buffer,k.probe.byteOffset);const nx=pd.getInt32(0,true),ny=pd.getInt32(4,true),nz=pd.getInt32(8,true);const f=new Float32Array(k.probe.slice(12).buffer);this.pLo=f.slice(0,3);this.pHi=f.slice(3,6);const pb=f.subarray(6);this.probeRaw={nx,ny,nz,pb};this.prb=[];
    const m=nx*ny*nz;for(let q=0;q<4;q++){const d=new Float32Array(m*4);for(let i=0;i<m;i++){const s=i*15;const b=q===0?3:3+3*q;d[i*4]=pb[s+b];d[i*4+1]=pb[s+b+1];d[i*4+2]=pb[s+b+2];d[i*4+3]=q<3?pb[s+q]:0;}const t=g.createTexture();g.bindTexture(g.TEXTURE_3D,t);g.texImage3D(g.TEXTURE_3D,0,g.RGBA16F,nx,ny,nz,0,g.RGBA,g.FLOAT,d);this.filt(g.TEXTURE_3D,g.LINEAR,g.LINEAR,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_3D,g.TEXTURE_WRAP_R,g.CLAMP_TO_EDGE);this.prb.push(t);}
    // 空：晴れ間と薄曇りの 2 枚を最初に一度だけ描く
    const sk=this.prog(QV,SKYF);g.bindVertexArray(this.qv);g.disable(g.BLEND);g.disable(g.DEPTH_TEST);for(const[n,c]of[['SKY0',1],['SKY1',0]]){const r=this.rt(512,512,true);g.bindFramebuffer(g.FRAMEBUFFER,r.f);g.viewport(0,0,512,512);g.useProgram(sk.p);g.uniform3fv(sk.u.sunD,SUN);g.uniform1f(sk.u.cloud,c);g.drawArrays(g.TRIANGLE_STRIP,0,4);this.t[n]=r.t;}}
  setScene(r){const g=this.g;this.tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.tex);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA32UI,4096,r.rows);for(let y=0;y<r.rows;y+=64){const h=Math.min(64,r.rows-y);g.texSubImage2D(g.TEXTURE_2D,0,0,y,4096,h,g.RGBA_INTEGER,g.UNSIGNED_INT,r.tex,y*4096*4);}this.filt(g.TEXTURE_2D,g.NEAREST,g.NEAREST,g.CLAMP_TO_EDGE);
    const n=this.nObj=r.nObj,d=this.objD=new Float32Array(n*20);this.obs=[];for(let i=0;i<n;i++){const s=r.obs.subarray(i*12,i*12+12);const o={i,type:s[0],bed:s[1],p:[s[2],s[3],s[4]],ax:[s[5],s[6],s[7]],r:s[8],a:s[9],b:s[10],c:s[11],open:1,bounce:0,hue:0};this.obs.push(o);d.set([s[2],s[3],s[4],s[0],s[5],s[6],s[7],s[8],s[9],s[10],s[11],s[1],1,0,0,0,0,0,0,0],i*20);if(s[0]<=2)d.set([1,1,99,0,s[2],s[4],0,0],i*20+12);}
    this.obT=this.tex2(5,n,g.RGBA32F,g.RGBA,g.FLOAT,d,g.NEAREST);}
  rt(w,h,hdr,mip){const g=this.g,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);if(hdr&&this.hdr)g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,w,h,0,g.RGBA,g.HALF_FLOAT,null);else g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);this.filt(g.TEXTURE_2D,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR,g.LINEAR,g.CLAMP_TO_EDGE);
    const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);return{t,f,w,h};}
  depth(r,ms){const g=this.g,b=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,b);if(ms)g.renderbufferStorageMultisample(g.RENDERBUFFER,ms,g.DEPTH_COMPONENT24,r.w,r.h);else g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT24,r.w,r.h);g.bindFramebuffer(g.FRAMEBUFFER,r.f);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,b);r.d=b;return r;}
  free(r){const g=this.g;if(!r)return;if(r.t)g.deleteTexture(r.t);if(r.f)g.deleteFramebuffer(r.f);if(r.d)g.deleteRenderbuffer(r.d);if(r.c)g.deleteRenderbuffer(r.c);}
  resize(w,h){if(w===this.W&&h===this.H&&this.mS===this.o.mirScale)return;const g=this.g;(this.rts||[]).forEach(r=>this.free(r));this.W=w;this.H=h;this.mS=this.o.mirScale;this.cv.width=w;this.cv.height=h;
    this.main=this.depth(this.rt(w,h,true));const mw=Math.max(64,w*this.mS|0),mh=Math.max(40,h*this.mS|0);this.mir=this.depth(this.rt(mw,mh,true,true));
    this.pr=this.rt(w,h,true);const S=Math.min(4,g.getParameter(g.MAX_SAMPLES));const f=g.createFramebuffer(),c=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,c);g.renderbufferStorageMultisample(g.RENDERBUFFER,S,this.hdr?g.RGBA16F:g.RGBA8,w,h);g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.RENDERBUFFER,c);this.ms=this.depth({f,c,w,h},S);
    this.bl=[];let a=w,b=h;for(let i=0;i<6;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);this.bl.push(this.rt(a,b,true));}this.rts=[this.main,this.mir,this.pr,this.ms,...this.bl];}
  setOrder(m){const g=this.g;const up=(o,d,n)=>{g.bindBuffer(g.ARRAY_BUFFER,o.b);if(n>o.cap){o.cap=n+30000;g.bufferData(g.ARRAY_BUFFER,o.cap*4,g.STREAM_DRAW);}else g.bufferData(g.ARRAY_BUFFER,o.cap*4,g.STREAM_DRAW);g.bufferSubData(g.ARRAY_BUFFER,0,d,0,n);o.n=n;};up(this.ordA,m.order,m.n);this.split=m.split;if(m.mir)up(this.ordM,m.mir,m.nm);}
  updObj(){const g=this.g;g.bindTexture(g.TEXTURE_2D,this.obT);g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.texSubImage2D(g.TEXTURE_2D,0,0,0,5,this.nObj,g.RGBA,g.FLOAT,this.objD);}
  bindT(u,n,t,i,tg){const g=this.g;if(u[n]===undefined)return;g.activeTexture(g.TEXTURE0+i);g.bindTexture(tg||g.TEXTURE_2D,t);g.uniform1i(u[n],i);}
  common(p,c){const g=this.g,u=p.u,o=this.o;g.useProgram(p.p);this.bindT(u,'ENV',this.env,0,g.TEXTURE_2D_ARRAY);if(u.V)g.uniformMatrix4fv(u.V,false,c.V);if(u.P)g.uniform4f(u.P,c.fx,c.fy,.06,60);if(u.VP)g.uniform2f(u.VP,c.W,c.H);if(u.eye)g.uniform3fv(u.eye,c.eye);if(u.sunD)g.uniform3fv(u.sunD,SUN);if(u.sunC0)g.uniform3fv(u.sunC0,SUNC);if(u.time)g.uniform1f(u.time,this.time);if(u.sunK)g.uniform1f(u.sunK,o.sunK);if(u.mood)g.uniform4f(u.mood,...o.mood,o.clear);if(u.haze)g.uniform1f(u.haze,o.haze);if(u.bow)g.uniform1f(u.bow,o.bow);if(u.rain)g.uniform1f(u.rain,o.rain||0);return u;}
  splats(ord,a,b,c,mirror){if(b<=a)return;const g=this.g,o=this.o,u=this.common(this.p.s,c);this.bindT(u,'T',this.tex,1);this.bindT(u,'OBJ',this.obT,2);g.uniform1f(u.pxVar,mirror?.3:o.pxVar);g.uniform1f(u.motion,o.motion);g.uniform1f(u.mirB,mirror?.05:0);g.uniform1f(u.shaftK,o.shaft);g.uniform4fv(u.calm,o.calm);
    const pr=mirror?null:o.pr;if(pr){const V=c.V,f=(y,w)=>{const a=k=>V[k]*pr[0]+V[4+k]*y+V[8+k]*pr[1]+V[12+k],z=-a(2);return z>.2?[a(0)/z,a(1)/z,z,w]:[0,0,0,0];};const A=f(1.98,o.near||1),B=f(.10,0);if(!B[2])A[2]=0;g.uniform4fv(u.seeA,A);g.uniform4fv(u.seeB,B);}else{g.uniform4f(u.seeA,0,0,0,0);g.uniform4f(u.seeB,0,0,0,0);}
    const V=c.V;const s=[0,1,2].map(i=>V[i]*SUN[0]+V[4+i]*SUN[1]+V[8+i]*SUN[2]);g.uniform3fv(u.sunV,s);g.uniform3fv(u.sunL,SUNC.map(v=>v*o.sunK));g.bindVertexArray(ord.v);
    if(a){g.bindBuffer(g.ARRAY_BUFFER,ord.b);g.vertexAttribIPointer(1,1,g.UNSIGNED_INT,0,a*4);}g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.enable(g.DEPTH_TEST);g.depthMask(false);g.depthFunc(g.LEQUAL);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,b-a);if(a)g.vertexAttribIPointer(1,1,g.UNSIGNED_INT,0,0);}
  outsideU(u){this.bindT(u,'SKY0',this.t.SKY0,1);this.bindT(u,'SKY1',this.t.SKY1,2);this.bindT(u,'TREES',this.t.TREES,3);this.bindT(u,'HEDL',this.t.HEDL,4);this.bindT(u,'HEDR',this.t.HEDR,5);}
  backdrop(c){const g=this.g;g.disable(g.BLEND);g.disable(g.DEPTH_TEST);g.depthMask(false);let u=this.common(this.p.bg,c);this.outsideU(u);g.bindVertexArray(this.qv);g.drawArrays(g.TRIANGLE_STRIP,0,4);
    u=this.common(this.p.gl,c);this.bindT(u,'FILM',this.t.FILM,1);this.bindT(u,'DROPS',this.t.DROPS,2);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.bindVertexArray(this.gv);g.drawElements(g.TRIANGLES,this.gn,g.UNSIGNED_SHORT,0);}
  floor(c){const g=this.g,u=this.common(this.p.fl,c),M=this.meshes;g.disable(g.BLEND);this.bindT(u,'FA',this.t.FA,1);this.bindT(u,'FN',this.t.FN,2);this.bindT(u,'FE',this.t.FE,3);this.bindT(u,'MIR',this.mir.t,4);if(M&&M.shadow){this.bindT(u,'SHD',M.shadow.t,5);g.uniformMatrix4fv(u.SM,false,M.shadow.M);g.uniform1f(u.shOn,1);}else{this.bindT(u,'SHD',this.dummyShadow(),5);g.uniform1f(u.shOn,0);}
    g.uniform4fv(u.rip,this.rip);g.uniform4fv(u.blob,this.blob);g.uniform1f(u.mlod,Math.log2(Math.max(this.mir.h/200,1))+.4);g.bindVertexArray(this.qv);g.drawArrays(g.TRIANGLE_STRIP,0,4);}
  dummyShadow(){if(!this.ds){const g=this.g;this.ds=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.ds);g.texImage2D(g.TEXTURE_2D,0,g.DEPTH_COMPONENT24,1,1,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);this.filt(g.TEXTURE_2D,g.NEAREST,g.NEAREST,g.CLAMP_TO_EDGE);}return this.ds;}
  mirCam(c){const V=c.V.slice();for(const i of[4,5,6,7])V[i]=-V[i];const w=this.mir.w,h=this.mir.h;return{V,eye:[c.eye[0],-c.eye[1],c.eye[2]],fx:c.fx*w/c.W,fy:c.fy*h/c.H,W:w,H:h};}
  render(c){const g=this.g,M=this.meshes,o=this.o;c.W=this.W;c.H=this.H;
    if(M)M.prepare(this,c); // 影と、姫を MSAA で別の面へ
    // ① 床に映る世界（低い解像度）
    if(o.mirScale>0){const m=this.mirCam(c);g.bindFramebuffer(g.FRAMEBUFFER,this.mir.f);g.viewport(0,0,m.W,m.H);g.depthMask(true);g.clearColor(.3,.4,.4,1);g.clearDepth(1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);this.backdrop(m);this.splats(this.ordM,0,this.ordM.n,m,true);if(M)M.mirror(this,m);g.bindTexture(g.TEXTURE_2D,this.mir.t);g.generateMipmap(g.TEXTURE_2D);}
    // ② 本番
    g.bindFramebuffer(g.FRAMEBUFFER,this.main.f);g.viewport(0,0,this.W,this.H);g.depthMask(true);g.clearColor(.4,.5,.5,1);g.clearDepth(1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);this.backdrop(c);this.floor(c);
    const n=this.ordA.n;let s=0;if(M&&M.begin)M.begin(this,c);for(let i=0;i<this.split.length;i++){const e=Math.min(this.split[i],n);this.splats(this.ordA,s,e,c);if(M)M.layer(this,c,i,this.split.length);s=e;}this.splats(this.ordA,s,n,c);if(M&&M.after)M.after(this,c);
    // ③ 仕上げ
    g.disable(g.DEPTH_TEST);g.disable(g.BLEND);g.bindVertexArray(this.qv);let src=this.main;const pd=this.p.d;g.useProgram(pd.p);this.bl.forEach((r,i)=>{g.bindFramebuffer(g.FRAMEBUFFER,r.f);g.viewport(0,0,r.w,r.h);this.bindT(pd.u,'S',src.t,0);g.uniform2f(pd.u.px,.5/src.w,.5/src.h);g.uniform1f(pd.u.first,i?0:1);g.drawArrays(g.TRIANGLE_STRIP,0,4);src=r;});
    const pu=this.p.u;g.useProgram(pu.p);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);for(let i=this.bl.length-1;i>0;i--){const r=this.bl[i-1],q=this.bl[i];g.bindFramebuffer(g.FRAMEBUFFER,r.f);g.viewport(0,0,r.w,r.h);this.bindT(pu.u,'S',q.t,0);g.uniform2f(pu.u.px,1/q.w,1/q.h);g.uniform1f(pu.u.k,.72);g.drawArrays(g.TRIANGLE_STRIP,0,4);}g.disable(g.BLEND);
    g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,this.W,this.H);const pp=this.p.post,q=pp.u;g.useProgram(pp.p);this.bindT(q,'S',this.main.t,0);this.bindT(q,'BL',this.bl[0].t,1);g.uniform1f(q.expo,o.expo);g.uniform1f(q.bloomK,o.bloomK*.22);g.uniform1f(q.seed,(this.time*7)%10);g.uniform1f(q.vig,o.vig);g.uniform1f(q.cont,o.cont);g.uniform1f(q.sharp,o.sharp);g.uniform1f(q.warm,o.warm);g.uniform2f(q.px,1/this.W,1/this.H);g.drawArrays(g.TRIANGLE_STRIP,0,4);}
}
function lookAt(e,t,fovy,W,H){const s=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nz=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const z=nz(s(e,t)),x=nz(cr([0,1,0],z)),y=cr(z,x),f=H*.5/Math.tan(fovy*Math.PI/360);return{V:new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dt(x,e),-dt(y,e),-dt(z,e),1]),eye:e,fx:f,fy:f,W,H,x,y,z,dist:Math.hypot(...s(e,t))};}
