// 中庭の描画：焼いた光の足し合わせ、日の通り道と絹の色、床の映り込み、空気に浮かぶ光の筋
'use strict';
const STONEF=`in vec2 uv;out vec4 o;float hs(vec2 p,float n){p=mod(p,n);return fract(sin(dot(p,vec2(127.1,311.7))+n)*43758.5453);}
float vn(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hs(i,n),hs(i+vec2(1,0),n),f.x),mix(hs(i+vec2(0,1),n),hs(i+vec2(1,1),n),f.x),f.y);}
float fb(vec2 u,float n){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vn(u*n,n);n*=2.;a*=.5;}return s;}
void main(){vec2 u=uv;float a=fb(u,4.),b=fb(u+.31,6.);vec2 w=u+vec2(fb(u+.17,3.)-.5,fb(u+.71,3.)-.5)*.34;float r1=abs(2.*fb(w,3.)-1.),r2=abs(2.*fb(w+.43,5.)-1.);float v=pow(1.-min(r1*3.4,1.),5.)*smoothstep(.38,.66,b)+.45*pow(1.-min(r2*4.,1.),6.)*smoothstep(.42,.66,a);o=vec4(a,v,fb(u+.11,64.),smoothstep(.4,.75,b));}`;
// 空と遠くの庭を一枚の円筒に描く：午後の空、柔らかな雲、霞んだ丘、糸杉、刈り込みの生垣
const PANOF=`in vec2 uv;out vec4 o;uniform vec3 uSunD,uSunE,uZ,uH,uG;${G_COL}${G_NOISE}
void main(){float az=(uv.x-.5)*6.2831853,y=uv.y*2.-1.;y=sign(y)*pow(abs(y),1./.6);float r=sqrt(max(1.-y*y,0.));vec3 d=vec3(sin(az)*r,y,cos(az)*r);float m=max(dot(d,uSunD),0.),e=max(y,0.);
 vec3 c=mix(uZ,uH,pow(1.-e,3.6)*.62+.38*pow(1.-e,14.))+uG*(pow(m,6.)*.35+pow(m,48.)*.55);
 {vec2 p=d.xz/(e+.16);float n=fbm(vec3(p*1.15,2.))+.32*(fbm(vec3(p*4.7,5.))-.5);float k=smoothstep(.50,.78,n)*smoothstep(.02,.26,e);float s=fbm(vec3(p*1.15+uSunD.xz*.16,2.));vec3 cl=mix(uH*.86,uSunE*.34+uH*.42,clamp(.55+(n-s)*2.6,0.,1.));c=mix(c,cl,k*.80);}
 vec3 hz=mix(uH*.92,uSunE*.26+uH*.30,pow(m,2.)*.8);
 #define A(f,s) (fbm(vec3(sin(az)*f+s,cos(az)*f,s))-.5)
 float h1=.050+.085*A(2.2,3.)+.018*A(9.,1.),h2=.022+.070*A(3.1,8.)+.012*A(17.,2.);float w=.0012;
 c=mix(c,mix(lch(.70,.045,245.),hz,.62),smoothstep(h1+w,h1-w,y));c=mix(c,mix(lch(.62,.055,170.),hz,.44)*(1.+.25*A(60.,4.)),smoothstep(h2+w,h2-w,y));
 // 中景：木立。樹冠をひとつずつ、丸みと葉のかたまりで。奥ほど霞む
 if(y<.075&&y>-.075)for(int L=0;L<4;L++){float fl=float(L),N=L==0?330.:L==1?230.:L==2?170.:118.,bs=.004-.010*fl,sz=.013+.0052*fl;vec3 bc=vec3(0.);float bz=-1.;
  float u=(uv.x+fl*.037)*N;
  for(int j=0;j<2;j++)for(int i=-2;i<=2;i++){float id=mod(floor(u)+float(i),N),h=h13(vec3(id,fl+float(j)*9.,2.)),h2=h13(vec3(id,fl+float(j)*9.,7.));float ca=((floor(u)+float(i)+.5)/N-fl*.037-.5)*6.2831853,g0=vn(vec3(sin(ca)*(7.+fl)+fl*7.,cos(ca)*(7.+fl),fl*3.));if(L==3&&g0<.55)continue;float cx=(floor(u)+float(i)+.5+(h-.5)*.9-u)/N*6.2831853,rx=sz*(.60+.55*h2)*(L==3?.55+.45*smoothstep(.55,.72,g0):1.),ry=rx*(.85+.45*h);float cy_=bs+sz*(j==0?(.15+1.0*(g0-.25)+.45*h):-.55);vec2 q=vec2(-cx/rx,(y-cy_)/ry);float n=fbm(vec3(az*230.,y*230.,id))-.5,n2=vn(vec3(az*620.,y*620.,id))-.5;float r2=dot(q,q)*(1.+n*.95+n2*.30);if(q.y<0.)r2=min(r2,q.x*q.x*(1.+n*.8));if(r2>1.)continue;float z=sqrt(1.-r2)+h*.5+float(j)*.35;if(z>bz){bz=z;vec3 tN=normalize(vec3(q.x,max(q.y,-.6)+.25,.7*sqrt(1.-r2)));float sa=az-atan(uSunD.x,uSunD.z);vec3 sl=normalize(vec3(-sin(sa),uSunD.y*1.4,-cos(sa)*.75));float li=max(dot(tN,sl),0.);float lf=clamp(.55+n*1.7+n2*.7,0.,1.);bc=mix(lch(.40,.050,156.),lch(.55,.070,136.),lf*(.45+.55*clamp(q.y*.6+.5,0.,1.)))*(.95+.1*h2)+lch(.60,.090,118.)*li*(.35+.85*lf)*1.05;bc*=mix(.62,1.,smoothstep(-1.1,.1,q.y));}}
  if(bz>-1.)c=mix(bc*1.22,hz,L==0?.60:L==1?.46:L==2?.33:.22);}
 // 遠い野：低い生垣と牧草地の帯。近くは別に描く庭へ引きつぐ
 {float g=-y;if(g>.004){vec2 p=vec2(sin(az),cos(az))*(3.4/g);vec3 gr=lch(.74,.080,122.)*(.84+.40*fbm(vec3(p*.12,1.)))*(.92+.16*fbm(vec3(p*.9,4.)));vec2 cl=floor(p/34.);gr*=.90+.20*h13(vec3(cl,3.));float k=smoothstep(.030,.052,g);c=mix(c,mix(gr*1.25,hz,.16+.42*exp(-g*22.)),k);}}
 o=vec4(sqrt(clamp(c,0.,4.)*.25),1.);}`;
const COMPF=`in vec2 uv;out vec4 o;uniform sampler2D uPos,uBase;uniform sampler2DArray uSl;uniform vec4 uSm;uniform vec3 uLo,uHi,uSunE;uniform vec3 uA0[8],uA1[8],uE0[8],uE1[8],uK0[8],uK1[8],uFa[8],uFb[8];uniform float uTm[8];uniform float uSunK;${G_NOISE}
float seg(vec3 p,vec3 a,vec3 b){vec3 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*t);}
void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec3 p=uLo+(uHi-uLo)*texelFetch(uPos,q,0).xyz;vec3 b=texelFetch(uBase,q,0).rgb;float nz=(vn(p*1.1)-.5)*1.5+(vn(p*3.7)-.5)*.5;
 for(int k=0;k<8;k++){vec4 s=texelFetch(uSl,ivec3(q,k),0);s*=s*uSm;float f0=1.,f1=1.;if(uTm[k]<16.){float d=max(seg(p,uFa[k],uFb[k])+nz,0.);f0=smoothstep(0.,1.,(uTm[k]-d*.55)/1.5);f1=smoothstep(0.,1.,(uTm[k]-1.1-d*.80)/2.6);}
  b+=uSunK*uSunE*(mix(uA0[k],uA1[k],f0)*s.x+mix(uA0[k],uA1[k],f1)*s.y)+mix(uE0[k],uE1[k],f0)*s.z+mix(uK0[k],uK1[k],f0)*s.w;}o=vec4(b,1.);}`;
