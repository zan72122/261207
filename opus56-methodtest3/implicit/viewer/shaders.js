// GLSL。色の定数はすべて OKLCH から JS 側で線形 RGB に直して渡す
const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow; precision highp samplerCube;
#define PI 3.14159265
float sat(float x){return clamp(x,0.,1.);} 
`;
const DEFORM = `
uniform vec3 u_lo; uniform float u_ext; uniform int u_rig; uniform float u_time; uniform float u_blink; uniform float u_live;
uniform vec3 u_fig,u_figz,u_neck,u_chest,u_head,u_hx,u_eyeL,u_eyeR,u_lidLx,u_lidRx; uniform mat3 u_headR,u_gaze; uniform vec3 u_eyeC;
mat3 rotAxis(vec3 a,float t){float c=cos(t),s=sin(t);float k=1.-c;return mat3(c+a.x*a.x*k,a.y*a.x*k+a.z*s,a.z*a.x*k-a.y*s,a.x*a.y*k-a.z*s,c+a.y*a.y*k,a.z*a.y*k+a.x*s,a.x*a.z*k+a.y*s,a.y*a.z*k-a.x*s,c+a.z*a.z*k);}
vec3 octd(vec2 e){vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x>=0.?1.:-1.,v.y>=0.?1.:-1.);return normalize(v);}
void deform(inout vec3 p,inout vec3 n,inout vec3 t,float w0,float w1,int det){
  if(u_live>.5||u_rig==0)return;
  if(u_rig==5){ if(w1>.01){ float s=w0; float a=6.2832*(s*2.6-u_time*.62)+p.x*7.; float b=6.2832*(s*6.1-u_time*1.25)+p.z*11.; float A=.0032*w1,B=.0011*w1; p+=n*(A*sin(a)+B*sin(b)); float dl=6.2832*(2.6*A*cos(a)+6.1*B*cos(b))/1.05; n=normalize(n+vec3(0,1,0)*dl); } }
  if(u_rig==5||u_rig==3){ vec2 q=p.xz-u_fig.xz; float r=length(q); float near=1.-smoothstep(.75,1.0,r); float y=p.y; float s=smoothstep(.03,.40,y)*(1.-smoothstep(.80,1.02,y))*near; float an=atan(q.x,q.y); vec2 dir=q/max(r,1e-3); p.xz+=dir*s*.0055*sin(u_time*1.05+an*2.)+vec2(.004,.0015)*s*sin(u_time*.7); }
  if(u_rig<=3){ vec3 d=p-u_chest; float g=exp(-dot(d,d)/(.13*.13)); float b=.5+.5*sin(u_time*1.35); p+=(u_figz*.0036+vec3(0,.0022,0))*b*g; }
  if(u_rig==2){ p=u_eyeC+u_gaze*(p-u_eyeC); n=u_gaze*n; }
  if(u_rig==1){
    if(w1>.004&&det!=3){ bool L=dot(p-u_head,u_hx)>0.; vec3 c=L?u_eyeL:u_eyeR; vec3 ax=L?u_lidLx:u_lidRx; mat3 R=rotAxis(ax,u_blink*w1); p=c+R*(p-c); n=normalize(mix(R*n,normalize(p-c),smoothstep(.10,.75,u_blink)*smoothstep(.01,.22,w1)*(det==1?.92:0.))); }
    if(det==3){ float f=(1.-w0)*smoothstep(1.36,1.0,p.y); vec3 o=vec3(sin(u_time*1.1+p.y*5.+p.x*7.),0.,cos(u_time*.9+p.y*4.+p.x*5.)); p+=o*.0050*f; } }
  if(u_rig==1||u_rig==2){ float w=u_rig==2?1.:w0; vec3 q=u_neck+u_headR*(p-u_neck); p=mix(p,q,w); n=normalize(mix(n,u_headR*n,w)); t=mix(t,u_headR*t,w); }
}
`;
export const VS = COMMON + DEFORM + `
layout(location=0) in vec4 a_p; layout(location=1) in vec2 a_n; layout(location=2) in vec4 a_c; layout(location=3) in vec4 a_m; layout(location=4) in vec4 a_g; layout(location=5) in vec2 a_t; layout(location=6) in vec2 a_d; layout(location=7) in float a_th;
uniform mat4 u_vp; uniform vec2 u_jit; out vec3 v_p,v_o; centroid out vec3 v_n,v_t; centroid out vec4 v_c,v_m; centroid out vec3 v_g; centroid out vec4 v_x; flat out int v_det; flat out float v_id;
void main(){ vec3 p=u_lo+a_p.xyz*u_ext; vec3 n=octd(a_n); vec3 t=dot(a_t,a_t)>1e-4?octd(a_t):vec3(0); int det=int(a_d.x+.5); float w0=a_p.w,w1=a_d.y/255.; v_o=p; if(u_live>.5){w0=0.;w1=0.;} deform(p,n,t,w0,w1,det);
 v_p=p;v_n=n;v_t=t; v_c=vec4(pow((a_c.rgb+.055)/1.055,vec3(2.4)),a_c.a); v_m=a_m; float m=a_g.a*a_g.a*6.; v_g=a_g.rgb*a_g.rgb*m; v_x=vec4(a_th,w0,w1,0.); v_det=det; v_id=a_m.z; gl_Position=u_vp*vec4(p,1.); gl_Position.xy+=u_jit*gl_Position.w; }`;
export const VSH = COMMON + DEFORM + `
layout(location=0) in vec4 a_p; layout(location=1) in vec2 a_n; layout(location=6) in vec2 a_d; uniform mat4 u_vp;
void main(){ vec3 p=u_lo+a_p.xyz*u_ext; vec3 n=octd(a_n); vec3 t=vec3(0); float w0=a_p.w,w1=a_d.y/255.; if(u_live>.5){w0=0.;w1=0.;} deform(p,n,t,w0,w1,int(a_d.x+.5)); gl_Position=u_vp*vec4(p,1.); }`;
export const FSH = COMMON + `out vec4 o; void main(){o=vec4(1);}`;
const SKY = `
uniform vec3 k_sundir,k_sun,k_zen,k_mid,k_hor_s,k_hor_a,k_belt,k_gnd,k_glow;
vec3 sky(vec3 d,float disk){ vec3 s=k_sundir; float az=(d.x*s.x+d.z*s.z)/max(length(d.xz)*length(s.xz),1e-4); float a=clamp(.5+.5*az,0.,1.); float e=max(d.y,0.);
 vec3 hor=mix(k_hor_a,k_hor_s,pow(a,2.2)), belt=mix(k_belt,k_hor_s,pow(a,2.5)); vec3 c=mix(hor,belt,smoothstep(0.,.13,e)); c=mix(c,k_mid,smoothstep(.10,.42,e)); c=mix(c,k_zen,smoothstep(.30,.95,e));
 float g=max(dot(d,s),0.); c+=k_glow*(.55*pow(g,40.)+.22*pow(g,6.)); c+=k_sun*disk*4.*smoothstep(.99935,.9997,g); if(d.y<0.)c=mix(c,k_gnd,smoothstep(0.,.10,-d.y)); return c; }
