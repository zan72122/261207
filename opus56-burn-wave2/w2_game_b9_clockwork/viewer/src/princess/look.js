// look.js — 姫の材質。色は元作品（princess.cpp / dress.cpp / hair.cpp / ornaments.cpp）の OKLCH をそのまま使い、光は shade.js の約束に従う
import * as THREE from 'three'; import { mat, COMMON_V } from '../shade.js';
export const oklch = (L, C, h) => { const a = C * Math.cos((h * Math.PI) / 180), b = C * Math.sin((h * Math.PI) / 180); let l = L + 0.3963377774 * a + 0.2158037573 * b, m = L - 0.1055613458 * a - 0.0638541728 * b, s = L - 0.0894841775 * a - 1.291485548 * b; l **= 3; m **= 3; s **= 3; return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((v) => Math.max(v, 0.0002)); };
const c = (L, C, h) => 'vec3(' + oklch(L, C, h).map((v) => v.toFixed(5)).join(',') + ')';
// 頂点：SKIN 4 本の骨 / RIGID 1 本 / KEY 鍵の行列 / CAGE 籠に載る布。MORPH 表情
const VS = /* glsl */`
uniform highp sampler2D tP;uniform vec3 uC,uE;uniform vec4 uUV;
in vec4 aP;in vec4 aN;
#ifdef HAS_T
in vec4 aT;centroid out vec3 vT;
#endif
#ifdef HAS_U
in vec2 aU;
#endif
#ifdef HAS_C
in vec4 aC;uniform vec4 uCS;
#endif
#ifdef SKIN
in vec4 aJ;in vec4 aW;
#endif
#ifdef RIGID
uniform float uBone;
#endif
#ifdef CAGE
in vec2 aR;uniform vec4 uRR;uniform vec3 uCage;centroid out vec3 vCT,vCB,vCN;centroid out float vSt;
#endif
#ifdef MORPH
uniform highp sampler2D tM;uniform float uMo[6];uniform float uMR;
#endif
centroid out vec3 vW,vN;centroid out vec2 vU;centroid out vec4 vC;centroid out vec3 vL;
vec4 bt(int b,int r){return texelFetch(tP,ivec2(b,r),0);}
#ifdef CAGE
vec3 gS;vec3 gT,gN,gB;float gSt;
void cage(vec2 r){float x=fract(r.x)*uCage.x,y=clamp(r.y,0.,1.)*(uCage.y-1.);float i=floor(x),j=min(floor(y),uCage.y-2.);float f=x-i,g=y-j,a=1.-f,b=1.-g;
  vec4 wx=vec4(a*a*a,3.*f*f*f-6.*f*f+4.,3.*a*a*a-6.*a*a+4.,f*f*f)/6.,wy=vec4(b*b*b,3.*g*g*g-6.*g*g+4.,3.*b*b*b-6.*b*b+4.,g*g*g)/6.;
  vec4 dx=vec4(-a*a*.5,(9.*f*f-12.*f)/6.,-(9.*a*a-12.*a)/6.,f*f*.5),dy=vec4(-b*b*.5,(9.*g*g-12.*g)/6.,-(9.*b*b-12.*b)/6.,g*g*.5);
  vec4 S=vec4(0.),U=vec4(0.),V=vec4(0.);ivec2 o=ivec2(int(i),int(uCage.z)+int(j));
  for(int q=0;q<4;q++){vec4 s=vec4(0.),u=vec4(0.);for(int p=0;p<4;p++){int xx=o.x+p;vec4 t=texelFetch(tP,ivec2(xx,o.y+q),0);s+=t*wx[p];u+=t*dx[p];}S+=s*wy[q];U+=u*wy[q];V+=s*dy[q];}
  gS=S.xyz;float l=length(U.xyz);gT=U.xyz/l;gN=normalize(cross(V.xyz,U.xyz));gB=cross(gT,gN);gSt=l/max(S.w,1e-4);}
#endif
void main(){
#ifdef CAGE
  vec3 p=aP.xyz*uE+uC;vec2 r=aR*uRR.zw+uRR.xy;cage(r);vec3 n=aN.xyz;float k=clamp(1.35-.35*gSt-.55*max(0.,gSt-1.),.12,1.15);
  #ifdef LAYER
  p.y=mix(uLift,p.y,k);n=normalize(vec3(n.x*k,n.y,n.z));
  #endif
  vW=gS+gT*p.x+gN*p.y+gB*p.z;vN=gT*n.x+gN*n.y+gB*n.z;vCT=gT;vCB=gB;vCN=gN;vSt=gSt;vL=p;
#else
  vec3 p=aP.xyz*uE+uC,n=aN.xyz;
  #ifdef MORPH
  {int id=gl_VertexID,x=id&1023,y=id>>10,R=int(uMR);for(int m=0;m<6;m++){float w=uMo[m];if(w<.001&&w>-.001)continue;p+=texelFetch(tM,ivec2(x,y+R*2*m),0).xyz*w;n+=texelFetch(tM,ivec2(x,y+R*(2*m+1)),0).xyz*w;}}
  #endif
  vL=p;
  #ifdef SKIN
  ivec4 J=ivec4(aJ+.5);vec4 r0=vec4(0.),r1=vec4(0.),r2=vec4(0.);for(int k=0;k<4;k++){float w=aW[k];if(w<=0.)continue;r0+=bt(J[k],0)*w;r1+=bt(J[k],1)*w;r2+=bt(J[k],2)*w;}
  #else
  int J=int(uBone+.5);vec4 r0=bt(J,0),r1=bt(J,1),r2=bt(J,2);
  #endif
  vec4 q=vec4(p,1.);vW=vec3(dot(r0,q),dot(r1,q),dot(r2,q));vN=vec3(dot(r0.xyz,n),dot(r1.xyz,n),dot(r2.xyz,n));
  #ifdef HAS_T
  vT=vec3(dot(r0.xyz,aT.xyz),dot(r1.xyz,aT.xyz),dot(r2.xyz,aT.xyz));
  #endif
#endif
#ifdef HAS_U
  vU=aU*uUV.zw+uUV.xy;
#else
  vU=vec2(0.);
#endif
#ifdef HAS_C
  vC=aC*uCS;
#else
  vC=vec4(1.,0.,0.,0.);
#endif
  gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}
`;
const FH = /* glsl */`
centroid in vec3 vW,vN;centroid in vec2 vU;centroid in vec4 vC;centroid in vec3 vL;
#ifdef HAS_T
centroid in vec3 vT;
#endif
#ifdef CAGE
centroid in vec3 vCT,vCB,vCN;centroid in float vSt;
#endif
float sq(float x){return x*x;}
float sat1(float x){return clamp(x,0.,1.);}
vec3 nz(vec2 p){return vec3(hash12(p),hash12(p+17.3),hash12(p+41.7));}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash12(i),hash12(i+vec2(1.,0.)),f.x),mix(hash12(i+vec2(0.,1.)),hash12(i+vec2(1.,1.)),f.x),f.y);}
float ggx(float nh,float r){float a=r*r,a2=a*a,d=nh*nh*(a2-1.)+1.;return min(a2/(3.14159*d*d),40.);}
float vis(vec3 n,float w){return sunStatic(vW,n)*sunDyn(vW+uSunDir*w,n);}
`;
const SKINF = /* glsl */`
uniform sampler2D tA,tG;
#ifdef FACE
uniform sampler2D tFA,tFG;uniform vec4 uCrop;uniform float uMo[6];
#endif
void main(){vec3 N=normalize(vN),V=normalize(uCam-vW);
  vec2 uv=vec2(vU.x,1.-vU.y);// 針のように細い三角では画布の刻みが暴れて黒い点になるので、上限をかける
  float mg=.0028*length(uCam-vW);vec2 dx=clamp(dFdx(uv),-mg,mg),dy=clamp(dFdy(uv),-mg,mg);vec3 A=textureGrad(tA,uv,dx,dy).rgb;float G=textureGrad(tG,uv,dx,dy).r;
  #ifdef FACE
  {vec2 q=vec2((vU.x-uCrop.x)/(uCrop.z-uCrop.x),1.-(vU.y-uCrop.y)/(uCrop.w-uCrop.y));vec2 e=min(q,1.-q);float w=smoothstep(.0,.04,min(e.x,e.y));if(w>0.){vec2 s=vec2(1./(uCrop.z-uCrop.x),1./(uCrop.w-uCrop.y));A=mix(A,textureGrad(tFA,q,dx*s,dy*s).rgb,w);G=mix(G,textureGrad(tFG,q,dx*s,dy*s).r,w);}}
  #endif
  A*=vec3(.955,.930,.915);float lips=vC.y,teeth=vC.z,ao=vC.x;
  #ifdef FACE
  // 口がほとんど閉じているあいだ、歯は唇の陰。開くと明るく
  if(teeth>.5){float op=smoothstep(.06,.24,uMo[2]);A=mix(${c(0.34, 0.075, 22)},${c(0.88, 0.022, 80)},op);ao*=mix(.35,.9,op);G=.7;teeth=op;}
  #endif
  // 裏向きの面は縁のごく細いすき間からしか見えない：そこも肌に見せる
  if(!gl_FrontFacing){N-=2.*min(dot(N,V),0.)*V;A=${c(0.80, 0.055, 45)};ao=.9;lips=0.;teeth=0.;}
  float nl=dot(N,uSunDir),nv=max(dot(N,V),.03);float s=vis(N,.004);
  // 皮膚の下で光が回る：赤ほど深く回り込み、影の縁は赤く、陰は灰色にしない
  vec3 wr=vec3(.46,.26,.17);vec3 df=max((nl+wr)/(1.+wr),0.);df=df*df*(3.-2.*df)*.35+df*.65;vec3 sh=pow(vec3(s),vec3(.55,.95,1.1));
  vec3 occ=pow(vec3(clamp(ao*.9+.1,.02,1.)),vec3(.62,.86,.98));vec3 L=A*.31831*uSunE*df*sh;vec3 am=ambient(N);am=mix(am,vec3(dot(am,vec3(.3,.45,.25)))*vec3(1.17,.99,.88),.62)*1.14;
  L+=A*am*occ;L+=A*vec3(.20,.085,.075)*occ*(1.-ao*.4)*sat1(.55-N.y*.6)*.55;
  // 耳や鼻先の透け
  L+=A*vec3(.75,.16,.07)*.31831*uSunE*pow(sat1(dot(-uSunDir,V)*.5+.5),3.)*sat1(-nl*.6+.25)*.10*s;
  vec3 H=normalize(V+uSunDir);float nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);float gl=G;float r1=mix(.52,.30,smoothstep(.35,.62,gl)),F=.028+.972*pow(1.-vh,5.);float nls=max(nl,0.);
  L+=uSunE*nls*s*F*(ggx(nh,r1)*.65+ggx(nh,.62)*.45)*.25/max(nv*.7+.3,.2);
  if(lips>.02||teeth>.5){L+=uSunE*nls*s*F*ggx(nh,.16)*.22*max(lips,teeth*.7);}
  vec3 R=reflect(-V,N);float Fe=.028+.55*pow(1.-nv,5.);L+=envRad(R,mix(.62,.22,max(lips,teeth*.5)))*Fe*mix(.35,.9,max(lips,teeth))*occ;
  L+=A*am*pow(1.-nv,3.)*.30*occ; // 産毛の縁明かり
  put(L,vW);}
`;
const EYEF = /* glsl */`
uniform float uR,uBlink;
in vec3 vV,vS;
void main(){vec3 p=vL/uR;vec3 V=normalize(vV);vec3 S=normalize(vS);const float ri=.505;float zl=sqrt(1.-ri*ri);vec3 Nw=normalize(vN),Vw=normalize(uCam-vW);
  float r=length(p.xy);vec3 n=p;vec3 col;float ia=1.-smoothstep(ri*.965,ri*1.02,r);if(p.z<0.)ia=0.;
  // 角膜のふくらみ：反射だけに使う面の向き
  vec3 nc=normalize(vec3(p.xy*mix(1.,1.75,1.-smoothstep(ri*.8,ri*1.06,r)),p.z));
  // 虹彩：角膜で折れた視線を奥の皿へ当てる
  vec3 rd=refract(-V,nc,1./1.336);float dz=(p.z-(zl-.075))/max(-rd.z,.15);vec2 q=(p.xy+rd.xy*max(dz,0.)*.85)/ri;float t=length(q),a=atan(q.y,q.x);
  float fb=vn2(vec2(a*9.55,t*3.))*.55+vn2(vec2(a*22.3+5.,t*4.))*.45,fb2=vn2(vec2(a*47.7,t*5.+9.));fb=(fb-.5)*2.;fb2=(fb2-.5)*2.;const float pu=.40;
  float cl=smoothstep(pu-.02,pu+.24,t+.07*fb+.03*fb2);vec3 I=mix(${c(0.52, 0.054, 135)},${c(0.495, 0.056, 208)}*(1.+.36*fb+.24*fb2),cl);I=mix(I,${c(0.27, 0.056, 240)},smoothstep(.70,1.,t+.05*fb));
  // 皿の奥ほど暗く、光の反対側に光がたまる
  float ca=.72+.55*sat1(dot(normalize(vec3(q*.9,.55)),normalize(vec3(-S.xy,.8))));I*=ca*.92;I=mix(${c(0.13, 0.025, 285)},I,smoothstep(pu-.018,pu+.022,t+.01*fb));
  vec3 W=mix(${c(0.865, 0.014, 70)},${c(0.80, 0.044, 30)},smoothstep(.62,1.02,r));W=mix(${c(0.60, 0.035, 240)},W,smoothstep(ri*.98,ri*1.10,r));
  vec3 A=mix(W,I,ia);
  float s=vis(Nw,.006);float nl=dot(Nw,uSunDir);
  // まぶたとまつげの落とす影
  float hy=vC.y;float lid=smoothstep(.60,.05,hy)*.70+.30;lid*=mix(1.,.86,smoothstep(.0,-.6,hy));float side=1.-smoothstep(.70,1.0,abs(vC.z))*.45;float oc=lid*side;
  vec3 am=ambient(normalize(Nw+vec3(0.,.25,0.)));vec3 L=A*.31831*uSunE*(max(nl+.35,0.)/1.35)*s*oc+A*(am*1.02+.02)*oc;
  // 濡れた面の映り込みと、いつも入る光の点
  vec3 Nc=normalize(Nw+(nc-n).x*normalize(cross(vec3(0.,1.,0.),Nw))+(nc-n).y*vec3(0.,1.,0.));vec3 R=reflect(-Vw,Nc);float nv=max(dot(Nc,Vw),0.);L+=envRad(R,.02)*(.022+.5*pow(1.-nv,5.))*oc*.85;
  vec3 up=vec3(0.,1.,0.),rt=normalize(cross(up,Vw));vec3 K=normalize(Vw*.80+up*.42+rt*(dot(uSunDir,rt)>0.?.36:-.36));float g=smoothstep(.9835,.9905,dot(R,K));vec3 K2=normalize(Vw*.9-up*.30-rt*(dot(uSunDir,rt)>0.?.30:-.30));float g2=smoothstep(.975,.995,dot(R,K2));
  L=mix(L,vec3(2.3,2.15,1.95),g*sat1(hy*-1.6+1.35))+vec3(.34,.36,.40)*g2*.35*ia;
  put(L,vW);}
`;
const HAIRF = /* glsl */`
uniform sampler2D tS;
#ifdef HULL
uniform sampler2D tHA,tHB,tHC;
#endif
void main(){vec3 T=normalize(vT),N=normalize(vN),V=normalize(uCam-vW),N0=N;float hc=.5;
  #ifdef CARD
  if(!gl_FrontFacing)N=-N;
  #endif
  float tone=vC.y,t=vC.z,ao=vC.x;
  #ifdef HULL
// 元作品の毛十万本を焼いた画：明るさ・奥まり・向き・束の丸み・覆い
  vec4 S=vec4(.5,1.,.5,1.);hc=texture(tHC,vU).r;vec4 h0=vec4(hc,texture(tHA,vU).rg,0.),h1=texture(tHB,vU);{N=normalize(N);vec3 Tp=normalize(T-N*dot(T,N)),B=cross(Tp,N);float an=(h0.b-.5)*3.14159;T=Tp*cos(an)+B*sin(an);vec2 q=(h1.rg*2.-1.)*.66;N=normalize(B*q.x+Tp*q.y+N*sqrt(max(.08,1.-dot(q,q))));}
  #else
  vec4 S=texture(tS,vec2(vU.x,vU.y*1.35));
  #endif
  float k=S.r,al=1.;
  #ifdef CARD
// 帯の縁と両端は、毛の一本一本が順に抜けていく（ao の欄に、端の抜け具合が入っている）
  float e=abs(vC.w*2.-1.);float th=.22+.75*smoothstep(.35,1.,e)+1.0*(1.-ao);al=smoothstep(th-.08,th+.12,S.g);ao=.95;
  if(al<.05)discard;
  #endif
  #ifdef HULL
  // 生え際は毛筋の形に抜けて、下の地肌（同じ色に塗ってある）へ溶ける
  al=smoothstep(.22,.80,h1.b);if(al<.05)discard;
  #endif
  float mx=clamp(tone*.75+(k-.5)*.70+.12,0.,1.);
  #ifdef CARD
  mx=.80+.35*(k-.5);tone=.6;al*=.70;
  #endif
  #ifdef HULL
  al*=smoothstep(.0,.20,abs(dot(N0,V))+(h0.r-.5)*.30);mx=h0.r;k=h0.g;tone=h0.r;ao*=mix(.45,1.,h0.g);
  #endif
  vec3 A=mix(${c(0.205, 0.035, 48)},${c(0.345, 0.050, 50)},mx);A=mix(${c(0.200, 0.034, 47)},A,smoothstep(-.12,.10,t));A=mix(A,${c(0.42, 0.060, 56)},.45*smoothstep(.45,1.,t)*(.5+k));
  
  #ifndef HULL
  N=normalize(N+cross(T,N)*(S.b-.5)*.65);
  #endif
  float tl=dot(T,uSunDir),nl=dot(N,uSunDir);float s=vis(N,.028);
  float df=mix(sqrt(max(0.,1.-tl*tl)),1.,.42)*sat1((nl+.38)/1.38);vec3 am=ambient(N);am=mix(am,vec3(dot(am,vec3(.3,.45,.25)))*vec3(1.10,.99,.90),.45);
  float dp=mix(.55,1.10,k);
  #ifdef HULL
  dp*=mix(.52,1.50,smoothstep(.15,.95,hc));
  #endif
  #ifdef CARD
  dp=1.25;
  #endif
  vec3 L=A*.31831*uSunE*df*s*1.05*dp+A*am*mix(.30,1.32,ao)*dp;
  // 毛の方向に沿う照り：表面で返る白い帯と、毛の中を通った色の帯。筋ごとにずれる
  vec3 H=normalize(uSunDir+V);float sh=(k-.5)*.10+(tone-.5)*.26;float th1=dot(normalize(T+N*(.08+sh)),H),th2=dot(normalize(T-N*(.12-sh)),H);float s1=pow(sqrt(max(0.,1.-th1*th1)),110.),s2=pow(sqrt(max(0.,1.-th2*th2)),13.);float at=smoothstep(-.12,.45,nl)*s;
  vec3 Ac=mix(vec3(dot(A,vec3(.33,.5,.17))),A,.80);L+=uSunE*at*(vec3(.88,.72,.55)*s1*.050+Ac*s2*.33)*(.42+.62*k)*mix(.70,1.30,tone);
  vec3 K=normalize(V+vec3(0.,1.15,0.));float th3=dot(normalize(T+N*sh),K);float s3=pow(sqrt(max(0.,1.-th3*th3)),30.);L+=ambient(vec3(0.,1.,0.))*(vec3(.085,.075,.066)+A*.9)*s3*.24*ao*sat1(N.y*.6+.6)*(.2+1.3*k);
  float rim=pow(1.-max(dot(N,V),0.),3.);L+=A*uSunE*pow(sat1(dot(-uSunDir,V)*.55+.45),3.)*rim*1.1*s+A*am*rim*.5;
  put(L,vW);
  #if defined(CARD)||defined(HULL)
  outC.a=al;
  #endif
}
`;
const CLOTH = /* glsl */`
// 布の共通の光：回り込み, 透け, 繻子の広い照り, 縁の毛羽
vec3 cloth(vec3 A,vec3 N,vec3 V,vec3 T,float ao,float s,float sheen,float tr,float gloss){float nl=dot(N,uSunDir),nv=max(dot(N,V),.04);float a0=clamp(ao,.05,1.);vec3 oc=a0/(1.-min(A*1.05,vec3(.93))*(1.-a0));vec3 am=ambient(N);am=mix(am,vec3(dot(am,vec3(.3,.45,.25)))*vec3(1.10,.985,.965),.40);{float fl=dot(N,normalize(vec3(-uSunDir.z,.25,uSunDir.x)));am*=1.+.28*fl;} // 日陰でもひだの丸みが読めるよう、空の明るい側を片寄せる
  float w=.22;vec3 L=A*.31831*uSunE*(max(nl+w,0.)/(1.+w))*s+A*.31831*uSunE*max(-nl,0.)*tr*s*vec3(1.1,.80,.78);L+=A*am*oc*1.02;L+=A*A*uSunE*.31831*(1.-a0)*vec3(.075,.050,.050); // ひだの中で跳ね返る桃色の光
  vec3 H=normalize(V+uSunDir);float nh=max(dot(N,H),0.),th=dot(T,H);float a1=.40,d=nh*nh+th*th*.0;float hl=ggx(nh,a1)*.7+pow(sqrt(max(0.,1.-th*th)),42.)*sat1(nl*1.4)*.55;L+=vec3(1.,.86,.84)*uSunE*max(nl,0.)*s*hl*.052*gloss*(1.+3.*pow(1.-nv,4.));
  L+=envRad(reflect(-V,N),.50)*(.035+.30*pow(1.-nv,4.))*oc*vec3(1.,.90,.90)*gloss;L+=(A*.5+.5)*vec3(1.,.90,.90)*am*pow(1.-nv,2.6)*sheen*oc+A*uSunE*.31831*pow(1.-nv,3.)*sheen*s*sat1(nl+.5);return L;}
`;
const SATINF = CLOTH + /* glsl */`
uniform sampler2D tN;uniform float uDark;
void main(){vec4 q=texture(tN,vec2(vU.x,clamp(vU.y,.002,.998)));vec3 V=normalize(uCam-vW);float k=clamp(1.35-.35*vSt-.55*max(0.,vSt-1.),.15,1.15);vec3 l=vec3((q.r*2.-1.)*k,0.,(q.g*2.-1.));l.y=sqrt(max(.04,1.-dot(l,l)));vec3 T=normalize(vCT),B=normalize(vCB),C=normalize(vCN);vec3 N=normalize(T*l.x+C*l.y+B*l.z);float ao=mix(1.,q.b,k*.85);
  #ifdef SHEER
  float gz=abs(dot(N,V));vec2 w=vec2(vU.x*2600.,vU.y*940.);float px=max(length(dFdx(vW)),length(dFdy(vW)));float al=.17+.05*smoothstep(.2,1.,vU.y);al=1.-pow(1.-al,1./max(.20,gz));vec3 A=mix(${c(0.935, 0.034, 28)},${c(0.865, 0.088, 6)},smoothstep(.1,1.,vU.y));float cs=dot(C,uSunDir),s=cs>-.08?vis(C,.007/clamp(cs,.10,1.))*smoothstep(-.08,.20,cs):0.;vec3 L=cloth(A,N,V,B,ao,s,.55,.55,.7);
  // 小さなきらめき
  vec2 g=vec2(vU.x*300.,vU.y*108.);vec2 id=floor(g);vec3 h=nz(id);if(h.x<.10+.25*vU.y){vec2 cc=id+.25+.5*h.yz;vec2 dd=(g-cc)*vec2(.0091*mix(.35,1.,vU.y),.0088)*1000.;float rr=length(dd);float d=1.-smoothstep(.65,1.1,rr);if(d>0.){vec3 nn=normalize(N+(nz(id+7.)*2.-1.)*.55);vec3 R=reflect(-V,nn);float sp=pow(max(dot(R,uSunDir),0.),60.)*s;L=mix(L,${c(0.955, 0.03, 350)}*.7*ambient(nn)+envRad(R,.15)*.7+uSunE*sp*2.2,d*.8);al=max(al,d*.85);}}
  al*=smoothstep(.0,.03,vU.y);put(L,vW);outC.a=sat1(al);
  #else
  bool back=!gl_FrontFacing;float v=vU.y;vec3 A=mix(${c(0.905, 0.040, 32)},${c(0.800, 0.105, 6)},smoothstep(.05,1.,v));A*=1.+.05*(vn2(vec2(vU.x*40.,v*14.))*2.-1.);
  #ifdef PETTI
  A=mix(${c(0.90, 0.038, 24)},${c(0.86, 0.066, 12)},fract(v*3.));
  #endif
  if(back){N=-N;C=-C;}vec3 Cs=back?-C:C;float cs=dot(Cs,uSunDir),s=cs>-.08?vis(Cs,.007/clamp(cs,.10,1.))*smoothstep(-.08,.20,cs):0.;/* 日の裏へ回った面は、影の画の粗さで斑にならないよう自分の向きで暗くする */if(back){float dp=smoothstep(.2,1.,v);float ins=smoothstep(.12,-.12,dot(normalize(vCN),V)); // 外から見える裏＝折り返しの奥。内側（下から）だけ深く暗く
    ao*=mix(.62,mix(.22,.72,dp),ins);s*=mix(.55,dp,ins);A*=mix(vec3(1.),vec3(1.,.90,.90),ins);}
  vec3 L=cloth(A,N,V,B,ao*uDark,s,.30,.24,1.);
  put(L,vW);
  #endif
}
`;
const GOWNF = CLOTH + /* glsl */`
void main(){vec3 N=normalize(vN),V=normalize(uCam-vW);bool back=!gl_FrontFacing;if(back)N=-N;float ao=vC.x;vec3 up=vec3(0.,1.,0.);
  #ifdef BODICE
  // 胴着：縫い目と骨の入った筋
  float a=vU.x,y=vU.y,ax=abs(a);float bs=1e9,sg=1.;float o=.10*sin((y-1.5)*1.1);float sa[5]=float[5](0.,.52,1.05,1.75,2.45);for(int i=0;i<5;i++){float v=ax-sa[i]-(sa[i]>.1?o:0.);if(abs(v)<abs(bs))bs=v;}float d=abs(bs)*.95;float g=(-exp(-.5*sq(d/.013))*(-d/.000169)*-.0011+exp(-.5*sq((d-.055)/.022))*(-(d-.055)/.000484)*.0009)*10.;vec3 sd=normalize(cross(up,N));N=normalize(N-sd*clamp(g,-.7,.7)*sign(bs)*sign(a)*.6);
  float px=max(length(dFdx(vW)),length(dFdy(vW)));float st=(1.-smoothstep(.0004,.0012,px))*exp(-.5*sq((d-.10)/.0065))*smoothstep(.45,.8,.5+.5*sin(y*100.*6.2832/2.2));
  // 胴着ぜんたいに薄いレース：五弁の花と網目を、同じ桃色の濃淡で
  vec2 lq=vec2(a*115.,y*100.);vec2 lc=lq/13.;lc.x+=.5*mod(floor(lc.y),2.);vec2 lf=(fract(lc)-.5)*13.;float lr=length(lf),la=atan(lf.y,lf.x),fd=1.-smoothstep(.0008,.0030,px);float lz=1.-smoothstep(.25,.75,abs(lr-(3.6+1.1*cos(5.*la+floor(lc.y)*2.))));lz=max(lz,1.-smoothstep(.7,1.2,lr));float nt=min(abs(fract((lq.x+lq.y)/2.6)-.5),abs(fract((lq.x-lq.y)/2.6)-.5));lz=max(lz,.45*(1.-smoothstep(.05,.13+px*300.,nt)))*fd+.30*(1.-fd);
  vec3 A=mix(${c(0.845, 0.085, 6)},${c(0.915, 0.050, 12)},lz)*(1.-.10*exp(-.5*sq(d/.012)))*(1.+.12*st);A*=1.+.04*(vn2(vec2(a*8.,y*10.))*2.-1.);ao=mix(ao,1.,.5);
  #else
  // 袖：口へ向かって色が濃くなる
  vec3 A=mix(${c(0.905, 0.040, 32)},${c(0.800, 0.105, 6)},smoothstep(.05,1.,vU.y)*.85);A*=1.+.03*(vn2(vec2(vU.x*30.,vU.y*6.))*2.-1.);ao=mix(ao,1.,.5); // 焼いた奥まりは腕を下ろした姿勢のもの。上げても汚れて見えないよう半分に
  #endif
  if(back)ao*=.45;float s=vis(N,.006);put(cloth(A,N,V,up,ao,s,.32,.22,1.),vW);}
`;
const LACEF = CLOTH + /* glsl */`
void main(){vec2 q=vec2(vU.x*1000.,vU.y*17.);float cell=6.2,x=q.x/cell,cx=(x-floor(x)-.5)*cell,px=max(length(dFdx(vU.x))*1000.,length(dFdy(vU.x))*1000.);float w=.10+px*.6;float edge=15.2+1.7*cos(cx/cell*6.2832);float a=0.;
  #define LN(d,wd) a=max(a,1.-smoothstep(wd,wd+w,abs(d)));
  float r=length(vec2(cx,q.y-10.2)),an=atan(q.y-10.2,cx);LN(r-(1.75+.65*cos(5.*an)),.26)a=max(a,1.-smoothstep(.55,.8+px*.5,r));LN(q.y-edge,.46)LN(q.y-edge+1.1,.16)LN(q.y-4.6-1.1*cos(cx/cell*6.2832+3.1416),.28)LN(q.y-3.2,.22)if(q.y<3.)a=max(a,.95);
  float n1=abs(fract((q.x+q.y)/1.05)-.5),n2=abs(fract((q.x-q.y)/1.05)-.5);a=max(a,.85*(1.-smoothstep(.07,.15+px*.5,min(n1,n2))));if(q.y>edge+.45)a=0.;a=mix(a,(q.y>edge+.45)?0.:.72,smoothstep(.5,2.2,px));
  if(a<.1)discard;vec3 N=normalize(vN),V=normalize(uCam-vW);if(!gl_FrontFacing)N=-N;float s=vis(N,.006);vec3 A=${c(0.93, 0.040, 10)};put(cloth(A,N,V,vec3(0.,1.,0.),mix(vC.x,1.,.3),s,.45,.4,.4),vW);outC.a=a;}
`;
const BLOOMF = CLOTH + /* glsl */`
void main(){float t=vU.x,x=vU.y*2.-1.;
  // 花びらの輪郭：根元が細く、先は丸く、まん中に小さな切れ込み
  float w=mix(.16,.97,smoothstep(.0,.62,t))*sqrt(max(0.,1.-sq(max(0.,t-.58)/.42)));float d=min((w-abs(x))*.6,(1.-.13*exp(-sq(x/.13))-t));float fw=max(fwidth(x)*.6,fwidth(t));float al=sat1(d/max(fw,.004)+.5);if(al<.08)discard;
  vec3 N=normalize(vN),V=normalize(uCam-vW);if(!gl_FrontFacing)N=-N;float j=vC.y;vec3 A=mix(${c(0.910, 0.066, 6)},${c(0.955, 0.038, 26)},j);A=mix(${c(0.77, 0.125, 8)},A,smoothstep(.0,.50,t+.10*(1.-abs(x))));A=mix(${c(0.88, 0.110, 84)},A,smoothstep(.10,.17,t));A*=1.-.07*smoothstep(.55,1.,abs(sin(x*7.)))*smoothstep(.9,.3,t);
  float s=vis(N,.006);// 薄い花びらは下の布の明るさを透かす
  #ifdef CAGE
  N=normalize(N+normalize(vCN)*.9);
  #endif
  vec3 L=cloth(A,N,V,normalize(cross(N,vec3(0.,1.,.01))),mix(.72,1.,smoothstep(.0,.45,t)),s,.55,.55,.8)*vec3(1.04,.98,.97);put(L,vW);outC.a=al;}
`;
const SHOEF = CLOTH + /* glsl */`
uniform vec3 uX;
void main(){vec3 N=normalize(vN),V=normalize(uCam-vW);if(!gl_FrontFacing)N=-N;float k=vC.y,s=vis(N,.006);vec3 L;if(k<.5){vec3 A=mix(${c(0.80, 0.105, 8)},${c(0.86, 0.070, 14)},sat1(N.y));L=cloth(A,N,V,normalize(cross(N,vec3(0.,1.,.02))),mix(.55,1.,sat1(vL.y*18.+.35)),s,.30,.05,2.2);}else if(k<1.5){vec3 A=${c(0.56, 0.085, 35)};L=cloth(A,N,V,vec3(0.,1.,0.),.7,s,.1,0.,.6);}else if(k<2.5){L=pbr(${c(0.82, 0.120, 82)},.30,1.,N,V,ambient(N),s)+${c(0.82, 0.12, 82)}*(ambient(N)*.55+uSunE*.08*s);}else L=pbr(${c(0.62, 0.190, 10)},.10,.25,N,V,ambient(N),s)*1.25;put(L,vW);}
`;
const JEWELF = /* glsl */`
void main(){vec3 N=normalize(vN),V=normalize(uCam-vW);if(!gl_FrontFacing)N=-N;float k=vC.y,s=vis(N,.005);vec3 am=ambient(N)*vC.x;vec3 L;vec3 wm=(am*.55+uSunE*.10*s*(.35+.65*max(dot(N,uSunDir),0.)))*vec3(1.1,1.,.86);
  if(k<.5)L=pbr(${c(0.82, 0.125, 84)},.24,1.,N,V,am,s)+${c(0.82, 0.125, 82)}*wm;else if(k<1.5)L=pbr(${c(0.76, 0.115, 78)},.30,1.,N,V,am,s)+${c(0.76, 0.115, 78)}*wm;else if(k<2.5)L=pbr(${c(0.70, 0.115, 42)},.30,1.,N,V,am,s)+${c(0.70, 0.115, 42)}*wm;
  else if(k<4.5){bool rs=k<3.5;vec3 T=rs?${c(0.62, 0.215, 12)}:${c(0.93, 0.035, 60)};vec3 R=reflect(-V,N),Q=refract(-V,N,1./1.62);float nv=max(dot(N,V),0.);float F=.056+.944*pow(1.-nv,5.);vec3 q=reflect(Q,normalize(-N+.35*vec3(sin(N.x*9.),cos(N.z*8.),sin(N.y*7.))));vec3 in_=envRad(-q,.06)*.9+ambient(q)*.55+uSunE*pow(max(dot(q,uSunDir),0.),18.)*.55*s+uSunE*.10*s;L=T*in_+envRad(R,.03)*F*1.2+uSunE*s*ggx(max(dot(N,normalize(V+uSunDir)),0.),.12)*.10;}
  else if(k<5.5){float tw=sin(vU.x*900.+vU.y*6.2832);N=normalize(N+normalize(cross(N,vec3(.2,1.,.1)))*tw*.22*(1.-smoothstep(.0004,.0015,length(dFdx(vW)))));L=pbr(${c(0.84, 0.095, 82)},.36,.8,N,V,am,s);}
  else{float ml=cos(vU.x*6.2832*150.),px=fwidth(vU.x)*150.;N=normalize(N+normalize(cross(vec3(0.,1.,0.),N))*sin(vU.x*6.2832*150.)*.55*(1.-smoothstep(.15,.6,px)));L=pbr(${c(0.80, 0.125, 83)},.30,1.,N,V,am*(.85+.15*ml),s);}
  put(L,vW);}
`;
const LASHF = /* glsl */`
void main(){vec3 N=normalize(vN);vec3 A=mix(${c(0.20, 0.030, 40)},${c(0.27, 0.040, 45)},vU.x);float s=vis(N,.004);put(A*(ambient(N)*.8+uSunE*.31831*max(dot(N,uSunDir)*.6+.4,0.)*s*.7),vW);}
`;
// 真珠と小玉：球に見える板。中心と半径から本物の球の面を求めるので、近くでも丸い
const BEADV = /* glsl */`
uniform highp sampler2D tP;uniform vec3 uC,uE;in vec3 position;in vec4 aP,aC,aJ,aW;out vec3 vO;out vec3 vCt;out float vR,vK;out vec2 vQ;
vec4 bt(int b,int r){return texelFetch(tP,ivec2(b,r),0);}
void main(){ivec4 J=ivec4(aJ+.5);vec4 r0=vec4(0.),r1=vec4(0.),r2=vec4(0.);for(int k=0;k<4;k++){float w=aW[k];if(w<=0.)continue;r0+=bt(J[k],0)*w;r1+=bt(J[k],1)*w;r2+=bt(J[k],2)*w;}vec4 p=vec4(aP.xyz*uE+uC,1.);vec3 c=vec3(dot(r0,p),dot(r1,p),dot(r2,p));vR=aC.x*.005;vK=aC.y*2.;vCt=c;
  #ifdef DEPTH
  vec3 z=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));
  #else
  vec3 z=normalize(uCam-c);
  #endif
  vec3 x=normalize(cross(vec3(0.,1.,0.),z)),y=cross(z,x);vQ=position.xy*1.08;vec3 w=c+(x*vQ.x+y*vQ.y)*vR+z*vR*.55;vO=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}
`;
const BEADF = /* glsl */`
in vec3 vO,vCt;in float vR,vK;in vec2 vQ;
void main(){float r=length(vQ),fw=max(fwidth(r),1e-4);float a=1.-smoothstep(1.-fw,1.+fw*.4,r);if(a<=.02)discard;vec3 z=normalize(uCam-vCt),x=normalize(cross(vec3(0.,1.,0.),z)),y=cross(z,x);float h=sqrt(max(0.,1.-min(r*r,1.)));vec3 N=normalize(x*vQ.x+y*vQ.y+z*h),V=z,p=vCt+N*vR;float s=sunStatic(p,N)*sunDyn(p+uSunDir*.004,N);vec3 am=ambient(N);float f=1.-h;vec3 A=mix(${c(0.93, 0.030, 24)},mix(${c(0.90, 0.055, 330)},${c(0.92, 0.050, 170)},clamp(.5+.5*sin(f*9.),0.,1.)),.35*f+.10);
  vec3 L=A*(am*mix(.72,1.05,N.y*.5+.5)+uSunE*.31831*max((dot(N,uSunDir)+.25)/1.25,0.)*s);vec3 R=reflect(-V,N);L+=envRad(R,.10)*(.05+.6*pow(f,3.));vec3 H=normalize(V+uSunDir);float d=max(dot(N,H),0.);L+=uSunE*s*(pow(d,240.)*.55+pow(d,24.)*.035);if(vK>1.5)L=L*.8+envRad(R,.05)*.35;put(L,p);outC.a=a;}
`;
// 影の描き込み：同じ頂点の式で奥行きだけ
const DEPTHF = /* glsl */`precision highp float;centroid in vec3 vW;out vec4 o;void main(){o=vec4(1.);}`;
function strands() { // 毛筋の画布：r 明暗, g 抜ける順（毛の無い所は 0）, b 一本の丸みによる傾き
  const W = 256, H = 512, d = new Uint8Array(W * H * 4), z = new Float32Array(W * H).fill(-1); let s = 7; const R = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < W * H; i++) { d[i * 4] = 40; d[i * 4 + 2] = 128; d[i * 4 + 3] = 255; }
  const wav = [1, 2, 3].map(() => [R() * 6.28, R() * 6.28]), N = 150; for (let n = 0; n < N; n++) { const x0 = R() * W, w = 0.9 + R() * 1.5, ph = R() * 6.28, am = 1 + R() * 5, de = R(), gr = 0.5 + 0.5 * Math.sin((x0 / W) * 6.2832 * 3 + wav[0][0]) * Math.sin((x0 / W) * 6.2832 * 5 + wav[1][0]), b = 0.30 + 0.40 * R() + 0.25 * gr + 0.10 * de, id = R(), y0 = R() * H, L = H * (0.45 + 0.75 * R()); for (let q = 0; q < Math.min(L, H); q++) { const y = Math.floor(y0 + q) % H, tp = L >= H ? 1 : Math.min(1, Math.min(q, L - q) / 26), xc = x0 + am * Math.sin((y / H) * 6.2832 + ph) + 1.6 * Math.sin((y / H) * 12.566 + ph * 2), ww = w * (0.35 + 0.65 * tp); for (let x = Math.floor(xc - ww - 1); x <= Math.ceil(xc + ww + 1); x++) { const u = (x - xc) / ww, cov = Math.min(1, Math.max(0, (1 - Math.abs(u)) * ww + 0.5)); if (cov <= 0) continue; const X = ((x % W) + W) % W, i = y * W + X; if (de < z[i]) continue; if (cov > 0.5) z[i] = de; const c = Math.min(1, cov), sh = b * (1 - 0.30 * u * u), o = i * 4; d[o] += (sh * 255 - d[o]) * c; d[o + 1] += (Math.max(0.10, id) * 255 - d[o + 1]) * c; d[o + 2] += ((0.5 + 0.42 * Math.max(-1, Math.min(1, u))) * 255 - d[o + 2]) * c; } } }
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.needsUpdate = true; return t; }
export function buildLook(data, S) { // S = { tP, tM, uMo, bones… }
  const { G, tex } = data, out = [], one = { value: 1 }, st = { value: strands() }; const cage = { value: new THREE.Vector3(S.NU, S.NV, S.cageRow) };
  const make = (name, geo, fs, o = {}) => { const e = G[geo], m = e.m, df = { ...(o.defines || {}) }, u = { tP: S.tP, uC: { value: new THREE.Vector3(...m.c) }, uE: { value: new THREE.Vector3(...m.e) }, uUV: { value: new THREE.Vector4(...(m.aU || [0, 0, 1, 1])) }, uCS: { value: new THREE.Vector4(...(m.cs || [1, 1, 1, 1])) }, ...(o.uniforms || {}) };
    if (m.a.aT) df.HAS_T = 1; if (m.a.aU) df.HAS_U = 1; if (m.a.aC) df.HAS_C = 1; if (m.a.aR) { df.CAGE = 1; u.uRR = { value: new THREE.Vector4(...m.aR) }; u.uCage = cage; } else if (m.a.aJ) df.SKIN = 1; else { df.RIGID = 1; u.uBone = { value: o.bone ?? m.bone }; } if (e.mo) { df.MORPH = 1; u.tM = { value: S.tM[geo] }; u.uMo = S.uMo; u.uMR = { value: S.tM[geo].userData.R }; }
    const vs = df.LAYER ? VS.replace('uniform vec4 uUV;', `uniform vec4 uUV;const float uLift=${(o.lift || 0).toFixed(4)};`) : VS; const M = mat({ vs, fs: FH + fs, uniforms: u, defines: df, side: o.side, transparent: o.transparent, depthWrite: o.depthWrite, a2c: o.a2c }); const mesh = new THREE.Mesh(e.g, M); mesh.name = 'princess.' + name; mesh.frustumCulled = false; if (o.order) mesh.renderOrder = o.order;
    let D = null; if (!o.noShadow) { D = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: M.uniforms, defines: df, side: THREE.DoubleSide, vertexShader: COMMON_V + vs, fragmentShader: DEPTHF }); } out.push({ mesh, depthMaterial: D, name }); return mesh; };
  const DS = THREE.DoubleSide;
  make('head', 'head', SKINF, { side: DS, defines: { FACE: 1 }, uniforms: { tA: { value: tex.head }, tG: { value: tex.headG }, tFA: { value: tex.face }, tFG: { value: tex.faceG }, uCrop: { value: new THREE.Vector4(0.77, 0.37, 0.96, 0.57) } } });
  make('body', 'body', SKINF, { side: DS, uniforms: { tA: { value: tex.body }, tG: { value: tex.headG } } });
  make('lash', 'lash', LASHF, { side: DS, noShadow: true });
  make('hull', 'hull', HAIRF, { defines: { HULL: 1 }, uniforms: { tS: st, tHA: { value: tex.hair }, tHB: { value: tex.hairN }, tHC: { value: tex.hairC } }, a2c: true }); make('cards', 'cards', HAIRF, { defines: { CARD: 1 }, uniforms: { tS: st }, side: DS, a2c: true, noShadow: true }); make('braid', 'braid', HAIRF, { uniforms: { tS: st }, noShadow: true });
  make('bodice', 'bodice', GOWNF, { defines: { BODICE: 1 }, side: DS }); make('sleeve', 'sleeve', GOWNF, { side: DS }); make('lace', 'lace', LACEF, { side: DS, a2c: true, noShadow: true }); make('bloomB', 'bloomB', BLOOMF, { side: DS, noShadow: true, a2c: true });
  make('trim', 'trim', JEWELF, { noShadow: true }); make('jewel', 'jewel', JEWELF, { side: DS }); make('key', 'key', JEWELF, { bone: S.keyBone, side: DS }); make('shoe', 'shoe', SHOEF, { side: DS });
  make('petti', 'petti', SATINF, { defines: { PETTI: 1, LAYER: 1 }, lift: -0.03, uniforms: { tN: { value: tex.satin }, uDark: { value: 0.8 } }, side: DS, noShadow: true }); make('satin', 'satin', SATINF, { defines: { LAYER: 1 }, uniforms: { tN: { value: tex.satin }, uDark: one }, side: DS });
  make('hem', 'hem', JEWELF, { defines: { LAYER: 1 }, noShadow: true }); make('bloom', 'bloom', BLOOMF, { side: DS, noShadow: true, a2c: true }); make('tulle', 'tulle', SATINF, { defines: { LAYER: 1, SHEER: 1 }, lift: 0.02, uniforms: { tN: { value: tex.tulle }, uDark: one }, transparent: true, depthWrite: false, order: 5, noShadow: true });
  // 目
  { const eg = new THREE.SphereGeometry(1, 32, 20), g = new THREE.BufferGeometry(); g.setAttribute('position', eg.attributes.position); g.setIndex(eg.index); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); S.eyes.forEach((c, i) => { const u = { tP: S.tP, uR: { value: S.eyeR }, uCt: { value: new THREE.Vector3(...c) }, uBone: { value: S.eyeBones[i] }, uHead: { value: S.headBone }, uBlink: { value: 0 }, uSd: { value: i ? -1 : 1 } }; const vs = `uniform highp sampler2D tP;uniform vec3 uCt;uniform float uR,uBone,uHead,uSd;uniform vec3 uSunDir;in vec3 position;centroid out vec3 vW,vN;centroid out vec3 vL;out vec3 vV,vS;centroid out vec2 vU;centroid out vec4 vC;void main(){int J=int(uBone+.5),K=int(uHead+.5);vec4 a=texelFetch(tP,ivec2(J,0),0),b=texelFetch(tP,ivec2(J,1),0),d=texelFetch(tP,ivec2(J,2),0);vec3 l=position*uR;vec4 q=vec4(l+uCt,1.);vW=vec3(dot(a,q),dot(b,q),dot(d,q));mat3 M=mat3(a.x,b.x,d.x,a.y,b.y,d.y,a.z,b.z,d.z);vN=M*position;vL=l;vV=(uCam-vW)*M;vS=uSunDir*M;vec3 ce=vec3(dot(a,vec4(uCt,1.)),dot(b,vec4(uCt,1.)),dot(d,vec4(uCt,1.)));vec3 h0=texelFetch(tP,ivec2(K,0),0).xyz,h1=texelFetch(tP,ivec2(K,1),0).xyz,h2=texelFetch(tP,ivec2(K,2),0).xyz;mat3 Hm=mat3(h0.x,h1.x,h2.x,h0.y,h1.y,h2.y,h0.z,h1.z,h2.z);vec3 e=(vW-ce)*Hm/uR;vC=vec4(1.,e.y,e.x*uSd,0.);vU=vec2(0.);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`; const M = mat({ vs, fs: FH + EYEF, uniforms: u }); const mesh = new THREE.Mesh(g, M); mesh.name = 'princess.eye' + i; mesh.frustumCulled = false; out.push({ mesh, depthMaterial: null, name: 'eye' + i }); }); }
  // 真珠
  { const e = G.beads, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const k of ['aP', 'aC', 'aJ', 'aW']) { const a = e.g.attributes[k]; g.setAttribute(k, new THREE.InstancedBufferAttribute(a.array, a.itemSize, a.normalized)); } g.instanceCount = e.m.nv; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); const M = mat({ vs: BEADV, fs: BEADF, uniforms: { tP: S.tP, uC: { value: new THREE.Vector3(...e.m.c) }, uE: { value: new THREE.Vector3(...e.m.e) } }, a2c: true }); const mesh = new THREE.Mesh(g, M); mesh.name = 'princess.beads'; mesh.frustumCulled = false; out.push({ mesh, depthMaterial: null, name: 'beads' }); }
  return out;
}