const WVS=`layout(location=0)in vec3 aP;layout(location=1)in vec2 aN;layout(location=2)in vec4 aC;layout(location=3)in vec2 aU;layout(location=4)in vec2 aS;
#ifdef INST
layout(location=5)in vec4 i0;layout(location=6)in vec4 i1;layout(location=7)in vec4 i2;layout(location=8)in vec4 iK;layout(location=9)in vec3 aP2;layout(location=10)in vec2 aN2;uniform int uL,uNv,uCube,uTwo;uniform float uBud[5];uniform vec3 uBudC[5],uFruC[3];uniform highp sampler2D uLM;
#endif
uniform mat4 uVP;uniform vec3 uGlo,uGex;uniform float uTime;uniform vec2 uLMs;out vec3 vP,vN,vC,vH,vHb;out vec2 vU,vS;flat out int vM;
vec3 oct(vec2 e){e*=32767./32000.;vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x>=0.?1.:-1.,v.y>=0.?1.:-1.);return normalize(v);}
#ifdef INST
vec3 lf(int i){return texelFetch(uLM,ivec2(i&1023,i>>10),0).rgb;}
vec3 cb(int b,vec3 n){vec3 w=n*n;return lf(b+(n.x>0.?0:1))*w.x+lf(b+(n.y>0.?2:3))*w.y+lf(b+(n.z>0.?4:5))*w.z;}
#endif
void main(){vec3 p=uGlo+aP*uGex,n=oct(aN);vC=aC.rgb*aC.rgb;vM=int(aC.a*255.+.5);vH=vHb=vec3(0.);
#ifdef INST
 if(vM==12){float k=uBud[gl_InstanceID/15];k=clamp(k*1.6-.6*fract(float(gl_InstanceID)*.618),0.,1.);k=k*k*(3.-2.*k);p=mix(uGlo+aP2*uGex,p,k);n=normalize(mix(oct(aN2),n,k));}
 vec4 q=vec4(p,1.);vec3 w=vec3(dot(i0,q),dot(i1,q),dot(i2,q));n=normalize(vec3(dot(i0.xyz,n),dot(i1.xyz,n),dot(i2.xyz,n)));vC*=iK.rgb*2.0079;if(vM==12)vC*=uBudC[gl_InstanceID/15];else if(vM==11){vec3 k=uFruC[gl_InstanceID/15];if(k.r>=0.){float y=dot(vC,vec3(.3,.55,.15));vC=mix(vC,k*(y*.7+.34),.88);}}
 if(uCube>0){int b=uL+gl_InstanceID*6;vH=cb(b,n);vHb=cb(b,-n);}else{int b=uL+gl_InstanceID*uNv*(1+uTwo)+gl_VertexID;vH=lf(b);vHb=uTwo>0?lf(b+uNv):vH;}
 if(vM==10||vM==12){float s=sin(uTime*1.3+w.x*2.1+w.z*1.7)+.5*sin(uTime*2.9+float(gl_InstanceID));w+=vec3(.0035,.0012,.003)*s*(p.z*8.+.6);}
 p=w;vU=vec2(0.);vS=vec2(0.);
#else
 vU=aU*(65535./32.)*uLMs;vS=aS*80.-40.;
#endif
 vP=p;vN=n;gl_Position=uVP*vec4(p,1.);}`;