`;
export const VSKY = COMMON + `out vec3 v_d; uniform mat4 u_ivp; void main(){ vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.; vec4 a=u_ivp*vec4(q,1.,1.),b=u_ivp*vec4(q,-1.,1.); v_d=a.xyz/a.w-b.xyz/b.w; gl_Position=vec4(q,.99999,1.); }`;
export const FSKY = COMMON + SKY + `in vec3 v_d; out vec4 o; uniform float u_disk; void main(){ o=vec4(sky(normalize(v_d),u_disk),1.); }`;
export const FS = COMMON + SKY + `
in vec3 v_p,v_o; centroid in vec3 v_n,v_t; centroid in vec4 v_c,v_m; centroid in vec3 v_g; centroid in vec4 v_x; flat in int v_det; flat in float v_id; out vec4 o;
uniform vec3 u_eye; uniform float u_time; uniform samplerCube u_env; uniform float u_envOn; uniform sampler2DShadow u_sh0,u_sh1; uniform highp sampler2D u_sd0; uniform mat4 u_sm0,u_sm1; uniform vec4 u_shp; // 影の幅
uniform vec3 u_lamps[15]; uniform vec3 u_lampc; uniform vec3 u_cont; uniform vec4 u_land[15]; uniform vec3 u_eyeW,u_gazeW; uniform vec2 u_eyeS; uniform float u_seed; uniform float u_clip; uniform vec3 u_wire;
float h31(vec3 p){ uvec3 q=uvec3(ivec3(p)); uint h=q.x*0x8da6b343u^q.y*0xd8163841u^q.z*0xcb1ab31fu; h=(h^(h>>15))*0x2c1b3c6du; h=(h^(h>>12))*0x297a2d39u; h^=h>>15; return float(h&0xffffffu)/16777216.; }
float ns(vec3 p){ vec3 i=floor(p),f=p-i; f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z)*2.-1.; }
vec3 ngrad(vec3 p){ const float e=.35; float a=ns(p+vec3(e,-e,-e)),b=ns(p+vec3(-e,-e,e)),c=ns(p+vec3(-e,e,-e)),d=ns(p+e); return vec3(a-b-c+d,-a-b+c+d,-a+b-c+d)/(4.*e); }
const vec2 PD[16]=vec2[](vec2(-.94201624,-.39906216),vec2(.94558609,-.76890725),vec2(-.094184101,-.92938870),vec2(.34495938,.29387760),vec2(-.91588581,.45771432),vec2(-.81544232,-.87912464),vec2(-.38277543,.27676845),vec2(.97484398,.75648379),vec2(.44323325,-.97511554),vec2(.53742981,-.47373420),vec2(-.26496911,-.41893023),vec2(.79197514,.19090188),vec2(-.24188840,.99706507),vec2(-.81409955,.91437590),vec2(.19984126,.78641367),vec2(.14383161,-.14100790));
float shadow(vec3 p,vec3 n,float soft){ float nd=max(dot(n,k_sundir),0.); float rot=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy+u_seed*17.,vec2(.06711056,.00583715)))); mat2 R=mat2(cos(rot),sin(rot),-sin(rot),cos(rot));
 vec4 q=u_sm0*vec4(p+n*.0058*(1.25-nd),1.); vec3 c=q.xyz*.5+.5; if(all(greaterThan(c,vec3(.004)))&&all(lessThan(c,vec3(.996)))){ float bz=0.,bn=0.; for(int i=0;i<8;i++){ float z=textureLod(u_sd0,c.xy+R*PD[i*2]*u_shp.x*9.,0.).r; if(z<c.z-.0006){bz+=z;bn++;} } if(bn<.5){ float s=0.; for(int i=0;i<4;i++)s+=texture(u_sh0,vec3(c.xy+R*PD[i*4+3]*u_shp.x*1.4,c.z-.0006)); return s/4.; } float w=clamp((c.z-bz/bn)*u_shp.z,1.2+soft,14.)*u_shp.x; float s=0.; for(int i=0;i<16;i++)s+=texture(u_sh0,vec3(c.xy+R*PD[i]*w,c.z-.00035)); return s/16.; }
 q=u_sm1*vec4(p+n*.02,1.); c=q.xyz*.5+.5; if(any(lessThan(c,vec3(0)))||any(greaterThan(c,vec3(1))))return 1.; float s=0.; for(int i=0;i<12;i++)s+=texture(u_sh1,vec3(c.xy+R*PD[i]*u_shp.y*2.2,c.z-.0012)); return s/12.; }