const WFS=`in vec3 vP,vN,vC,vH,vHb;in vec2 vU,vS;flat in int vM;out vec4 o;uniform highp sampler2D uLM;uniform sampler2D uSunT,uStone,uMir;uniform vec2 uSunUV;uniform vec3 uEye,uTau;uniform float uOut,uClip,uMirK;uniform vec2 uRes;uniform int uTwoS;${G_COL}${G_NOISE}${G_SUN}${G_ENV}${G_MAGIC}
#ifndef INST
uniform sampler2D uVine,uBlm;uniform int uVn;${G_VINE}
#endif
float ggx(vec3 n,vec3 v,vec3 l,float r){vec3 h=normalize(v+l);float a=r*r,a2=a*a,nh=max(dot(n,h),0.),nv=max(dot(n,v),.05),nl=max(dot(n,l),0.),d=nh*nh*(a2-1.)+1.;float D=a2/(d*d),k=a*.5;return D*nl/(4.*(nv*(1.-k)+k)*(nl*(1.-k)+k));}
float fres(float f0,float c){return f0+(1.-f0)*pow(1.-clamp(c,0.,1.),5.);}
vec3 veins(vec2 s,vec3 a,float k){vec4 t=texture(uStone,s*.23),t2=texture(uStone,s*.071+.37);float v=t.g*.55+t2.g*.75;a*=1.+(t.r-.5)*.07*k+(t2.r-.5)*.09*k+(t.b-.5)*.025;return a*mix(vec3(1.),vec3(.70,.72,.79),clamp(v*.62*k,0.,.75))*mix(vec3(1.),vec3(1.03,.985,.93),t2.a*.5*k);}
#define BD(v,lo,hi) (smoothstep(lo-w,lo+w,v)-smoothstep(hi-w,hi+w,v))
vec3 inlay(vec2 p){vec3 a=lch(.925,.005,230.),b=lch(.855,.014,65.),r=lch(.74,.062,22.),g=lch(.72,.040,195.);float w=clamp((fwidth(p.x)+fwidth(p.y))*.5,.0006,.05);vec2 c=floor(p/.625);vec3 k=mix(a,b,mod(c.x+c.y,2.)*.55);vec2 q=abs(p);float e=4.56-max(q.x,q.y),s=q.x>q.y?p.y:p.x;k=mix(k,r*.45+a*.55,BD(e,0.,.24));k=mix(k,a,BD(e,.022,.036)+BD(e,.204,.218));float z=abs(fract(s/.48)-.5)*.48+abs(e-.12);k=mix(k,g,1.-smoothstep(.060-w,.060+w,z));k=mix(k,a,1.-smoothstep(.024-w,.024+w,z));
 vec2 f=p-vec2(1.875,1.25);float d=length(f);k=mix(k,a,BD(d,1.0,1.66));k=mix(k,g,BD(d,1.30,1.44));k=mix(k,r,BD(d,1.60,1.655));float n=26.,t=abs(fract(atan(f.y,f.x)/6.2831853*n)-.5)*6.2831853/n*d+abs(d-1.52)*1.25;k=mix(k,r,1.-smoothstep(.074-w,.074+w,t));return mix(k,a,1.-smoothstep(.034-w,.034+w,t));}
vec3 tile(vec2 p,vec3 a,out float gr){vec2 c=floor(p/.625),f=fract(p/.625);float h=fract(sin(dot(c,vec2(12.98,78.2)))*43758.5);vec2 q=(h>.5?p.yx:p)+h*17.;vec2 e=min(f,1.-f)*.625;vec2 w=fwidth(p)*.75;float j=1.-min(smoothstep(.0012,.0012+w.x+.0012,e.x),smoothstep(.0012,.0012+w.y+.0012,e.y));gr=j*clamp(.004/max(w.x+w.y,.002),.25,1.);a=veins(q,a,1.15)*(1.+(h-.5)*.05);return a*(1.-.42*gr);}
void main(){if(vP.y<uClip)discard;vec3 V=normalize(uEye-vP),N=normalize(vN);vec3 A=vC,H,Ht;float vis;bool bk=false;
#ifdef INST
 bk=uTwoS>0&&!gl_FrontFacing;if(bk)N=-N;if(uTwoS>0){H=dot(N,vN)>=0.?vH:vHb;Ht=dot(N,vN)>=0.?vHb:vH;}else{H=vH;Ht=vHb;}vis=statVis(vP,N);
#else
 H=texture(uLM,vU).rgb;Ht=H;vis=texture(uSunT,vU*uSunUV).r;
#endif
 if(uTwoS==0&&dot(N,V)<0.)N=normalize(N-V*dot(N,V)*1.02);
 float ndl=dot(N,uSunD),nv=max(dot(N,V),.001),gr=0.;vec3 S=uSunC*vis;
 if(vP.x>-5.6&&vP.z>-5.6&&vis>.002){S*=silkT(vP);S*=herVis(vP,N);}
 if(vM==0){A=veins(vS,A,1.9);if(abs(N.y)<.3&&vP.y>.02&&abs(fract(vS.x*7.)-.5)<9.){vec2 q=vec2(abs(N.x)>.6?vP.z:vP.x,vP.y);}}
 else if(vM==5)A=veins(vP.xy+vP.zz*.7,A,1.2);
 else if(vM==1){if(max(vP.x,vP.z)<5.24&&min(vP.x,vP.z)>-5.34)A=inlay(vP.xz);A=tile(vP.xz,A,gr);}
 else if(vM==2){vec4 t=texture(uStone,vS*.31);A*=1.+(t.r-.5)*.10+(t.b-.5)*.012;}
 else if(vM==3){A*=.90+.2*texture(uStone,vS*.6).b;}
 else if(vM==4){float g=texture(uStone,vec2(vS.x*2.2,vS.y*.12)).r;A*=.72+.62*g;}
 else if(vM==6){vec2 q=vS/.032,f=fract(q)-.5,c=floor(q);float h=fract(sin(dot(c,vec2(12.98,78.2)))*43758.5);float w=max(fwidth(q.x),fwidth(q.y));float j=smoothstep(.40,.48+w,max(abs(f.x),abs(f.y)));A=mix(A*(.62+.75*h)*mix(vec3(1.),vec3(.75,1.,1.25),fract(h*7.)),vec3(.62,.70,.70),j*clamp(1.2-w,0.,1.));}
 else if(vM==7)A*=.86+.3*texture(uStone,vS*.6).r;
#ifndef INST
 if(uVn>0){vec3 b=texture(uBlm,vU*uSunUV).rgb;vec3 an=abs(N);vec2 q=uVn==1?vP.xz:uVn==3?vS:an.y>.7?vP.xz:an.x>an.z?vP.zy:vP.xy,gx=dFdx(q)*.4,gy=dFdy(q)*.4;if(max(b.r,max(b.g,b.b))>.03)A=vine(A,q,gx,gy,b);}
#endif
 else if(vM==8)A*=.55+.9*texture(uStone,vP.xz*2.7).b;
 vec3 c=A*(H+S*max(ndl,0.)+magic(vP,N));
 if(uTwoS>0){vec3 t=uTau*vC/max(max(vC.r,vC.g),max(vC.b,.01));c+=t*(Ht+S*max(-ndl,0.));}
 vec3 sp=vec3(0.),R=reflect(-V,N);
 if(vM==0||vM==5||vM==2)sp=S*ggx(N,V,uSunD,.36)*.040+env(R,.55)*fres(.03,nv)*.30*clamp(dot(H,vec3(.8)),.1,1.);
 else if(vM==3)sp=H*fres(.02,nv)*.2;
 else if(vM==1){float F=fres(.045,nv);if(uMirK>0.){vec2 u=gl_FragCoord.xy/uRes;vec2 j=(texture(uStone,vP.xz*.9).ra-.5)*.006;vec3 g=textureLod(uMir,u+j,1.6).rgb,g2=textureLod(uMir,u+j,3.).rgb;g=g*g*4.*.65+g2*g2*4.*.35;sp=g*F*(1.-.8*gr)*.95;}else sp=env(R,.25)*F*.7;sp+=S*(S/max(max(S.r,max(S.g,S.b)),1e-3))*min(ggx(N,V,uSunD,.26)*F*.62,.55);c*=1.-F*.7;}
 else if(vM==4)sp=S*ggx(N,V,uSunD,.4)*.045+H*fres(.03,nv)*.35;
 else if(vM==6)sp=env(R,.1)*fres(.04,nv)*.7;
 else if(vM==7)sp=S*ggx(N,V,uSunD,.55)*.04+H*fres(.03,nv)*.3;
 else if(vM==10)sp=S*ggx(N,V,uSunD,.44)*.040+H*fres(.035,nv)*.45;
 else if(vM==11)sp=S*ggx(N,V,uSunD,.38)*.045+H*fres(.04,nv)*.4;
 else if(vM==12)sp=(S*max(ndl+.2,0.)*.2+H)*pow(1.-nv,3.)*.12;
 c=max(c+sp,vec3(0.));o=vec4(uOut>.5?sqrt(min(c,4.)*.25):develop(c),1.);}`;
// 光の染みの地図：染まった日が当たる石、注いだ光が触れた石に、色が少しずつ溜まる。日が去れば、ゆっくり白へ戻る
const BLOOMF=`in vec2 uv;out vec4 o;uniform sampler2D uPos,uLM,uSunT;uniform vec3 uLo,uHi,uNeu;uniform float uGa,uK,uDec;uniform vec4 uBo[6];uniform vec3 uBc[6];uniform int uBn;${G_NOISE}${G_SUN}
float mx(vec3 c){return max(c.r,max(c.g,c.b));}float mn(vec3 c){return min(c.r,min(c.g,c.b));}
void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec3 p=uLo+(uHi-uLo)*texelFetch(uPos,q,0).xyz;float vis=texture(uSunT,uv).r,w=0.;vec3 C=vec3(0.);
 if(vis>.03){vec3 T=silkT(p);float a=mx(T);w=smoothstep(.10,.55,vis)*smoothstep(.16,.40,(a-mn(T))/a);C=T/a*w;}
 if(uGa>0.){vec3 l=texelFetch(uLM,q,0).rgb/uNeu;float a=max(mx(l),1e-4),e=smoothstep(.05,.20,(a-mn(l))/a)*uGa*(1.-w)*(p.y<.06?.30+.45*smoothstep(.42,.62,vn(p*.62+3.)):1.)*smoothstep(3.1,1.2,p.y+(vn(p*vec3(1.3,.5,1.3)+9.)-.5)*1.9);l=pow(l/a,vec3(1.7));C+=l/mx(l)*e;w+=e;}
 float n=(vn(p*2.3)-.5)*.42+(vn(p*7.1)-.5)*.16;for(int i=0;i<6;i++){if(i>=uBn)break;float e=1.-smoothstep(uBo[i].w-.22,uBo[i].w+.03,distance(p,uBo[i].xyz)+n);C=mix(C,uBc[i],e);w=max(w,e);}
 o=vec4(C*uK,w*uK+uDec*(1.-w));}`;
const DEPF=`void main(){}`;
const SKYVS='uniform mat4 uInv;out vec3 vD;void main(){vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;vec4 a=uInv*vec4(q,1.,1.),b=uInv*vec4(q,-1.,1.);vD=a.xyz/a.w-b.xyz/b.w;gl_Position=vec4(q,.99999,1.);}';
const SKYFS=`in vec3 vD;out vec4 o;uniform float uOut,uPix;uniform vec3 uSunD,uSunC;${G_COL}${G_SKY}void main(){vec3 d=normalize(vD);float a=atan(d.x,d.z)*.15915494+.5;vec2 u=vec2(a,skyV(d.y));vec4 s=textureGrad(uSky,u,vec2(uPix*.16,0.),vec2(0.,uPix*1.1));vec3 c=s.rgb*s.rgb*4.;float m=dot(d,uSunD);c+=uSunC*(smoothstep(.99985,.99994,m)*8.+pow(max(m,0.),900.)*.8);o=vec4(uOut>.5?sqrt(min(c,4.)*.25):develop(c),1.);}`;
// 空気に浮かぶ光の筋：中庭の箱の中だけを短く歩く
const SHAFTF=`in vec2 uv;out vec4 o;uniform sampler2D uDep;uniform mat4 uInv;uniform vec3 uEye;uniform float uSeed,uShK;${G_NOISE}${G_SUN}
void main(){float z=textureLod(uDep,uv,0.).r;vec4 h=uInv*vec4(uv*2.-1.,z*2.-1.,1.);vec3 p=h.xyz/h.w,d=p-uEye;float L=length(d);d/=L;vec3 a=(vec3(-5.,0.,-5.)-uEye)/d,b=(vec3(5.,7.,5.)-uEye)/d;vec3 lo=min(a,b),hi=max(a,b);float t0=max(max(lo.x,lo.y),max(lo.z,0.)),t1=min(min(hi.x,hi.y),min(hi.z,L));if(t1<=t0){o=vec4(0.);return;}
 const int N=18;float dt=(t1-t0)/float(N),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uSeed);vec3 s=vec3(0.);for(int i=0;i<N;i++){vec3 q=uEye+d*(t0+dt*(float(i)+j));vec3 m=(uSunM*vec4(q,1.)).xyz*.5+.5;float v=texture(uStat,vec3(m.xy,m.z-.001));if(v>0.){vec4 k=textureLod(uSilk,m.xy,1.5);float w=.75+.5*vn(q*vec3(1.1,.8,1.1)+uTime2()*vec3(.05,.03,.02));s+=mix(vec3(1.),k.rgb,smoothstep(.004,.016,m.z-k.a))*v*w;}}
 float mu=dot(d,uSunD);float ph=.35+.65*pow(max(mu*.5+.5,0.),4.);o=vec4(sqrt(uSunC*s*dt*ph*uShK),1.);}`.replace('uTime2()','uSeed2');