float D(float nh,float a){float a2=a*a;float d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d);} float Vs(float nl,float nv,float a){float k=a*.5+.0001;return .25/((nl*(1.-k)+k)*(nv*(1.-k)+k));}
float g_lod=1.; // 画面の1画素が反射で覆う広さに見合う段（1段目＝512で撮った写しを半分にならしたもの）
vec3 envl(vec3 r,float rough){ if(u_envOn<.5)return sky(r,0.); return textureLod(u_env,r,max(g_lod,1.+rough*(1.7-.7*rough)*7.)).rgb; }
void main(){
 if(u_clip>.5){} vec3 N=normalize(v_n); { vec3 dn=max(abs(dFdx(N)),abs(dFdy(N))); g_lod=clamp(log2(length(dn)*2.*326.+1e-4),1.,6.); } if(!gl_FrontFacing)N=-N; vec3 V=normalize(u_eye-v_p); float dist=length(u_eye-v_p); vec3 col=max(v_c.rgb,vec3(.001)); float ao=sat(v_c.a); float rough=v_m.x,metal=v_m.y,sss=v_m.z,sheen=v_m.w; vec3 hc=vec3(0); if(v_det==3){ hc=vec3(v_m.y,v_id,v_m.w); metal=0.;sss=0.;sheen=0.; } vec3 p=v_o; float px=max(length(dFdx(p)),length(dFdy(p))); int det=v_det; vec3 F0=mix(vec3(.04),col,metal); vec3 T=dot(v_t,v_t)>.05?normalize(v_t):vec3(0);
 if(u_wire.x>.5){ vec3 g=normalize(cross(dFdx(v_p),dFdy(v_p))); if(dot(g,V)<0.)g=-g; N=g; }
 vec3 G=max(v_g,vec3(0)); float emis=0.;
 #define FADE(f) sat(1.35-px*(f)*1.4)
 if(det==9){ float lampG=step(2.6,v_p.y)*step(length(v_p.xz),6.6); vec3 e=col*(lampG>.5?mix(1.6,3.4,pow(sat(dot(N,V)),1.3)):1.35+.25*ns(p*3.)); o=vec4(e,1.); return; }
 float bump=0.; vec3 bg=vec3(0);
 if(det==1){ bg=ngrad(p*1500.)*.045*FADE(1500.)+ngrad(p*520.)*.018*FADE(520.); col*=1.+.030*ns(p*90.)+.02*ns(p*260.)*FADE(260.); }
 else if(det==4){ float f=2600.,dry=sat(sheen); bg=(ngrad(p*vec3(f,f*.35,f))*.07*FADE(f)+ngrad(p*420.)*.018*FADE(420.))*dry; col*=1.+.05*dry*ns(p*vec3(900.,120.,900.))*FADE(900.); g_lod=max(g_lod,5.3-2.7*smoothstep(.35,1.,N.y)); }
 else if(det==6){ bg=(ngrad(p*46.)*.026*FADE(46.)+ngrad(p*170.)*.020*FADE(170.)+ngrad(p*620.)*.016*FADE(620.))*mix(.35,1.,smoothstep(.05,.55,dot(N,k_sundir))); float q=ns(p*9.)*.5+ns(p*31.)*.3+ns(p*190.)*.2*FADE(190.); col*=1.+.16*q; }
 else if(det==7){ bg=ngrad(p*75.)*.20*FADE(75.)+ngrad(p*260.)*.20*FADE(260.)+ngrad(p*900.)*.10*FADE(900.); float q=ns(p*22.)*.4+ns(p*130.)*.35*FADE(130.)+ns(p*480.)*.3*FADE(480.); col*=1.+.24*q; rough=clamp(rough+.12*q,.2,.95); }
 else if(det==8){ bg=ngrad(p*vec3(160.,40.,160.))*.05*FADE(160.); col*=1.+.10*ns(p*vec3(90.,14.,90.)); }
 else if(det==14){ float q=ns(p*1.7)*.5+ns(p*6.)*.35+ns(p*19.)*.4*FADE(19.); col*=1.+.28*q; bg=ngrad(p*5.)*.10+ngrad(p*17.)*.16*FADE(17.); }
 else if(det==10){ bg=ngrad(p*700.)*.03*FADE(700.); }
 else if(det==5){ bg=ngrad(p*24.)*.012+ngrad(p*7.)*.018*(1.-metal); g_lod=max(g_lod,5.3-2.7*smoothstep(.35,1.,N.y)); if(v_p.y>.3)g_lod=max(g_lod,5.3-.45*smoothstep(.55,1.,N.y)); // 液面と注ぎは周りの街並みが迷彩柄に見えないよう、色のかたまりだけを映す
   if(v_x.z>.01){ float fl=sat(v_x.z*1.3); vec3 a=vec3(v_p.x,0.,v_p.z)-vec3(0); float y=v_p.y+u_time*.42; vec3 gg=ngrad(vec3(a.x*46.,y*4.2,a.z*46.)); bg+=vec3(gg.x,gg.y*.25,gg.z)*.085*fl; col*=1.+.20*fl*ns(vec3(a.x*24.,y*2.6,a.z*24.)); } // 流れ：縦に伸びた筋と濃淡が下へ流れる。立った面は映り込みをぼかす（窓が細かな四角に見えるのを防ぐ）
   if(v_p.y<.10&&length(v_p.xz)>1.5){ vec2 s=vec2(.861,1.230); vec2 q=v_p.xz-s; float r=length(q); vec3 w=vec3((r-u_time*.035)*13.,atan(q.y,q.x)*2.2,u_time*.10); bg+=ngrad(w)*.060*smoothstep(1.7,.2,r); } // 床の水たまり：注ぎ口から外へゆっくり流れるうねり
   if(u_rig_melt()){ if(N.y>.6){ for(int i=0;i<15;i++){ vec4 l=u_land[i]; if(abs(v_p.y-l.y)>.09)continue; vec2 q=v_p.xz-l.xz; float r=length(q); if(r>.5||r<.012)continue; float a=r*70.-u_time*6.+l.w; float A=.10*exp(-r*8.5)*smoothstep(.02,.055,r); bg.xz+=q/r*A*cos(a); } } } }
 else if(det==3&&dot(T,T)>.5){ float w=ns(p*22.)*.55+ns(p*7.)*.8; vec2 q=(hc.xz-.5)/.38; float fq=max(length(dFdx(q)),length(dFdy(q))); vec3 k=vec3(q,w*.10); float s0=ns(k*vec3(7.,7.,1.)+w*.25), s1=ns(k*vec3(19.,19.,2.3)+w*.4+9.), s2=ns(k*vec3(52.,52.,4.1)+w*.6+31.), s3=ns(k*vec3(110.,110.,6.)+w*.7+53.); bump=s0*.22*sat(1.3-fq*7.)+s1*.36*sat(1.3-fq*19.)+s2*.46*sat(1.3-fq*52.)+s3*.40*sat(1.3-fq*110.); col*=max(1.+.50*bump,.25); }
 N=normalize(N-(bg-N*dot(bg,N)));
 float gN=length(fwidth(N)); rough=clamp(sqrt(rough*rough+min(gN*gN*.35,.10)),.05,1.); float a=max(rough*rough,.0025);
 float nv=max(dot(N,V),1e-3); float sh=shadow(v_p,normalize(v_n),det==1?5.5*v_x.y:0.); vec3 L=k_sundir; float nl=dot(N,L); vec3 H=normalize(L+V); float nh=sat(dot(N,H)),vh=sat(dot(V,H));
 vec3 c=vec3(0); vec3 occ=mix(det==1?vec3(.58,.30,.25):u_cont,vec3(1),smoothstep(.0,det==1?.66:.92,ao)); 
 if(det==2){ // 眼：くぼんだ虹彩の形の上に、角膜の球を解析的に重ねる
   vec3 q=v_p-u_eyeW; float ax=dot(q,u_gazeW); vec3 Cc=u_eyeW+u_gazeW*u_eyeS.x*.43; float rc=u_eyeS.x*.70; vec3 rd=-V; vec3 oc=u_eye-Cc; float b=dot(oc,rd); float dc=b*b-dot(oc,oc)+rc*rc; float rad=length(q-u_gazeW*ax); vec3 Nc=normalize(q); if(dc>0.){ vec3 h=u_eye+rd*(-b-sqrt(dc)); vec3 hq=h-u_eyeW; if(dot(hq,u_gazeW)>0.&&length(hq)>u_eyeS.x*.995)Nc=normalize(h-Cc); }
   float lid=smoothstep(.15,.85,ao); float hh=(v_p.y-u_eyeW.y)/u_eyeS.y; lid*=1.; vec3 e=(1.-.62*smoothstep(.15,1.0,hh))*G*occ+k_sun*sat(nl*.8+.2)*sh*.8; c=col*e; if(rad<u_eyeS.y){ float gl=pow(sat(dot(normalize(q-u_gazeW*ax+1e-5),-normalize(L-u_gazeW*dot(L,u_gazeW)))),2.)*smoothstep(.35,.9,rad/u_eyeS.y); c+=col*k_sun*gl*.55*sh; }
   vec3 r=reflect(-V,Nc); float f=.04+.96*pow(1.-sat(dot(Nc,V)),5.); c+=envl(r,.02)*f*1.6*lid; vec3 Hc=normalize(L+V); c+=k_sun*sh*min(D(sat(dot(Nc,Hc)),.012)*.25*.05,9.); vec3 Lk=normalize(u_figCam()); float k=smoothstep(.984,.990,dot(r,Lk)); c+=vec3(1.,.95,.88)*k*2.2; vec3 Lk2=normalize(vec3(-.55,-.25,.75)); c+=vec3(.75,.85,1.)*smoothstep(.93,.99,dot(r,Lk2))*.16; o=vec4(c,1.); return; }
 vec3 diff=col*(1.-metal);
 if(det==3&&dot(T,T)>.5){ // 髪：2つの反射帯
   float sft=bump*.16; vec3 T1=normalize(T+N*(-.10+sft)),T2=normalize(T+N*(.13+sft)); float th1=dot(T1,H),th2=dot(T2,H); float s1=pow(max(1.-th1*th1,0.),60.),s2=pow(max(1.-th2*th2,0.),15.); float tl=dot(T,L); float df=sqrt(max(1.-tl*tl,0.)); float wr=sat((nl+.35)/1.35); c+=diff*k_sun*sh*df*wr*.75; c+=k_sun*sh*smoothstep(-.25,.35,nl)*(vec3(1.,.92,.78)*s1*.20+pow(diff,vec3(.6))*s2*.34); float bk=pow(sat(dot(V,-L)),6.); c+=diff*k_sun*sh*bk*1.4*(1.-nv);
   vec3 R=normalize(reflect(-V,normalize(N+T*(.1+sft)))); vec3 e=envl(R,.5); float te=dot(T,R); c+=diff*G*occ*1.10+e*(vec3(.03)+pow(diff,vec3(.7))*.16)*sqrt(max(1.-te*te,0.))*smoothstep(.2,.9,ao);
   for(int i=0;i<15;i++){ vec3 l=u_lamps[i]-v_p; float d2=dot(l,l); if(d2>49.)continue; l*=inversesqrt(d2); vec3 h=normalize(l+V); float th=dot(T1,h); c+=u_lampc*pow(max(1.-th*th,0.),40.)*sat(dot(N,l)+.3)/(d2+.3)*pow(diff,vec3(.6))*2.2*ao; }
 } else {
   vec3 dl=vec3(sat(nl)); vec3 shc=vec3(sh); if(sss>.01){ vec3 w=vec3(.24,.17,.14)*sss*(det==1?1.9:1.); dl=clamp((nl+w)/(1.+w),0.,1.); dl*=dl*.35+.65; shc=mix(shc,pow(vec3(sh),vec3(.86,.97,1.0)),sss); vec3 tr=v_x.x*sss*exp(-vec3(.35,1.5,2.2)*(1.-v_x.x)*2.)*vec3(1.,.42,.28); dl+=tr*sat(dot(-normalize(v_n),L)*.6+.5)*(det==1?.22:.75); }
   if(det==12){ float w=sat(nl*.6+.45); vec3 e=k_sun*w*w*.55+mix(k_belt,k_zen,.5)*.75+k_hor_s*sat(-N.y)*.25; c=diff*e*(.55+.45*ao); float fo=1.-exp(-dist/230.); c=mix(c,sky(normalize(-V+vec3(0,.02,0)),0.),fo*.75); o=vec4(c,1.); return; }
   c+=diff*k_sun*dl*shc*(det==1?.84:1.); c+=diff*G*occ*(det==1?1.34:1.);
   if(sheen>.01){ float fz=pow(1.-nv,3.); c+=sheen*fz*(G*occ*.55+k_sun*sh*sat(nl+.3)*.35)*mix(vec3(1),pow(col,vec3(.5)),.8); if(dot(T,T)>.5){ vec3 b=normalize(cross(T,N)); float hb=dot(H,b),ht=dot(H,T); float sp=exp(-(ht*ht/(.22*.22)+hb*hb/(.42*.42)))*sat(nl)*sh; c+=k_sun*sp*sheen*pow(col,vec3(.55))*.42; } }
   vec3 fr=F0+(1.-F0)*pow(1.-vh,5.); if(nl>0.)c+=k_sun*sh*nl*min(fr*D(nh,a)*Vs(nl,nv,a),vec3(26.)); 
   vec3 R=reflect(-V,N); vec3 fe=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.); float so=sat(pow(nv+ao,exp2(-16.*a-1.))-1.+ao); so*=smoothstep(-.45,.30,R.y+.25*ao); vec3 e=envl(R,rough); if(det==13){ vec3 rf=refract(-V,N,.62); c+=envl(rf,.05)*pow(col,vec3(1.2))*1.6; fe*=1.7; } c+=e*fe*mix(1.,so,.85);
   for(int i=0;i<15;i++){ vec3 l=u_lamps[i]-v_p; float d2=dot(l,l); if(d2>49.)continue; l*=inversesqrt(d2); float nll=dot(N,l); if(nll<=0.)continue; vec3 h=normalize(l+V); c+=u_lampc*min(D(sat(dot(N,h)),max(a,.004))*.25,30.)*(.04+.96*pow(1.-sat(dot(V,h)),5.))*nll/(d2+.3)*ao; }
   if(det==11){ c=envl(R,.05)*(.10+.9*pow(1.-nv,4.))+vec3(.010,.012,.026); }
 }
 float fo=1.-exp(-max(dist-9.,0.)/120.); c=mix(c,sky(normalize(vec3(-V.x,abs(V.y)*.3+.03,-V.z)),0.),fo);
 if(u_wire.y>.5)c=c*.5; o=vec4(min(c,vec3(60.)),1.);
}`.replace('u_rig_melt()', 'v_p.y<2.3').replace('u_figCam()', 'vec3(-.30,.42,.86)');
export const VSW = COMMON + DEFORM + `layout(location=0) in vec4 a_p; layout(location=1) in vec2 a_n; layout(location=6) in vec2 a_d; uniform mat4 u_vp; void main(){ vec3 p=u_lo+a_p.xyz*u_ext; vec3 n=octd(a_n); vec3 t=vec3(0); float w0=a_p.w,w1=a_d.y/255.; if(u_live>.5){w0=0.;w1=0.;} deform(p,n,t,w0,w1,int(a_d.x+.5)); gl_Position=u_vp*vec4(p,1.); gl_Position.z-=.00006*gl_Position.w; }`;
export const FSW = COMMON + `uniform vec4 u_col; out vec4 o; void main(){o=u_col;}`;
export const VQ = COMMON + `out vec2 v_u; void main(){ vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2); v_u=q; gl_Position=vec4(q*2.-1.,0.,1.); }`;
export const FDOWN = COMMON + `in vec2 v_u; out vec4 o; uniform sampler2D u_t; uniform vec2 u_px; uniform float u_first; vec3 s(vec2 d){ vec3 c=textureLod(u_t,v_u+d*u_px,0.).rgb; if(u_first>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.95,2.2,l); c/=1.+l*.08; } return c; } void main(){ o=vec4((s(vec2(0))*4.+s(vec2(-1,-1))*2.+s(vec2(1,-1))*2.+s(vec2(-1,1))*2.+s(vec2(1,1))*2.+s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,-2))+s(vec2(0,2)))/16.,1.); }`;
export const FUP = COMMON + `in vec2 v_u; out vec4 o; uniform sampler2D u_t; uniform vec2 u_px; vec3 s(vec2 d){return textureLod(u_t,v_u+d*u_px,0.).rgb;} void main(){ o=vec4((s(vec2(0))*4.+(s(vec2(1,0))+s(vec2(-1,0))+s(vec2(0,1))+s(vec2(0,-1)))*2.+s(vec2(1,1))+s(vec2(-1,1))+s(vec2(1,-1))+s(vec2(-1,-1)))/16.,1.); }`;
export const FACC = COMMON + `in vec2 v_u; out vec4 o; uniform sampler2D u_t; uniform float u_w; void main(){ o=vec4(textureLod(u_t,v_u,0.).rgb,u_w); }`;
export const FPOST = COMMON + `in vec2 v_u; out vec4 o; uniform sampler2D u_t,u_b; uniform float u_exp,u_asp; uniform vec2 u_px;
vec3 lab(vec3 c){ vec3 l=pow(max(mat3(.4122214708,.2119034982,.0883024619,.5363325363,.6806995451,.2817188376,.0514459929,.1073969566,.6299787005)*c,0.),vec3(1./3.)); return mat3(.2104542553,1.9779984951,.0259040371,.7936177850,-2.4285922050,.7827717662,-.0040720468,.4505937099,-.8086757660)*l; }
vec3 rgb(vec3 c){ vec3 l=mat3(1.,1.,1.,.3963377774,-.1055613458,-.0894841775,.2158037573,-.0638541728,-1.2914855480)*c; l=l*l*l; return mat3(4.0767416621,-1.2684380046,-.0041960863,-3.3077115913,2.6097574011,-.7034186147,.2309699292,-.3413193965,1.7076147010)*l; }
// 明るさの丸めも色域合わせも OKLCH の上で行う：色相を保ったまま、はみ出す分だけ彩度を下げる
void main(){ vec3 c=textureLod(u_t,v_u,0.).rgb+textureLod(u_b,v_u,0.).rgb*.10; vec2 q=(v_u-.5)*vec2(min(u_asp,1.4),1.); c*=1.-.36*smoothstep(.25,1.05,dot(q,q)*1.9);
 vec3 L=lab(c*u_exp); float x=L.x; float C=length(L.yz); float h=C>1e-5?atan(L.z,L.y):0.;
 float l=.50+(x-.50)*1.16; l=l<.30?.115+(.30-.115)*pow(sat(l/.30),1.25):l; const float a=.66,m=.982; float y=l>a?a+(m-a)*(1.-exp(-(l-a)/(m-a))):l; C*=1.10*pow(clamp(y/max(x,1e-3),.0,1.15),1.1);
 vec2 ab=vec2(cos(h),sin(h))*C; vec2 tint=mix(vec2(cos(4.98),sin(4.98))*.022,vec2(cos(1.25),sin(1.25))*.014,smoothstep(.25,.8,y)); ab+=tint*(1.-smoothstep(.0,.05,C));
 // 色域の端まで（何倍の彩度まで入るか）を二分探索で求め、端の手前から滑らかに詰める。赤が 255 に張りついて階調が消えるのを防ぐ
 float lo=0.,hi=1.7; for(int i=0;i<9;i++){ float k=.5*(lo+hi); vec3 t=rgb(vec3(y,ab*k)); if(any(lessThan(t,vec3(0.)))||any(greaterThan(t,vec3(1.))))hi=k; else lo=k; } float u=1./max(lo,1e-3); const float K=.66,M=.975; if(u>K)ab*=lo*(K+(M-K)*(1.-exp(-(u-K)/(M-K)))); c=rgb(vec3(y,ab)); c=clamp(c,0.,1.);
 c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); o=vec4(c+(n-.5)/255.,1.); }`;