const BLURF=`in vec2 uv;out vec4 o;uniform sampler2D uT;uniform vec2 uPx;uniform int uM;void main(){if(uM==0){vec3 s=vec3(0.);float w=0.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){float k=(3.-abs(float(x)))*(3.-abs(float(y)));vec3 c=textureLod(uT,uv+vec2(x,y)*uPx,0.).rgb;s+=c*c*k;w+=k;}o=vec4(sqrt(s/w),1.);}else if(uM==1){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec3 c=textureLod(uT,uv+(vec2(i&1,i>>1)*2.-1.)*uPx,0.).rgb;s+=c*c;}s*=.25;o=vec4(s,1.);}else{vec3 s=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){float k=exp(-float(i*i)/14.);s+=textureLod(uT,uv+uPx*float(i),0.).rgb*k;w+=k;}o=vec4(s/w,1.);}}`;
const POSTF=`in vec2 uv;out vec4 o;uniform sampler2D uT,uSh,uBl;uniform float uSeed,uShOn,uFade;uniform vec2 uPx;void main(){vec3 c=textureLod(uT,uv,0.).rgb;if(uShOn>0.){vec3 s=textureLod(uSh,uv,0.).rgb;s*=s;s=sqrt(s/(1.+s))*sqrt(s);c=1.-(1.-c)*(1.-min(s,vec3(.6)));}vec3 b=textureLod(uBl,uv,0.).rgb;vec3 g=max(b-.42,0.);c=1.-(1.-c)*(1.-g*.16);c=mix(c,sqrt(b),.03);vec2 v=uv-.5;c*=1.-dot(v,v)*.17;c=mix(vec3(.94,.925,.90),c,uFade);float n=fract(52.9829189*fract(dot(gl_FragCoord.xy+uSeed,vec2(.06711056,.00583715))));c=clamp(c,.012,.985);vec3 q=floor((c+(n-.5)/255.)*255.+.5);/* たまたま灰に丸まる点にも、かすかな暖かさを残す */if(q.r==q.g&&q.g==q.b)q.b-=1.;o=vec4(q/255.,1.);}`;
class World{
  constructor(cv){const G=this.G=new GLX(cv),g=this.g=G.g;this.cv=cv;this.pr={stone:G.prog(QVS,STONEF),pano:G.prog(QVS,PANOF),comp:G.prog(QVS,COMPF),st:G.prog(WVS,WFS),inst:G.prog(WVS,WFS,'#define INST'),dst:G.prog(WVS,DEPF),dinst:G.prog(WVS,DEPF,'#define INST'),sky:G.prog(SKYVS,SKYFS),shaft:G.prog(QVS,SHAFTF.replace('uSeed,uShK;','uSeed,uShK;uniform float uSeed2;')),blur:G.prog(QVS,BLURF),post:G.prog(QVS,POSTF),bloom:G.prog(QVS,BLOOMF)};this.pours=[];this.blT=0;this.blS=0;this.ga=0;this.tau=70;this.hold=[0,0,0,0];this.holdC=[0,0,0];this.wat=[0,0,0];
    this.actors=[];this.q={scale:1,ms:4,mir:.5,sh:4,cap:2.2e6};this.bud=new Float32Array(5);this.budC=new Float32Array(15).fill(1);this.fruC=new Float32Array(9).fill(-1);this.exp=.415;this.sunK=1;this.dirty=true;this.first=true;this.frame=0;}
  async load(u8,vine,cb=()=>{}){const G=this.G,g=this.g,P=this.P=new Pack(u8),m=this.m=P.m,AT=m.AT,HT=m.HT,HU=m.HU;
    // 光の地図
    const pos=PK_.u8rows((await P.raw('pos')).subarray(0),AT),n=AT*HT,rgba=new Uint8Array(n*4);
    {const raw=await P.raw('pos');for(let i=0;i<n;i++){rgba[i*4]=pos[i];rgba[i*4+1]=pos[i+n];rgba[i*4+2]=pos[i+2*n];rgba[i*4+3]=raw[i+3*n];}}this.tPos=G.tex(AT,HT,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,rgba,{near:1});cb(.1);
    {const Y=PK_.join2(await P.raw('baseY')),R=PK_.u8rows(await P.raw('baseR'),AT),B=PK_.u8rows(await P.raw('baseB'),AT),o=new Float32Array(n*3),lut=new Float32Array(4096);for(let i=0;i<4096;i++)lut[i]=Math.pow(2,i/4095*18-14);for(let i=0;i<n;i++){let y=Y[i];y=(y>>>1)^-(y&1);Y[i]=(i%AT?Y[i-1]+y:y)&65535;const l=lut[Y[i]&4095];o[i*3]=l*R[i]/100;o[i*3+1]=l;o[i*3+2]=l*B[i]/80;}this.tBase=G.tex(AT,HT,g.RGB9_E5,g.RGB,g.FLOAT,o,{near:1});}cb(.2);
    this.tSl=G.tex(AT,HT,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,null,{near:1,layers:8});for(let k=0;k<8;k++){const b=PK_.u8rows(await P.raw('slot'+k),AT);for(let i=0;i<n;i++){rgba[i*4]=b[i];rgba[i*4+1]=b[i+n];rgba[i*4+2]=b[i+2*n];rgba[i*4+3]=b[i+3*n];}g.bindTexture(g.TEXTURE_2D_ARRAY,this.tSl.t);g.texSubImage3D(g.TEXTURE_2D_ARRAY,0,0,0,k,AT,HT,1,g.RGBA,g.UNSIGNED_BYTE,rgba);cb(.2+.05*k);}
    this.tSun=G.tex(AT*2,HU*2,g.R8,g.RED,g.UNSIGNED_BYTE,PK_.u8rows(await P.raw('sun'),AT*2));this.tLM=G.tex(AT,HT,g.RGBA16F,g.RGBA,g.HALF_FLOAT,null);this.fLM=G.fbo(this.tLM);this.ustep=[1/AT,1/HT];this.sunUV=[1/AT,1/HU];
    {const h=new Uint16Array((await P.raw('probe')).buffer);this.prb=new Float32Array(h.length);for(let i=0;i<h.length;i++)this.prb[i]=H2(h[i]);}
    // 形
    const attr=async(k,b)=>{const p=PK_.cols(PK_.join2(await P.raw(k+'.p')),3),N=new Int16Array(PK_.cols(PK_.join2(await P.raw(k+'.n')),2).buffer);G.attr(0,G.buf(p),3,g.UNSIGNED_SHORT,true);G.attr(1,G.buf(N),2,g.SHORT,true);G.attr(2,G.buf(PK_.cols(await P.raw(k+'.c'),4)),4,g.UNSIGNED_BYTE,true);return p;};
    {const v=g.createVertexArray();g.bindVertexArray(v);await attr('st');G.attr(3,G.buf(PK_.cols(PK_.join2(await P.raw('st.u')),2)),2,g.UNSIGNED_SHORT,true);G.attr(4,G.buf(PK_.cols(PK_.join2(await P.raw('st.s')),2)),2,g.UNSIGNED_SHORT,true);G.buf(PK_.idx(await P.raw('st.i')),g.ELEMENT_ARRAY_BUFFER);this.st={v,...m.static};this.grp={};for(const[a,o,c]of m.groups)this.grp[a]=[o,c];}cb(.7);
    this.ins=[];for(const i of m.inst){const k='i_'+i.name,v=g.createVertexArray();g.bindVertexArray(v);const p=await attr(k);let M=await P.raw(k+'.m'),K=await P.raw(k+'.k');if(M){M=PK_.cols(PK_.join4(M),12);M=new Float32Array(M.buffer);}else M=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0]);if(!K)K=new Uint8Array(i.n*3).fill(127);const b=G.buf(M);for(let r=0;r<3;r++)G.attr(5+r,b,4,g.FLOAT,false,48,r*16,1);G.attr(8,G.buf(K),3,g.UNSIGNED_BYTE,true,0,0,1);const p2=await P.raw(k+'.p2');if(p2){G.attr(9,G.buf(PK_.cols(PK_.join2(p2),3)),3,g.UNSIGNED_SHORT,true);G.attr(10,G.buf(new Int16Array(PK_.cols(PK_.join2(await P.raw(k+'.n2')),2).buffer)),2,g.SHORT,true);}G.buf(PK_.idx(await P.raw(k+'.i')),g.ELEMENT_ARRAY_BUFFER);this.ins.push({...i,v,M});}g.bindVertexArray(null);cb(.85);this.P=null;
    // 光の値
    const L=m.light;this.L=L;this.sunD=L.sun_dir;this.sunE=L.sun_e;this.slot=[];for(let k=0;k<8;k++){const s=L['slot'+k],c=s.slice(0,3),d=s.slice(3,6),nn=s.slice(6,9),y0=s[9],top=s[10]+s[11];const f=y=>[c[0]-this.sunD[0]/this.sunD[1]*y,0,c[2]-this.sunD[2]/this.sunD[1]*y];this.slot.push({c,d,n:nn,y0,ys:s[10],r:s[11],top,fa:f(y0),fb:f(top),A0:[1,1,1],A1:[1,1,1],E0:[0,0,0],E1:[0,0,0],K0:[1,1,1],K1:[1,1,1],t:99});}
    const sk=[0,1,2].map(i=>L.sky_zenith[i]*.30+L.sky_horizon[i]*.45+L.sky_ground[i]*.35),l=sk[0]*.2126+sk[1]*.7152+sk[2]*.0722;this.skyT=sk.map(x=>x/l);for(const s of this.slot)s.K0=s.K1=this.skyT;
    // 日から見た行列（中庭の中を覆う）
    {const z=this.sunD,e=v3.mul(z,30),V=M4.look(e,[0,0,0]);let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const x of[-5.6,7.4])for(const y of[-.1,8.7])for(const zz of[-5.6,7.4]){const p=M4.pt(V,[x,y,zz]);for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i]);}}this.sunM=M4.mul(M4.ortho(lo[0],hi[0],lo[1],hi[1],-hi[2]-9,-lo[2]),V);this.sunV=V;}
    this.tStat=G.tex(2048,2048,g.DEPTH_COMPONENT24,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null,{cmp:1});this.fStat=G.fbo(null,this.tStat);this.tHer=G.tex(1024,1024,g.DEPTH_COMPONENT24,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null,{cmp:1});this.fHer=G.fbo(null,this.tHer);this.herM=M4.ortho(-1,1,-1,1,-1,1);
    this.tSilk=G.tex(1024,1024,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,null,{mip:1});this.fSilk=G.fbo(this.tSilk);this.tSilkM=G.tex(1536,1536,g.RGBA16F,g.RGBA,g.HALF_FLOAT,null,{near:1});this.fSilkM=G.fbo(this.tSilkM);
    this.tStone=G.tex(1024,1024,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,null,{rep:1,mip:1,aniso:8});this.quad(this.pr.stone,G.fbo(this.tStone),1024,1024,{});g.bindTexture(g.TEXTURE_2D,this.tStone.t);g.generateMipmap(g.TEXTURE_2D);
    const SW=Math.min(8192,g.getParameter(g.MAX_TEXTURE_SIZE));this.tSky=G.tex(SW,1024,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,null,{mip:1,repS:1});this.quad(this.pr.pano,G.fbo(this.tSky),SW,1024,{uSunD:this.sunD,uSunE:this.sunE,uZ:v3.mul(lch(.66,.098,246),1.62),uH:v3.mul(lch(.93,.026,150),1.66),uG:L.sky_glow,uExp:1});g.bindTexture(g.TEXTURE_2D,this.tSky.t);g.generateMipmap(g.TEXTURE_2D);
    // 象嵌の下絵と、光の染みの地図
    {const N=2048,n=N*N,o=new Uint8Array(n*4);for(let k=0;k<4;k++){let i=k*n,q=k;for(let y=0;y<N;y++){let a=0;for(let x=0;x<N;x++,i++,q+=4){a=(a+vine[i])&255;o[q]=a;}}}this.tVine=G.tex(N,N,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,o,{rep:1,mip:1,aniso:8});}
    this.tBlm=G.tex(AT,HU,g.RGBA16F,g.RGBA,g.HALF_FLOAT,null);this.fBlm=G.fbo(this.tBlm);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);
    // 続けて描けるように、模様の乗る面をまとめておく
    {const V={floor:1,lfloor:1,wall:2,twall:2,inner:2,column:3};this.runs=[];for(const[a,o,c]of m.groups){const k=V[a]||0,l=this.runs[this.runs.length-1];if(l&&l[0]===k)l[2]+=c;else this.runs.push([k,o,c]);}}
    // 映り込みの箱
    {const t=g.createTexture(),k=g.TEXTURE_CUBE_MAP;g.bindTexture(k,t);for(let i=0;i<6;i++)g.texImage2D(g.TEXTURE_CUBE_MAP_POSITIVE_X+i,0,g.RGBA8,128,128,0,g.RGBA,g.UNSIGNED_BYTE,null);g.texParameteri(k,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(k,g.TEXTURE_MAG_FILTER,g.LINEAR);g.generateMipmap(k);this.tEnv={t,k};this.fEnv=[];const d=G.depth(128,128);for(let i=0;i<6;i++){const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_CUBE_MAP_POSITIVE_X+i,t,0);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,d.rb);this.fEnv.push(f);}}
    // 動くものを照らす場の格子：6 方向を奥行きに積む
    const pr=m.probe;this.pdim=[pr.x.length,pr.y.length,pr.z.length];this.pY=new Float32Array(8);pr.y.forEach((y,i)=>this.pY[i]=y);{const t=g.createTexture(),k=g.TEXTURE_3D;g.bindTexture(k,t);g.texImage3D(k,0,g.RGBA16F,this.pdim[0],this.pdim[1],this.pdim[2]*6,0,g.RGBA,g.FLOAT,null);for(const p of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(k,p,g.LINEAR);for(const p of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T,g.TEXTURE_WRAP_R])g.texParameteri(k,p,g.CLAMP_TO_EDGE);this.tPrb={t,k};this.pbuf=new Float32Array(this.pdim[0]*this.pdim[1]*this.pdim[2]*6*4);}
    this.statShadow();cb(1);}
  common(){const c=this.cU||(this.cU={});c.uSunD=this.sunD;c.uSunC=v3.mul(this.sunE,this.sunK);c.uSunM=this.sunM;c.uHerM=this.herM;c.uStat=this.tStat;c.uHer=this.tHer;c.uSilk=this.tSilk;c.uSilkM=this.tSilkM;c.uSky=this.tSky;c.uEnv=this.tEnv;c.uLM=this.tLM;c.uSunT=this.tSun;c.uStone=this.tStone;c.uTime=c.uTimeW=this.time||0;c.uExp=this.exp;c.uPrb=this.tPrb;c.uPrY=this.pY;c.uGlo=this.m.glo;c.uGex=this.m.gex;c.uLMs=this.ustep;c.uSunUV=[1,this.m.HT/this.m.HU];c.uBud=this.bud;c.uBudC=this.budC;c.uFruC=this.fruC;c.uVine=this.tVine;c.uBlm=this.tBlm;c.uHp=this.hold;c.uHc=this.holdC;c.uWt=this.wat;const P=this.pours,n=Math.min(6,P.length),a=this.pA||(this.pA=new Float32Array(24)),b=this.pB||(this.pB=new Float32Array(18));for(let i=0;i<n;i++){const q=P[i];a.set(q.p,i*4);a[i*4+3]=q.r;for(let k=0;k<3;k++)b[i*3+k]=q.c[k]*q.g;}c.uPn=n;c.uPo=a;c.uPc=b;return c;}
  quad(P,f,w,h,...u){const g=this.g;g.bindFramebuffer(g.FRAMEBUFFER,f);g.viewport(0,0,w,h);g.disable(g.DEPTH_TEST);g.disable(g.BLEND);this.G.use(P,...u);this.G.fsq();}
  // 石に光を注ぐ。p: 当たる所、c: 色、R: 広がる半径、g: 明るさ
  pour(p,c,R=1.2,gl=1){const m=Math.max(...c);if(this.pours.length>=6)this.pours.shift();this.pours.push({p:p.slice(),c:c.slice(),b:c.map(x=>x/m),R,gl,t:0,r:.02,g:0});}
  bloom(dt){const g=this.g;for(const q of this.pours){q.t+=dt;q.r=q.R*(1-Math.exp(-q.t*1.15))+.05;q.g=q.gl*sstep(0,.35,q.t)*Math.exp(-Math.max(0,q.t-.5)/1.7);}this.pours=this.pours.filter(q=>q.t<9);
    const lit=this.slot.some(s=>s.lit)||this.pours.length||this.ga>0;if(lit)this.blT=this.tau*4.5;else this.blT=Math.max(0,this.blT-dt);this.blD=(this.blD||0)+dt;if(!this.blT){this.blD=0;return;}
    // 地図を四つの帯に分けて、一コマに一帯ずつ
    const n=4,HU=this.m.HU,y0=Math.floor(HU*this.blS/n),y1=Math.floor(HU*(this.blS+1)/n);this.blS=(this.blS+1)%n;const d=this.blA=this.blA||[0,0,0,0];for(let i=0;i<n;i++)d[i]+=dt;const T=d[(this.blS+n-1)%n];d[(this.blS+n-1)%n]=0;
    const B=this.pours.filter(q=>q.t<4.5),bo=new Float32Array(24),bc=new Float32Array(18);B.forEach((q,i)=>{bo.set(q.p,i*4);bo[i*4+3]=q.r;bc.set(q.b,i*3);});
    g.bindFramebuffer(g.FRAMEBUFFER,this.fBlm);g.viewport(0,0,this.m.AT,HU);g.enable(g.SCISSOR_TEST);g.scissor(0,y0,this.m.AT,y1-y0);g.disable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
    this.G.use(this.pr.bloom,this.common(),{uPos:this.tPos,uLo:this.m.lo,uHi:this.m.hi,uNeu:this.skyT,uGa:this.ga,uK:1-Math.exp(-T*.42),uDec:1-Math.exp(-T/this.tau),uBo:bo,uBc:bc,uBn:B.length});this.G.fsq();g.disable(g.BLEND);g.disable(g.SCISSOR_TEST);}
  geo(st,ins,VP,skip,u={}){const g=this.g,G=this.G,c=this.common();G.use(st,c,{uVP:VP,uTwoS:0,uClip:-9,...u});g.bindVertexArray(this.st.v);if(skip&&skip.st){const v=st.u.uVn;for(const k in this.grp)if(!skip.st.includes(k)){const[o,n]=this.grp[k];if(v&&this.blT>0){const r=this.runs.find(r=>o>=r[1]&&o<r[1]+r[2]);g.uniform1i(v.l,r?r[0]:0);}else if(v)g.uniform1i(v.l,0);g.drawElements(g.TRIANGLES,n,g.UNSIGNED_INT,o*4);}}else this.stone(st);
    G.use(ins,c,{uVP:VP,uClip:-9,...u});for(const i of this.ins){if(skip&&skip.i&&skip.i.includes(i.name))continue;G.use(ins,{uGlo:i.lo,uGex:i.ex,uL:i.light,uNv:i.nv,uCube:i.lm==='cube'?1:0,uTwo:i.two,uTwoS:i.two,uTau:i.mat===12?[.20,.19,.17]:[.075,.13,.028]});g.bindVertexArray(i.v);g.drawElementsInstanced(g.TRIANGLES,i.ni,g.UNSIGNED_INT,0,i.n);}}
  stone(P){const g=this.g,v=P.u.uVn;if(v&&this.blT>0)for(const[k,o,n]of this.runs){g.uniform1i(v.l,k);g.drawElements(g.TRIANGLES,n,g.UNSIGNED_INT,o*4);}else{if(v)g.uniform1i(v.l,0);g.drawElements(g.TRIANGLES,this.st.ni,g.UNSIGNED_INT,0);}}
  statShadow(){const g=this.g;g.bindFramebuffer(g.FRAMEBUFFER,this.fStat);g.viewport(0,0,2048,2048);g.enable(g.DEPTH_TEST);g.depthMask(true);g.disable(g.BLEND);g.clear(g.DEPTH_BUFFER_BIT);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(1.5,3);this.geo(this.pr.dst,this.pr.dinst,this.sunM,{st:['floor','lfloor','terrace']});g.disable(g.POLYGON_OFFSET_FILL);}
  // 開口 k の絹の色を替える。A: 日の透ける色、E: 絹の面の明るさ、K: 開口から見える空の色
  setSlot(k,A,E,K,now){const s=this.slot[k];s.A0=s.A1;s.E0=s.E1;s.K0=s.K1;s.A1=A;s.E1=E;s.K1=K;s.t=now?99:0;s.lit=(Math.max(...A)-Math.min(...A))/Math.max(...A,1e-3)>.12;this.dirty=true;}
  fronts(s,p){ // 格子点への届き具合（シェーダーと同じ式、にじみなし）
    if(s.t>=16)return[1,1];const d=v3.sub(s.fb,s.fa),t=clamp(v3.dot(v3.sub(p,s.fa),d)/v3.dot(d,d),0,1),D=v3.len(v3.sub(p,v3.mad(s.fa,d,t)));return[sstep(0,1,(s.t-D*.55)/1.5),sstep(0,1,(s.t-1.1-D*.80)/2.6)];}
  compose(dt){let act=this.dirty||this.sunKp!==this.sunK;for(const s of this.slot)if(s.t<16){s.t+=dt;act=true;}this.lmN=(this.lmN||0)+1;if(!act)return false;this.dirty=false;this.sunKp=this.sunK;const u={uSm:this.m.smax,uLo:this.m.lo,uHi:this.m.hi,uSunE:this.sunE,uSunK:this.sunK,uPos:this.tPos,uBase:this.tBase,uSl:this.tSl,uTm:new Float32Array(this.slot.map(s=>s.t))};for(const[a,b]of[['uA0','A0'],['uA1','A1'],['uE0','E0'],['uE1','E1'],['uK0','K0'],['uK1','K1'],['uFa','fa'],['uFb','fb']])u[a]=new Float32Array(this.slot.flatMap(s=>s[b]));this.quad(this.pr.comp,this.fLM,this.m.AT,this.m.HT,u);
    // 格子
    const[nx,ny,nz]=this.pdim,p=this.m.probe,b=this.prb,o=this.pbuf,E=v3.mul(this.sunE,this.sunK);for(let x=0;x<nx;x++)for(let y=0;y<ny;y++)for(let z=0;z<nz;z++){const f=this.slot.map(s=>this.fronts(s,[p.x[x],p.y[y],p.z[z]]));for(let d=0;d<6;d++){const i=(((x*ny+y)*nz+z)*6+d)*35,q=((d*nz+z)*ny+y)*nx+x;for(let c=0;c<3;c++){let v=b[i+c];for(let k=0;k<8;k++){const s=this.slot[k],h=i+3+k*4,f0=f[k][0],f1=f[k][1];v+=E[c]*(lerp(s.A0[c],s.A1[c],f0)*b[h]+lerp(s.A0[c],s.A1[c],f1)*b[h+1])+lerp(s.E0[c],s.E1[c],f0)*b[h+2]+lerp(s.K0[c],s.K1[c],f0)*b[h+3];}o[q*4+c]=v;}o[q*4+3]=1;}}const g=this.g;g.bindTexture(g.TEXTURE_3D,this.tPrb.t);g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.texSubImage3D(g.TEXTURE_3D,0,0,0,0,nx,ny,nz*6,g.RGBA,g.FLOAT,o);this.envN=0;return true;}
  targets(W,H){const g=this.g,G=this.G,q=this.q;const k=[W,H,q.ms,q.mir,q.sh].join();if(this.tk===k)return;this.tk=k;const del=t=>{if(!t)return;t.t&&g.deleteTexture(t.t);t.rb&&g.deleteRenderbuffer(t.rb);};if(this.T)for(const n in this.T){const x=this.T[n];if(x&&x.f)g.deleteFramebuffer(x.f);if(x){del(x.c);del(x.d);}}const T=this.T={};const mk=(w,h,o={},dep)=>{const c=G.tex(w,h,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,null,o),d=dep?(dep===2?G.tex(w,h,g.DEPTH_COMPONENT24,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null,{near:1}):G.depth(w,h)):null;return{c,d,f:G.fbo(c,d),w,h};};
    T.main=mk(W,H,{},2);if(q.ms>1){const s=Math.min(q.ms,G.maxS),rb=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,rb);g.renderbufferStorageMultisample(g.RENDERBUFFER,s,g.RGBA8,W,H);const d=G.depth(W,H,s),f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.RENDERBUFFER,rb);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,d.rb);T.ms={c:{rb},d,f};}
    if(q.mir)T.mir=mk(Math.ceil(W*q.mir),Math.ceil(H*q.mir),{mip:1,maxLod:5},1);if(q.sh){const w=Math.ceil(W/q.sh),h=Math.ceil(H/q.sh);T.sh=mk(w,h);T.sh2=mk(w,h);}const w=Math.ceil(W/4),h=Math.ceil(H/4);T.b1=mk(w,h);T.b2=mk(w,h);}
  // 絹・小さな影を、日の向きから色つきで写す
  silkPass(){const g=this.g;for(const[f,t,m]of[[this.fSilk,this.tSilk,0],[this.fSilkM,this.tSilkM,1]]){g.bindFramebuffer(g.FRAMEBUFFER,f);const Z=m?1536:1024;g.viewport(0,0,Z,Z);g.clearColor(1,1,1,1);g.clear(g.COLOR_BUFFER_BIT);g.disable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendEquationSeparate(g.FUNC_ADD,g.MIN);g.blendFuncSeparate(g.DST_COLOR,g.ZERO,g.ONE,g.ONE);for(const a of this.actors)a.tint&&a.tint(this,this.sunM,m);g.blendEquation(g.FUNC_ADD);g.disable(g.BLEND);if(!m){g.bindTexture(g.TEXTURE_2D,t.t);g.generateMipmap(g.TEXTURE_2D);}}}
  herPass(){const g=this.g;g.bindFramebuffer(g.FRAMEBUFFER,this.fHer);g.viewport(0,0,1024,1024);g.enable(g.DEPTH_TEST);g.depthMask(true);g.disable(g.BLEND);g.clear(g.DEPTH_BUFFER_BIT);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(1.5,3);for(const a of this.actors)a.shadow&&a.shadow(this);g.disable(g.POLYGON_OFFSET_FILL);}
  sky(VP,out){const g=this.g;g.depthFunc(g.LEQUAL);g.depthMask(false);this.G.use(this.pr.sky,this.common(),{uInv:inv4(VP),uOut:out,uPix:out?.0016:this.pix});this.G.fsq();g.depthMask(true);}
  env(i){const g=this.g,d=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]][i],up=[[0,-1,0],[0,-1,0],[0,0,1],[0,0,-1],[0,-1,0],[0,-1,0]][i],e=[-.6,1.5,.6],VP=M4.mul(M4.persp(Math.PI/2,1,.1,60),M4.look(e,v3.add(e,d),up));g.bindFramebuffer(g.FRAMEBUFFER,this.fEnv[i]);g.viewport(0,0,128,128);g.enable(g.DEPTH_TEST);g.depthMask(true);g.disable(g.BLEND);g.clear(g.DEPTH_BUFFER_BIT);const t=this.tEnv;this.tEnv=this.tEnv0||(this.tEnv0=this.blackCube());this.geo(this.pr.st,this.pr.inst,VP,{st:['medallion','upper','potsoil','tubsoil'],i:['dentil','rleaf','rstem','wrose','oleaf','orange','trunk','capital','baluster']},{uEye:e,uOut:1,uMirK:0,uRes:[128,128],uMir:this.tStone});this.sky(VP,1);for(const a of this.actors)a.envDraw&&a.envDraw(this,VP,e);this.tEnv=t;if(i===5){g.bindTexture(g.TEXTURE_CUBE_MAP,t.t);g.generateMipmap(g.TEXTURE_CUBE_MAP);}}
  blackCube(){const g=this.g,t=g.createTexture(),k=g.TEXTURE_CUBE_MAP;g.bindTexture(k,t);for(let i=0;i<6;i++)g.texImage2D(g.TEXTURE_CUBE_MAP_POSITIVE_X+i,0,g.RGBA8,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([90,92,98,255]));g.texParameteri(k,g.TEXTURE_MIN_FILTER,g.LINEAR);return{t,k};}
  view(cam,W,H){const P=M4.persp(cam.fov*Math.PI/180,W/H,.05,70),V=M4.look(cam.e,cam.t);this.V=V;return this.VP=M4.mul(P,V);}
  render(cam,dt,W,H){const g=this.g,G=this.G,q=this.q;this.time=(this.time||0)+dt;this.frame++;this.targets(W,H);const T=this.T,c=this.common();this.compose(dt);this.silkPass();this.herPass();this.bloom(dt);
    if(this.first){for(let i=0;i<6;i++)this.env(i);this.first=false;this.envN=6;}else if(this.envN<18&&this.frame%2===0){this.env(this.envN%6);this.envN++;}
    const VP=this.view(cam,W,H),V=this.V;this.eye=cam.e;this.pix=2*Math.tan(cam.fov*Math.PI/360)/H;const base={uEye:cam.e,uOut:0,uRes:[W,H]};
    let mk=0;if(T.mir&&cam.e[1]>.02){mk=1;const R=new Float32Array([1,0,0,0,0,-1,0,0,0,0,1,0,0,0,0,1]),MV=M4.mul(VP,R),me=[cam.e[0],-cam.e[1],cam.e[2]];g.bindFramebuffer(g.FRAMEBUFFER,T.mir.f);g.viewport(0,0,T.mir.w,T.mir.h);g.enable(g.DEPTH_TEST);g.depthMask(true);g.disable(g.BLEND);g.clearColor(.4,.42,.45,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
      this.geo(this.pr.st,this.pr.inst,MV,{st:['floor','lfloor','terrace','potsoil','tubsoil','mosaic'],i:['dentil','rleaf','rstem']},{uEye:me,uOut:1,uMirK:0,uRes:[T.mir.w,T.mir.h],uMir:this.tStone,uClip:.005});this.sky(MV,1);for(const a of this.actors)a.mirror&&a.mirror(this,MV,me);g.bindTexture(g.TEXTURE_2D,T.mir.c.t);g.generateMipmap(g.TEXTURE_2D);}
    const tgt=T.ms||T.main;g.bindFramebuffer(g.FRAMEBUFFER,tgt.f);g.viewport(0,0,W,H);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.depthMask(true);g.disable(g.BLEND);g.clear(g.DEPTH_BUFFER_BIT);
    for(const a of this.actors)a.draw&&a.draw(this,VP,cam);this.geo(this.pr.st,this.pr.inst,VP,null,{...base,uMirK:mk,uMir:mk?T.mir.c:this.tStone});this.sky(VP,0);if(this.garden)this.garden.draw(VP,cam);for(const a of this.actors)a.after&&a.after(this,VP,cam);
    if(T.ms){g.bindFramebuffer(g.READ_FRAMEBUFFER,T.ms.f);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,T.main.f);g.blitFramebuffer(0,0,W,H,0,0,W,H,g.COLOR_BUFFER_BIT,g.NEAREST);if(T.sh)g.blitFramebuffer(0,0,W,H,0,0,W,H,g.DEPTH_BUFFER_BIT,g.NEAREST);}
    if(T.sh){this.quad(this.pr.shaft,T.sh.f,T.sh.w,T.sh.h,c,{uDep:T.main.d,uInv:inv4(VP),uEye:cam.e,uSeed:(this.frame%8)*.618%1,uSeed2:this.time,uShK:(this.shK===undefined?.013:this.shK)*this.exp});this.quad(this.pr.blur,T.sh2.f,T.sh.w,T.sh.h,{uT:T.sh.c,uPx:[1/T.sh.w,1/T.sh.h],uM:0});}
    this.quad(this.pr.blur,T.b1.f,T.b1.w,T.b1.h,{uT:T.main.c,uPx:[1/W,1/H],uM:1});this.quad(this.pr.blur,T.b2.f,T.b1.w,T.b1.h,{uT:T.b1.c,uPx:[1/T.b1.w,0],uM:2});this.quad(this.pr.blur,T.b1.f,T.b1.w,T.b1.h,{uT:T.b2.c,uPx:[0,1/T.b1.h],uM:2});
    this.quad(this.pr.post,null,this.cv.width,this.cv.height,{uT:T.main.c,uSh:T.sh?T.sh2.c:T.b1.c,uBl:T.b1.c,uShOn:T.sh?1:0,uSeed:this.frame%16*7,uPx:[1/W,1/H],uFade:this.fade===undefined?1:this.fade});}
}
function inv4(m){const a=m,o=new Float64Array(16),b=[];const[a00,a01,a02,a03,a10,a11,a12,a13,a20,a21,a22,a23,a30,a31,a32,a33]=a;b[0]=a00*a11-a01*a10;b[1]=a00*a12-a02*a10;b[2]=a00*a13-a03*a10;b[3]=a01*a12-a02*a11;b[4]=a01*a13-a03*a11;b[5]=a02*a13-a03*a12;b[6]=a20*a31-a21*a30;b[7]=a20*a32-a22*a30;b[8]=a20*a33-a23*a30;b[9]=a21*a32-a22*a31;b[10]=a21*a33-a23*a31;b[11]=a22*a33-a23*a32;const d=1/(b[0]*b[11]-b[1]*b[10]+b[2]*b[9]+b[3]*b[8]-b[4]*b[7]+b[5]*b[6]);o[0]=(a11*b[11]-a12*b[10]+a13*b[9])*d;o[1]=(a02*b[10]-a01*b[11]-a03*b[9])*d;o[2]=(a31*b[5]-a32*b[4]+a33*b[3])*d;o[3]=(a22*b[4]-a21*b[5]-a23*b[3])*d;o[4]=(a12*b[8]-a10*b[11]-a13*b[7])*d;o[5]=(a00*b[11]-a02*b[8]+a03*b[7])*d;o[6]=(a32*b[2]-a30*b[5]-a33*b[1])*d;o[7]=(a20*b[5]-a22*b[2]+a23*b[1])*d;o[8]=(a10*b[10]-a11*b[8]+a13*b[6])*d;o[9]=(a01*b[8]-a00*b[10]-a03*b[6])*d;o[10]=(a30*b[4]-a31*b[2]+a33*b[0])*d;o[11]=(a21*b[2]-a20*b[4]-a23*b[0])*d;o[12]=(a11*b[7]-a10*b[9]-a12*b[6])*d;o[13]=(a00*b[9]-a01*b[7]+a02*b[6])*d;o[14]=(a31*b[1]-a30*b[3]-a32*b[0])*d;o[15]=(a20*b[3]-a21*b[1]+a22*b[0])*d;return new Float32Array(o);}
