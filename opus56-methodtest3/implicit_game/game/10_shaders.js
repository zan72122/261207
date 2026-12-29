// ---------- GLSL。色の定数はすべて OKLCH から直した線形 RGB を uniform で渡す ----------
const GH = `#version 300 es
precision highp float; precision highp int; precision mediump sampler2DShadow; precision mediump samplerCube; precision mediump sampler3D; precision highp sampler2D;
float sat(float x){return clamp(x,0.,1.);}
`;
const GLOOK = `uniform vec3 k_sundir,k_sun,k_zen,k_mid,k_hor_s,k_hor_a,k_belt,k_gnd,k_glow;
vec3 sky(vec3 d,float disk){ vec3 s=k_sundir; float az=(d.x*s.x+d.z*s.z)/max(length(d.xz)*length(s.xz),1e-4); float a=clamp(.5+.5*az,0.,1.); float e=max(d.y,0.);
 vec3 hor=mix(k_hor_a,k_hor_s,pow(a,2.2)), belt=mix(k_belt,k_hor_s,pow(a,2.5)); vec3 c=mix(hor,belt,smoothstep(0.,.13,e)); c=mix(c,k_mid,smoothstep(.10,.42,e)); c=mix(c,k_zen,smoothstep(.30,.95,e));
 float g=max(dot(d,s),0.); c+=k_glow*(.40*pow(g,40.)+.16*pow(g,6.)); c+=k_sun*disk*2.*smoothstep(.9990,.9997,g); if(d.y<0.)c=mix(c,k_gnd,smoothstep(0.,.10,-d.y)); return c; }
`;
// 明るさの丸めと色域合わせは OKLCH の上で行い、その結果を立体の表（LUT）に焼いて画素ごとに引く
const GTONE = `uniform sampler3D u_lut; uniform float u_exp,u_hdr;
vec4 tone(vec3 c,vec2 fc){ if(u_hdr>.5)return vec4(min(c,vec3(30.)),1.); vec3 t=(log2(c*u_exp+.004)+7.96)/11.6; vec3 o=textureLod(u_lut,clamp(t,0.,1.)*(32./33.)+.5/33.,0.).rgb; float n=fract(52.9829189*fract(dot(fc,vec2(.06711056,.00583715)))); return vec4(o+(n-.5)/255.,1.); }
`;
const VLUT = GH + `out vec2 v_u; void main(){ vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2); v_u=q; gl_Position=vec4(q*2.-1.,0.,1.); }`;
const FLUT = GH + `in vec2 v_u; out vec4 o; uniform float u_z;
vec3 lab(vec3 c){ vec3 l=pow(max(mat3(.4122214708,.2119034982,.0883024619,.5363325363,.6806995451,.2817188376,.0514459929,.1073969566,.6299787005)*c,0.),vec3(1./3.)); return mat3(.2104542553,1.9779984951,.0259040371,.7936177850,-2.4285922050,.7827717662,-.0040720468,.4505937099,-.8086757660)*l; }
vec3 rgb(vec3 c){ vec3 l=mat3(1.,1.,1.,.3963377774,-.1055613458,-.0894841775,.2158037573,-.0638541728,-1.2914855480)*c; l=l*l*l; return mat3(4.0767416621,-1.2684380046,-.0041960863,-3.3077115913,2.6097574011,-.7034186147,.2309699292,-.3413193965,1.7076147010)*l; }
void main(){ vec3 s=(vec3(v_u*33.-.5,u_z))/32.; vec3 c=max(exp2(s*11.6-7.96)-.004,0.); vec3 L=lab(c); float x=L.x,C=length(L.yz),h=C>1e-5?atan(L.z,L.y):0.;
 float l=.50+(x-.50)*1.06; l=l<.32?.125+(.32-.125)*pow(sat(l/.32),1.12):l; const float a=.70,m=.975; float y=l>a?a+(m-a)*(1.-exp(-(l-a)/(m-a))):l; C*=1.07*pow(clamp(y/max(x,1e-3),.0,1.15),1.05);
 vec2 ab=vec2(cos(h),sin(h))*C; vec2 tint=mix(vec2(cos(4.98),sin(4.98))*.022,vec2(cos(1.25),sin(1.25))*.014,smoothstep(.25,.8,y)); ab+=tint*(1.-smoothstep(.0,.05,C));
 float lo=0.,hi=1.7; for(int i=0;i<10;i++){ float k=.5*(lo+hi); vec3 t=rgb(vec3(y,ab*k)); if(any(lessThan(t,vec3(0.)))||any(greaterThan(t,vec3(1.))))hi=k; else lo=k; } float u=1./max(lo,1e-3); const float K=.66,M=.975; if(u>K)ab*=lo*(K+(M-K)*(1.-exp(-(u-K)/(M-K)))); c=clamp(rgb(vec3(y,ab)),0.,1.);
 o=vec4(mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.); }`;
const GVTX = `
layout(location=0) in vec4 a_p; layout(location=1) in vec2 a_n; layout(location=2) in vec4 a_c; layout(location=3) in vec4 a_m; layout(location=4) in vec4 a_g; layout(location=5) in vec2 a_t; layout(location=6) in vec2 a_d; layout(location=7) in float a_th;
uniform vec3 u_lo; uniform float u_ext; uniform mat4 u_vp;
vec3 octd(vec2 e){vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x>=0.?1.:-1.,v.y>=0.?1.:-1.);return normalize(v);}
#ifdef MORPH
layout(location=10) in vec3 a_p0; layout(location=11) in vec2 a_n0; layout(location=12) in vec3 a_p1; layout(location=13) in vec2 a_n1; uniform float u_mk;
#endif
#if defined(MORPH)||defined(RIGID)
uniform mat4 u_model;
#endif
#ifdef INST
uniform vec4 u_ip[14],u_iq[14]; // 位置と大きさ・向き（四元数）
vec3 qro(vec4 q,vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
#endif
#ifdef SKINNED
layout(location=8) in uvec4 a_j; layout(location=9) in vec4 a_w; uniform highp sampler2D u_bones; uniform float u_blink; uniform vec3 u_eyeL,u_eyeR,u_lidL,u_lidR; uniform int u_boff;
mat4 bone(uint j){ int k=int(j)*3+u_boff; vec4 a=texelFetch(u_bones,ivec2(k,0),0),b=texelFetch(u_bones,ivec2(k+1,0),0),c=texelFetch(u_bones,ivec2(k+2,0),0); return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.); }
mat3 rotAxis(vec3 a,float t){float c=cos(t),s=sin(t);float k=1.-c;return mat3(c+a.x*a.x*k,a.y*a.x*k+a.z*s,a.z*a.x*k-a.y*s,a.x*a.y*k-a.z*s,c+a.y*a.y*k,a.z*a.y*k+a.x*s,a.x*a.z*k+a.y*s,a.y*a.z*k-a.x*s,c+a.z*a.z*k);}
#endif
void place(inout vec3 p,inout vec3 n,inout vec3 t,float w1){
#ifdef MORPH
 p=u_lo+mix(a_p0,a_p1,u_mk)*u_ext; n=normalize(mix(octd(a_n0),octd(a_n1),u_mk));
#endif
#ifdef SKINNED
 #ifdef FACE
 if(w1>.004){ bool L=p.x>0.; vec3 c=L?u_eyeL:u_eyeR; mat3 R=rotAxis(L?u_lidL:u_lidR,u_blink*w1); p=c+R*(p-c); n=normalize(mix(R*n,normalize(p-c),smoothstep(.10,.75,u_blink)*smoothstep(.01,.22,w1)*.92)); }
 #endif
 mat4 B=bone(a_j.x)*a_w.x; if(a_w.y>0.)B+=bone(a_j.y)*a_w.y; if(a_w.z>0.)B+=bone(a_j.z)*a_w.z; if(a_w.w>0.)B+=bone(a_j.w)*a_w.w; p=(B*vec4(p,1.)).xyz; n=normalize(mat3(B)*n); t=mat3(B)*t;
#endif
#if defined(MORPH)||defined(RIGID)
 p=(u_model*vec4(p,1.)).xyz; n=normalize(mat3(u_model)*n); t=mat3(u_model)*t;
#endif
#ifdef INST
 { vec4 q=u_iq[gl_InstanceID],o=u_ip[gl_InstanceID]; p=o.xyz+qro(q,p*o.w); n=qro(q,n); t=qro(q,t); }
#endif
}
`;
const VSCENE = (def) => GH + def + GVTX + `
#ifdef RUN
uniform vec4 u_run; uniform float u_rl;
#endif
#ifdef FOUNT
uniform highp float u_time;
// 落ちるチョコの筋：縁から落ち始めてからの時間で模様を送る（下ほど速く、間のびする）。戻り値 x=ふくらみ y=その縦の傾き z=縁からの立ち上がり
vec3 fallW(float y,float sid,float tm){ float y0=y>1.56?2.36:1.56; float h=max(y0-y,0.),v=sqrt(.12+5.6*h),ta=(v-.346)/2.8; float s=tm-ta+sid*1.37; float a=s*8.+2.1*sin(s*2.3+sid),b=s*15.+1.7*sin(s*3.7+sid*2.1); float w=.62*sin(a)+.38*sin(b); float d=.62*cos(a)*(8.+4.83*cos(s*2.3+sid))+.38*cos(b)*(15.+6.29*cos(s*3.7+sid*2.1)); float k=smoothstep(.04,.34,h); return vec3(w*k,d/v*k,k); }
#endif
#ifdef INST
uniform vec4 u_ic[14]; flat out vec4 v_ic;
#endif
uniform vec3 u_an[15]; uniform ivec2 u_anr; uniform highp vec3 u_eye; flat out float v_fd;
/* centroid：縁の画素で値が三角形の外へ延長され、白い点線になるのを防ぐ */ centroid out highp vec3 v_p,v_o; centroid out vec3 v_n,v_t; centroid out vec4 v_c,v_m; centroid out vec3 v_g; centroid out vec3 v_x; flat out int v_det; flat out vec3 v_ax,v_az;
void main(){
#ifdef INST
 v_ic=u_ic[gl_InstanceID];
#endif
#if defined(MORPH)||defined(RIGID)
 v_ax=normalize(u_model[0].xyz); v_az=normalize(u_model[2].xyz);
#else
 v_ax=vec3(1,0,0); v_az=vec3(0,0,1);
#endif
 vec3 p=u_lo+a_p.xyz*u_ext; vec3 n=octd(a_n); vec3 t=dot(a_t,a_t)>1e-4?octd(a_t):vec3(0); float w1=a_d.y/255.; 
#ifdef RUN
 { float b=(u_run.w>0.?u_run.y-a_p.w:a_p.w-u_run.x)*u_rl; float fr=1.-clamp(b/.13,0.,1.); p.y=min(p.y,.0205+.0155*u_run.z)-.0125*fr*fr*step(.5,abs(u_run.w)); }
#endif
 place(p,n,t,w1); v_o=u_lo+a_p.xyz*u_ext;
 v_fd=u_anr.x<0?1.-smoothstep(u_an[0].x*.92,u_an[0].x,length(p-u_eye)):0.; { float bd=99.; for(int i=max(u_anr.x,0);i<u_anr.y;i++){ float d=length(p.xz-u_an[i].xy); if(d<bd){ bd=d; v_fd=u_an[i].z; } } }
#ifdef FOUNT
 { float sid=floor(a_m.y*16.+.5)-1.; float e=p.y>1.56?1.51:.475; if(sid>-.5&&abs(n.y)<.6){ vec3 f=fallW(p.y,sid,u_time); p+=normalize(vec3(n.x,0.,n.z)+1e-5)*f.x*.0055*smoothstep(e,e+.05,p.y); } }
#endif
 v_p=p;v_n=n;v_t=t; v_c=vec4(pow((a_c.rgb+.055)/1.055,vec3(2.4)),a_c.a); v_m=a_m; float m=a_g.a*a_g.a*6.; v_g=a_g.rgb*a_g.rgb*m; v_x=vec3(a_th,a_p.w,w1); v_det=int(a_d.x+.5); gl_Position=u_vp*vec4(p,1.); }`;
const VSHADOW = (def) => GH + def + GVTX + `void main(){ vec3 p=u_lo+a_p.xyz*u_ext; vec3 n=octd(a_n),t=vec3(0); place(p,n,t,a_d.y/255.); gl_Position=u_vp*vec4(p,1.); }`;
const FSHADOW = GH + `out vec4 o; void main(){o=vec4(1);}`;
// 画素側の共通部：影・映り込み・光沢
const GFS = GLOOK + GTONE + `
centroid in highp vec3 v_p,v_o; centroid in vec3 v_n,v_t; centroid in vec4 v_c,v_m; centroid in vec3 v_g; centroid in vec3 v_x; flat in int v_det; flat in vec3 v_ax,v_az; out vec4 o;
uniform highp vec3 u_eye; uniform highp float u_time; uniform samplerCube u_env; uniform sampler3D u_ns; uniform sampler2DShadow u_sh0,u_sh1; uniform highp mat4 u_sm0,u_sm1; uniform vec2 u_shp; uniform vec3 u_cont; uniform vec4 u_foot[3];
#ifdef DYN
uniform vec3 u_amb[6];
vec3 amb(vec3 n){ vec3 q=n*n; return q.x*(n.x>0.?u_amb[0]:u_amb[1])+q.y*(n.y>0.?u_amb[2]:u_amb[3])+q.z*(n.z>0.?u_amb[4]:u_amb[5]); }
#endif
vec4 nz(vec3 p){ return texture(u_ns,p*.0625)*2.-1.; } // xyz=傾き a=値（1マス=1）
float pcf(sampler2DShadow s,vec3 c,float px){
#ifdef HQ
 vec2 uv=c.xy/px+.5, f=fract(uv); uv=(floor(uv)-.5)*px; vec2 w0=4.-3.*f,w1=vec2(7.),w2=1.+3.*f; vec2 a=((3.-2.*f)/w0-2.)*px,b=((3.+f)/w1)*px,d=(f/w2+2.)*px; a+=0.; 
 float r=w0.x*w0.y*texture(s,vec3(uv+vec2(a.x,a.y),c.z))+w1.x*w0.y*texture(s,vec3(uv+vec2(b.x,a.y),c.z))+w2.x*w0.y*texture(s,vec3(uv+vec2(d.x,a.y),c.z))+w0.x*w1.y*texture(s,vec3(uv+vec2(a.x,b.y),c.z))+w1.x*w1.y*texture(s,vec3(uv+vec2(b.x,b.y),c.z))+w2.x*w1.y*texture(s,vec3(uv+vec2(d.x,b.y),c.z))+w0.x*w2.y*texture(s,vec3(uv+vec2(a.x,d.y),c.z))+w1.x*w2.y*texture(s,vec3(uv+vec2(b.x,d.y),c.z))+w2.x*w2.y*texture(s,vec3(uv+vec2(d.x,d.y),c.z)); return r/144.;
#else
 return (texture(s,vec3(c.xy+vec2(-.6,-.6)*px,c.z))+texture(s,vec3(c.xy+vec2(.6,-.6)*px,c.z))+texture(s,vec3(c.xy+vec2(-.6,.6)*px,c.z))+texture(s,vec3(c.xy+vec2(.6,.6)*px,c.z)))*.25;
#endif
}
float shadow(vec3 p,vec3 n){ float nd=max(dot(n,k_sundir),0.); if(dot(n,k_sundir)<-.25)return 0.; float r=1.; vec3 c=(u_sm0*vec4(p+n*.016*(1.3-nd),1.)).xyz*.5+.5; if(all(greaterThan(c,vec3(.002)))&&all(lessThan(c,vec3(.998))))r=pcf(u_sh0,c-vec3(0.,0.,.0004),u_shp.x);
#ifndef NODYNSH
 if(r>.004){ c=(u_sm1*vec4(p+n*.012*(1.3-nd),1.)).xyz*.5+.5; if(all(greaterThan(c,vec3(.002)))&&all(lessThan(c,vec3(.998))))r*=pcf(u_sh1,c-vec3(0.,0.,.0006),u_shp.y); }
#endif
 return r; }
float D(float nh,float a){float a2=a*a;float d=nh*nh*(a2-1.)+1.;return a2/(3.14159*d*d);} float Vs(float nl,float nv,float a){float k=a*.5+.0001;return .25/((nl*(1.-k)+k)*(nv*(1.-k)+k));}
vec3 envl(vec3 r,float rough){ return textureLod(u_env,r,rough*(1.7-.7*rough)*6.).rgb; }
vec3 fog(vec3 c,vec3 V,float dist){ float f=1.-exp(-max(dist-11.,0.)/115.); return f<.003?c:mix(c,sky(normalize(vec3(-V.x,abs(V.y)*.3+.03,-V.z)),0.),f); }
// 足もとの接触影：暗い青紫へ寄せる
float contact(vec3 p){ float k=1.; for(int i=0;i<3;i++){ vec3 q=(p-u_foot[i].xyz); float r=u_foot[i].w; if(r<=0.)continue; float d=length(vec2(length(q.xz),q.y*.8)); k*=1.-.80*exp(-d*d/(r*r)); } return k; }
vec3 bumpN(vec3 N,vec3 g){ return normalize(N-(g-N*dot(g,N))); }
`;
const FGEN = (def) => GH + def + GFS + `
flat in float v_fd;
#if !defined(INST)&&!defined(SKINNED)&&!defined(RIGID)
#define FOLK
uniform vec4 u_fw[3],u_fr[3]; // 窓の中心と現れ具合・（右向き x,z、手を振る角度、姿：0 女の人 1 パン屋 2 子ども ＋お辞儀）
float cap2(vec2 p,vec2 a,vec2 b,float ra,float rb){ vec2 q=p-a,d=b-a; float k=sat(dot(q,d)/dot(d,d)); return length(q-d*k)-mix(ra,rb,k); }
float smn(float a,float b,float k){ float h=sat(.5+.5*(b-a)/k); return mix(b,a,h)-k*h*(1.-h); }
/// 灯りのついた布に映る、人のやわらかい影。u は肩の少し上を原点とする窓の面の座標
float folk(vec2 u,float wv,float kd,float k){ int t=int(kd); float bow=fract(kd)*1.6,s=t==2?.86:1.; vec2 p=u; p.y+=(1.-smoothstep(0.,1.,k))*.40+(t==2?.09:0.); p/=s; p.x-=.10*bow*(p.y+.4);
 vec2 h=vec2(bow*.05,.20-bow*.07),q=p-h; float d=min(length(q*vec2(1.12,.94))-.092,length((q-vec2(0,-.045))*vec2(1.35,1.))-.075);
 d=smn(d,cap2(p,vec2(0,.10),vec2(0),.034,.034),.03); d=smn(d,cap2(p,vec2(-.095,-.075),vec2(.095,-.075),.055,.055),.05); d=smn(d,cap2(p,vec2(0,-.12),vec2(0,-.75),.125,.17),.05); d=smn(d,cap2(p,vec2(-.13,-.09),vec2(-.185,-.42),.042,.036),.03);
 if(t==0){ d=smn(d,length((q-vec2(0,.018))*vec2(.98,1.))-.108,.02); d=smn(d,length(q-vec2(.02,.135))-.048,.022); } // まとめ髪
 if(t==1){ d=min(d,max(abs(q.x)-.080,abs(q.y-.110)-.055)-.008); vec2 c=q-vec2(0,.185); d=smn(d,min(min(length(c-vec2(-.062,0))-.056,length(c-vec2(.062,0))-.056),length(c-vec2(0,.022))-.066),.02); } // パン屋の帽子
 if(t==2){ d=smn(d,length(q-vec2(0,.015))-.103,.02); vec2 m=vec2(abs(q.x),q.y); d=min(d,min(cap2(m,vec2(.100,-.035),vec2(.128,-.175),.026,.036),cap2(m,vec2(.128,-.175),vec2(.134,-.225),.030,.010))); d=min(d,length((m-vec2(.103,-.03))*vec2(1,1.2))-.028); } // おさげ
 if(wv>-9.){ vec2 e=vec2(.235,-.165); float a=wv*.36+.10; vec2 c=vec2(sin(a),cos(a)),r=vec2(c.y,-c.x),w=e+c*.185,m=w+c*.034; d=smn(d,cap2(p,vec2(.125,-.085),e,.043,.036),.03); d=smn(d,cap2(p,e,w,.035,.026),.02); d=smn(d,length(p-m)-.036,.015); for(int i=0;i<4;i++){ float j=float(i)-1.5; d=min(d,cap2(p,m+r*j*.016,m+c*(.068-abs(j)*.006)+r*j*.022,.0105,.0100)); } d=min(d,cap2(p,m-r*.012,m+c*.026-r*.056,.0115,.0110)); }
 else d=smn(d,cap2(p,vec2(.13,-.09),vec2(.185,-.42),.042,.036),.03);
 return smoothstep(.018,-.016,d*s)*smoothstep(0.,.55,k); }
#endif
#ifdef INST
flat in vec4 v_ic; uniform vec4 u_bite,u_ct; uniform vec3 u_btn,u_flesh; uniform vec4 u_bdir; // かじった面・チョコがけ（色と高さ）・切り口の向きと色
#endif
#ifdef TRAY
uniform sampler2D u_sil; uniform vec3 u_goldc;
float slk(vec2 q,float k){ return texture(u_sil,vec2(q.x/.84+.5,(clamp(q.y/.84+.5,.01,.99)+k)/9.)).r*.24-.12; }
#endif
// 水盤の彫りの高さ（円い窪み＋しずく＋玉飾り）。q = (円周に沿った長さ, 高さ)
float hst(vec2 q){ const float P=.52229; float u=(fract(q.x/P)-.5)*P; float v=q.y-.262; float n=length(vec2(u,v))-.088; float h=.032*(smoothstep(-.016,.010,n)-1.)+.010*exp(-(n-.020)*(n-.020)/.00020);
 float vd=q.y-.236; float w=.045*max(1.-pow(max(vd/.098,0.),1.2),0.); float dr=vd<0.?length(vec2(u,vd))-.045:abs(u)-w; float dm=sat(-dr/.045); h+=.036*sqrt(max(1.-(1.-dm)*(1.-dm),0.))*smoothstep(0.,.10,dm);
 float u2=(fract(q.x/P+.5)-.5)*P; float r2=length(max(vec2(abs(u2)-.070,abs(v)-.044),0.))-.020; h+=.007*exp(-r2*r2/.00006);
 const float B=.0653; vec2 b=vec2((fract(q.x/B)-.5)*B,q.y-.404); h+=sqrt(max(.00078-dot(b,b),0.))*.95; return h; }
// 葉の重なり：1マスに1枚の葉を置き、いちばん手前の葉の傾き・葉脈・色むらを返す（生け垣と木立）
vec3 lh3(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)+.071); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
vec3 lfg; float lfa;
vec3 leaves(vec3 q,vec3 N,vec3 col){ vec3 b=floor(q-.5); float best=0.; vec3 id=vec3(.5),g=vec3(0.); float rib=0.,ed=0.;
 for(int i=0;i<8;i++){ vec3 c=b+vec3(i&1,(i>>1)&1,i>>2),r=lh3(c); vec3 l=q-(c+.2+.6*r); l-=N*dot(l,N)*.55; vec3 ax=r.zxy-.5+vec3(0.,-.25,0.); ax=normalize(ax-N*dot(ax,N)+1e-4); vec3 sd=cross(N,ax); float u=dot(l,ax),w=dot(l,sd); float e=length(vec2(u/.60,w/(.36-.16*u/.60))); if(e<1.){ float z=.12+(1.-e)*.35+r.y*.55; if(z>best){ best=z; id=r; float sg=w<0.?-1.:1.; g=sd*sg*.38+(r-.5)*1.05-ax*u*.6; rib=smoothstep(.05,.0,abs(w))*smoothstep(1.,.6,e); ed=smoothstep(.72,1.,e); } } }
 lfg=best>0.?g:vec3(0.); lfa=best>0.?mix(.46,1.,smoothstep(.12,.70,best))*(1.-.20*ed):.34; vec3 t=mix(vec3(.80,.86,.92),vec3(1.24,1.14,.82),id.x); return best>0.?col*t*(1.+.16*rib):col*.55; }
void main(){ if(v_fd>0.){ float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); if(n<v_fd)discard; } vec3 N=normalize(v_n); vec3 E=u_eye-v_p; if(!gl_FrontFacing&&dot(N,E)<0.)N=-N; float dist=length(E); vec3 V=E/dist; vec3 col=max(v_c.rgb,vec3(.001)); float ao=sat(v_c.a),rough=v_m.x,metal=v_m.y,sss=v_m.z,sheen=v_m.w; int det=v_det; vec3 p=v_o; float lsh=1.; vec4 glo=vec4(0.);
#ifdef INST
 if(u_bite.w<90.){ /* かじった跡：歯形の丸みのある面で切り、切り口は中身の色で塗る */ vec3 sd=normalize(cross(u_bite.xyz,vec3(.31,.2,.93))); float a=dot(p,sd); float e=dot(p,u_bite.xyz)-u_bite.w+.0042*abs(sin(a*150.))+.05*a*a*10.; if(e>0.)discard; if(!gl_FrontFacing){ N=normalize(u_btn+.25*nz(p*300.).xyz); col=u_flesh*(1.+.22*nz(p*260.).a); rough=.85; metal=0.; sss=.5; det=0; ao=.85; } }
 if(det==22)col=v_ic.rgb*(.80+.24*ao);
 if(det==10&&v_ic.x<1.){ float r=sat(v_ic.x*1.35-.35*smoothstep(-.02,-.07,p.y)); col=mix(vec3(.62,.70,.34)*(.85+.3*sat(col.g/max(col.r,.05))),col,r); }
 if(u_ct.w>-1.&&gl_FrontFacing){ float an=atan(p.z,p.x); float lv=u_ct.w+.0045*sin(an*3.+1.)+.0022*sin(an*7.); float k=smoothstep(.0006,-.0006,p.y-lv); if(k>0.){ col=mix(col,u_ct.rgb,k); rough=mix(rough,.13,k); sss*=1.-k; if(k>.5)det=5; N=normalize(mix(N,normalize(v_n),k)); } }
#endif
#ifdef TRAY
 { float R=length(v_p.xz),an=atan(v_p.z,v_p.x),k=mod(floor((1.256637-an)/.6981317+.5),9.),a0=1.256637-k*.6981317; vec2 e=vec2(cos(a0),sin(a0)); vec2 q=vec2(v_p.x*e.y-v_p.z*e.x,dot(v_p.xz,e)-3.5); if(length(q)<.42&&v_p.y>.040){ float s=slk(q,k),w=max(fwidth(s),.0006); float b=1.-smoothstep(.0052-w,.0052+w,abs(s-.0185)); b*=smoothstep(.030,.046,abs(R-3.5)+step(length(q),.20)); col=mix(col,u_goldc*.92,b); metal=mix(metal,.72,b); rough=mix(rough,.30,b); if(b>.5)det=0; } }
#endif
#ifdef DYN
 metal*=.62;
#endif
#ifdef DYN
 vec3 G=amb(N);
#else
 vec3 G=max(v_g,vec3(0));
#endif
#ifdef FOLK
 if(det==9)for(int i=0;i<3;i++){ vec4 w=u_fw[i],f=u_fr[i]; if(w.w<=0.)continue; vec3 q=v_p-w.xyz; vec2 u=vec2(q.x*f.x+q.z*f.y,q.y); if(abs(u.x)>.55||abs(u.y)>.85||abs(dot(q.xz,vec2(-f.y,f.x)))>.12)continue; col*=mix(vec3(1),vec3(.66,.47,.37),folk(u,f.z,f.w,w.w)); }
#endif
 if(det==9){ vec3 e=col*(v_p.y>2.6&&length(v_p.xz)<8.?mix(1.25,1.9,sat(dot(N,V))):1.15); o=tone(fog(e,V,dist),gl_FragCoord.xy); return; }
 if(det==12){ /* 雲：小さなもこもこは画素側で */ vec4 c1=nz(p*.085),c2=nz(p*.21); N=normalize(N+c1.xyz*.70+c2.xyz*.30); ao=sat(ao+c1.a*.16); float nl=dot(N,k_sundir),w=sat(nl*.6+.45); vec3 e=k_sun*w*w*.50+mix(k_belt,k_zen,.5)*.75+k_hor_s*sat(-N.y)*.25; vec3 c=col*e*(.55+.45*ao); c=mix(c,sky(normalize(-V+vec3(0,.02,0)),0.),(1.-exp(-dist/230.))*.75); o=tone(c,gl_FragCoord.xy); return; }
 if(det==18){ float r=length(p.xz),an=atan(p.z,p.x); float w=max(fwidth(r),.0003); float g=1.-smoothstep(.0011-w*.5,.0011+w,abs(p.y+.026)); g=max(g,.8*(1.-smoothstep(.0006-w*.5,.0006+w,abs(p.y+.0325)))); float f=(r-(.036+.013*cos(an*5.)))*.75; g=max(g,1.-smoothstep(.0011-w*.5,.0011+w,abs(f))); g=max(g,1.-smoothstep(.0075-w,.0075+w,r)); float dt=length(vec2((fract(an*.7957747)-.5)*1.2566371*r,p.y+.050))-.0036; g=max(g,1.-smoothstep(-w,w,dt)); g*=smoothstep(.004,.001,w); col=mix(col,vec3(.80,.52,.20),g); metal=mix(metal,.78,g); rough=mix(rough,.28,g); float dp=smoothstep(-.012,-.095,p.y); ao*=1.-.34*dp; col*=mix(vec3(1.),vec3(.80,.88,.90),dp*(1.-g)); }
 vec3 T=dot(v_t,v_t)>.05?normalize(v_t):vec3(0);
 if(det==19&&dist>=26.)metal=0.;
 if(dist<26.){ vec3 bg=vec3(0);
  if(det==6){ vec4 a=nz(p*7.),b=nz(p*43.); bg=a.xyz*.05+b.xyz*.085; col*=1.+.16*a.a+.12*b.a; }
  else if(det==17){ float r=length(p.xz); vec4 a=nz(p*7.),b=nz(p*43.); col*=1.+.16*a.a+.12*b.a; bg=a.xyz*.04+b.xyz*.075; if(r>1.29&&p.y>.14&&p.y<.45&&dist<14.){ float an=atan(p.z,p.x); vec2 q=vec2(an*1.33,p.y); vec3 T=vec3(-p.z,0.,p.x)/r; float e=max(.0016,dist*.0009),h0=hst(q); float k=(1.-smoothstep(7.,14.,dist))*smoothstep(.14,.16,p.y); bg+=(T*(hst(q+vec2(e,0.))-hst(q-vec2(e,0.)))+vec3(0,1,0)*(hst(q+vec2(0.,e))-hst(q-vec2(0.,e))))/(2.*e)*k*.9; float cv=sat(-h0/.032); ao*=1.-.50*cv*k; col*=mix(vec3(1.),vec3(.80,.72,.72),cv*k);
    vec2 lt=vec2(dot(k_sundir,T),k_sundir.y); float ln=max(dot(k_sundir,normalize(vec3(p.x,0.,p.z))),.15); float oc=0.; for(int i=1;i<4;i++){ float s=.011*float(i); oc=max(oc,hst(q+lt*s)-h0-ln*s); } lsh=1.-smoothstep(.0,.010,oc)*k; } }
  else if(det==16){ float q=p.y/.074,w=fwidth(q),f=fract(q),k=1.-smoothstep(.25,.9,w); float gap=smoothstep(.0,.10+w,f)*smoothstep(1.,.90-w,f); bg=vec3(0.,mix(.42,-.30,f),0.)*k*-1.; col*=mix(1.,mix(.30,1.06-.34*(1.-f),gap),k*.92); ao*=mix(1.,.45+.55*gap,k); vec4 a=nz(p*vec3(70.,20.,70.)); col*=1.+.10*a.a; }
  else if(det==19){ float x=(metal-.5)*1.4,y=p.y,sx=x<0.?-1.:1.; metal=0.; vec3 X=normalize(vec3(N.z,0.,-N.x)+1e-5); vec2 g=vec2(0.); vec2 a0=vec2(length(vec2(x,max(y-1.58,0.))),0.);
   if(a0.x<.425&&abs(X.y)<.2){ vec4 a=nz(vec3(x*90.,y*11.,p.z*3.)); g=a.xy*.05; col*=1.+.14*a.a; ao*=mix(.40,.92,smoothstep(.425,.345,a0.x)); float lo=step(y,.83); vec2 h=vec2(.128,mix(.285,.30,lo)),q=vec2(abs(x)-.185,y-mix(1.20,.46,lo)),b=abs(q)-h; float d=length(max(b,0.))+min(max(b.x,b.y),0.),w=max(fwidth(d),.0004); vec2 e=b.x>b.y?vec2(sign(q.x)*sx,0.):vec2(0.,sign(q.y));
    float r=length(vec2(x,y-1.585)),fan=smoothstep(.318+w,.318-w,max(r,.318-(y-1.60))); float gr=1.-smoothstep(.0,.007+w,abs(d+.004)); float bev=smoothstep(-.050-w,-.046,d)*smoothstep(-.010+w,-.014,d); float up=1.-smoothstep(1.50,1.52,y);
    g+=e*bev*.55*up; ao*=1.-.62*gr*up; col*=1.-.42*gr*up; col*=1.+.10*up*smoothstep(-.050,-.056,d);
    float an=atan(y-1.60,x),mu=min(r<.115?1.:min(abs(sin(an-1.0472))*r,abs(sin(an-2.0944))*r),abs(r-.115)); mu=min(mu,.318-max(r,.318-(y-1.60))); float gl=fan*smoothstep(.011-w,.011+w,mu); ao*=1.-.5*fan*(1.-smoothstep(.0,.03,abs(mu-.011)))*(1.-gl); if(gl>0.){ float f=.5+.5*nz(vec3(x*14.,y*14.,3.)).a; glo=vec4(mix(vec3(.93,.50,.17),vec3(.80,.33,.10),f*.6)*1.12,gl); } }
   bg=X*g.x+vec3(0.,g.y,0.); }
  else if(det==8){ vec4 a=nz(p*vec3(90.,14.,90.)); bg=a.xyz*.04; col*=1.+.14*a.a; }
  else if(det==4){ vec4 a=nz(p*vec3(420.,160.,420.)); bg=a.xyz*.07*sheen; col*=1.+.10*sheen*a.a; }
  else if(det==14||det==1){ vec4 a=nz(p*9.); bg=a.xyz*.07; col*=1.+.22*a.a; }
  else if(det==20||det==21){ float s=det==20?21.:6.5; vec4 a=nz(p*(det==20?5.:1.6)); vec3 lf=leaves(p*s+a.xyz*.5,N,col); float k=1.-smoothstep(.45,1.2,length(fwidth(p*s))); bg=lfg*k*(det==20?1.:.8)+a.xyz*.10; col=mix(col,lf,k); ao*=mix(.82,det==20?mix(lfa,.9,.18):mix(lfa,.88,.45),k); }
  else if(det==10){ bg=nz(p*400.).xyz*.03; }
  if(dot(bg,bg)>0.)N=bumpN(N,bg); }
 else if(det==14)col*=1.+.35*nz(p*1.7).a+.2*nz(p*6.).a;
 if(rough<.45&&det!=11){ float gN=length(fwidth(N)); rough=sqrt(rough*rough+min(gN*gN*.55,.12)); } // 画素より細かいうねりは、映り込みのぼけに置きかえて砂目を防ぐ
 float nv=max(dot(N,V),1e-3); vec3 L=k_sundir; float nl=dot(N,L); float sh=shadow(v_p,normalize(v_n))*lsh; vec3 H=normalize(L+V); float nh=sat(dot(N,H)),vh=sat(dot(V,H)); float a=max(rough*rough,.004); vec3 F0=mix(vec3(.04),col,metal);
 float ct=contact(v_p); vec3 occ=mix(u_cont,vec3(1),smoothstep(.0,.92,ao*ct)); vec3 diff=col*(1.-metal); vec3 dl=vec3(sat(nl)); if(sss>.01){ float w=.22*sss; dl=vec3(sat((nl+w)/(1.+w))); dl+=v_x.x*sss*exp(-vec3(.35,1.5,2.2)*(1.-v_x.x)*2.)*vec3(1.,.42,.28)*sat(dot(-normalize(v_n),L)*.6+.5)*.75; }
 vec3 c=diff*k_sun*dl*sh+diff*G*occ; if(sheen>.01)c+=sheen*pow(1.-nv,3.)*(G*occ*.55+k_sun*sh*sat(nl+.3)*.35)*pow(col,vec3(.4));
 vec3 fr=F0+(1.-F0)*pow(1.-vh,5.); if(nl>0.)c+=k_sun*sh*nl*min(fr*D(nh,a)*Vs(nl,nv,a),vec3(20.));
 vec3 R=reflect(-V,N); vec3 fe=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.); float so=sat(pow(nv+ao,exp2(-16.*a-1.))-1.+ao)*smoothstep(-.45,.30,R.y+.25*ao); vec3 e=det==5?mix(envl(R,.62),envl(R,.36),.45):envl(R,rough); /* ドレスの上掛け：景色は柔らかく、日の光だけ鋭く映す */ if(det==13){ c+=envl(refract(-V,N,.62),.05)*pow(col,vec3(1.2))*1.5; fe*=1.7; } c+=e*fe*mix(1.,so,.85)*ct;
 if(det==11)c=envl(R,.05)*(.10+.9*pow(1.-nv,4.))+vec3(.016,.014,.034);
 c=mix(c,glo.rgb,glo.a);
 o=tone(fog(c,V,dist),gl_FragCoord.xy); }`;
// 石畳：石の並びを画素側の式で作る（輪の幅と石の数を半径から決める）
const FFLOOR = (def) => GH + def + GFS + `
uniform vec3 u_st[5]; uniform vec3 u_grout; uniform sampler2D u_lm,u_la; uniform float u_lk; uniform vec2 u_lh; // 床に落ちる光の絵（まわりの光と遮蔽）
float h21(vec2 p){ uvec2 q=uvec2(ivec2(p)+4096); uint h=q.x*0x8da6b343u^q.y*0xd8163841u; h=(h^(h>>15))*0x2c1b3c6du; h=(h^(h>>12))*0x297a2d39u; h^=h>>15; return float(h&0xffffffu)/16777216.; }
void main(){ vec3 E=u_eye-v_p; float dist=length(E); vec3 V=E/dist; float ao=sat(v_c.a); vec3 G=max(v_g,vec3(0)); vec2 q=v_p.xz; float r=length(q); if(u_lk>0.){ vec2 u=q/(2.*u_lh.x)+.5; float k=u_lk*smoothstep(u_lh.x-.05,u_lh.x-.45,r); vec3 l=texture(u_lm,u).rgb; float a=texture(u_la,u).r; G=mix(G,l*l*u_lh.y,k); ao=mix(ao,a,k); } vec4 n1=nz(vec3(q.x*2.3,3.1,q.y*2.3)),n2=nz(vec3(q.x*26.,7.7,q.y*26.)),n3=nz(vec3(q.x*110.,1.3,q.y*110.));
 float px=max(length(dFdx(v_p.xz)),length(dFdy(v_p.xz)))*.6; const float W=.150; float rr=r+n1.a*.007; float ri=floor(rr/W); float rc=(ri+.5)*W; float nn=max(floor(6.28318*rc/(.150+.045*h21(vec2(ri,3.)))),8.); float an=atan(q.y,q.x)/6.28318+h21(vec2(ri,1.)); float k=fract(an)*nn; float ki=floor(k); vec2 id=vec2(ri,ki); float jw=(h21(id+.5)-.5)*.12;
 float arc=6.28318*rc/nn; vec2 l=vec2(rr-rc,(k-ki-.5)*arc); vec2 hb=vec2(W*.5-.0058,arc*.5-.0058)-abs(vec2(h21(id+9.)-.5,h21(id+17.)-.5))*.006; const float rd=.026; vec2 b=abs(l)-hb+rd; float d=length(max(b,0.))+min(max(b.x,b.y),0.)-rd; d+=n2.a*.0022;
 float cover=1.-smoothstep(-px-.0015,px+.0015,d); float far=smoothstep(.010,.055,px); cover=mix(cover,.86,far);
 vec2 g=max(b,0.); float gln=length(g); vec2 gd=gln>1e-4?g/gln*sign(l):(b.x>b.y?vec2(sign(l.x),0.):vec2(0.,sign(l.y))); float bev=smoothstep(-.020,.0,d)*.62*(1.-smoothstep(.004,.018,px)); vec2 er=q/max(r,1e-3),et=vec2(-er.y,er.x); vec2 til=(vec2(h21(id+31.),h21(id+37.))-.5)*.075*(1.-far); vec2 nx=(er*gd.x+et*gd.y)*bev*cover+er*til.x+et*til.y+(n2.xz*.055+n3.xz*.045)*(1.-.6*far);
 vec3 N=normalize(vec3(nx.x,1.,nx.y)); float hs=h21(id+3.); vec3 st=hs<.30?u_st[0]:hs<.56?u_st[1]:hs<.78?u_st[2]:hs<.93?u_st[3]:u_st[4]; vec3 av=(u_st[0]*.30+u_st[1]*.26+u_st[2]*.22+u_st[3]*.15+u_st[4]*.07); st=mix(st*(.90+.20*h21(id+23.)),av,far); st*=1.+.10*n1.a+.10*n2.a+.09*n3.a; vec3 col=mix(u_grout*(1.+.3*n3.a),st,cover); ao*=mix(.62,1.,cover);
 float worn=.5+.5*n1.a; float rough=mix(.92,mix(.40,.62,hs)+.10*n2.a+.08*worn,cover); float a=max(rough*rough,.01);
 float nv=max(dot(N,V),1e-3); vec3 L=k_sundir; float nl=dot(N,L); float sh=shadow(v_p,vec3(0,1,0)); vec3 H=normalize(L+V); float ct=contact(v_p); vec3 occ=mix(u_cont,vec3(1),smoothstep(0.,.92,ao*ct)); vec3 c=col*k_sun*sat(nl)*sh*mix(1.,.86+.14*ct,1.)+col*G*occ; if(nl>0.)c+=k_sun*sh*nl*min((.04+.96*pow(1.-sat(dot(V,H)),5.))*D(sat(dot(N,H)),a)*Vs(nl,nv,a),8.); vec3 R=reflect(-V,N); R.y=abs(R.y); c+=envl(R,rough)*(.04+(1.-rough-.04*(1.-rough))*pow(1.-nv,5.))*ao*ct*.8*cover;
 o=tone(fog(c,V,dist),gl_FragCoord.xy); }`;
// 液面のマーブル模様（着地点から渦を巻いて流れる筋）を起動時に1枚へ描く。左半分＝大きな水盤、右半分＝上の器
const FPOOL = GH + `in vec2 v_u; out vec4 o; uniform vec3 u_tl[4]; uniform float u_a0; uniform highp sampler3D u_ns;
float nv(vec2 q,float f,float s){ return texture(u_ns,vec3(q.x*f,s,q.y*f)*.0625).a*2.-1.; }
vec3 rgb(vec3 c){ vec3 l=mat3(1.,1.,1.,.3963377774,-.1055613458,-.0894841775,.2158037573,-.0638541728,-1.2914855480)*c; l=l*l*l; return mat3(4.0767416621,-1.2684380046,-.0041960863,-3.3077115913,2.6097574011,-.7034186147,.2309699292,-.3413193965,1.7076147010)*l; }
void main(){ bool hi=v_u.x>.5; vec2 q=(vec2(fract(v_u.x*2.),v_u.y)*2.-1.)*(hi?1.08:1.34); float r=length(q),a=atan(q.y,q.x); int n=hi?6:8; float lr=hi?.565:1.098,sc=hi?.62:1.; vec3 m=u_tl[hi?0:1];
 vec2 w0=vec2(nv(q,2.6,1.3),nv(q,2.6,7.7)); vec2 qw=q+w0*.05; float warp=.60*nv(qw,4.5,3.1)+.26*nv(qw,10.,5.3)+.10*nv(qw,22.,9.1);
 m.x+=.012*nv(qw,3.,11.)+.008*nv(qw,9.,13.);
 for(int i=0;i<n;i++){ int k=hi?(i==0||i==3?0:i==1?2:i==4?3:1):(i%4==0?1:i%4==1?0:i%4==2?2:3); float la=u_a0+float(i)*6.2831853/float(n); float da=mod(a-la,6.2831853); vec3 c=u_tl[k];
  float rc=lr-sc*(.085*da+.03*sin(da*4.)-.09*warp),w=sc*(.030+.016*da),e=(r-rc)/w; float f=exp(-da*.55); float s=smoothstep(1.,.45,abs(e))*f; s*=.72+.28*smoothstep(-.5,.5,sin(e*7.+warp*9.+da*3.)); m=mix(m,c,s);
  float e2=abs(r-rc+sc*(.075+.02*da))/(w*.35); m=mix(m,c,smoothstep(1.,.3,e2)*exp(-da*.8)*.8); float e3=abs(r-rc-sc*(.050+.012*da))/(w*.16); m=mix(m,c,smoothstep(1.,.2,e3)*exp(-da*.9)*.6);
  vec2 lp=lr*vec2(cos(la),sin(la)); float d=length(q-lp)/sc; m=mix(m,c,smoothstep(.115,.03,d+.03*warp)); }
 o=vec4(sqrt(clamp(rgb(m),0.,1.)),1.); }`;
// チョコ：流れの筋・波紋・混ざり模様・金への変化
const FCHOCO = (def) => GH + def + GFS + `
uniform vec3 u_ca,u_cb,u_cacc,u_goldc; uniform vec4 u_lc; uniform float u_mx; uniform float u_cm,u_mt,u_set,u_gold,u_goldy,u_kind; uniform vec4 u_cut; uniform vec4 u_rip[6]; uniform vec4 u_rim;
#ifdef RUN
uniform vec4 u_run; uniform float u_rl;
#endif
#ifdef FOUNT
// 落ちるチョコの筋：縁から落ち始めてからの時間で模様を送る（下ほど速く、間のびする）。戻り値 x=ふくらみ y=その縦の傾き z=縁からの立ち上がり
vec3 fallW(float y,float sid,float tm){ float y0=y>1.56?2.36:1.56; float h=max(y0-y,0.),v=sqrt(.12+5.6*h),ta=(v-.346)/2.8; float s=tm-ta+sid*1.37; float a=s*8.+2.1*sin(s*2.3+sid),b=s*15.+1.7*sin(s*3.7+sid*2.1); float w=.62*sin(a)+.38*sin(b); float d=.62*cos(a)*(8.+4.83*cos(s*2.3+sid))+.38*cos(b)*(15.+6.29*cos(s*3.7+sid*2.1)); float k=smoothstep(.04,.34,h); return vec3(w*k,d/v*k,k); }
#endif
 uniform vec4 u_ey,u_no; uniform sampler2D u_ptx; uniform vec3 u_pb[2]; uniform vec3 u_ceye; uniform float u_acs; uniform sampler2D u_sil; uniform float u_silk;
#ifdef POOL
uniform vec3 u_pud;
float sl(vec2 q){ return texture(u_sil,vec2(q.x/.84+.5,(clamp(q.y/.84+.5,.01,.99)+u_silk)/9.)).r*.24-.12; }
#endif
void main(){ vec3 N=normalize(v_n);
#ifndef LIVE
 if(!gl_FrontFacing)N=-N;
#endif
 vec3 E=u_eye-v_p; float dist=length(E); vec3 V=E/dist; vec3 col=v_c.rgb; float ao=sat(v_c.a),rough=v_m.x,sss=v_m.z,wet=1.; vec3 p=v_o; vec3 bg=vec3(0); float acc=0.,strk=9.;
#ifdef POOL
 { vec2 q=v_o.xz; float dd=sl(q),bed=.040-.034*smoothstep(0.,-.085,dd),m=v_p.y-bed; if(m<0.||dd>.006)discard; vec2 pu=q-u_pud.xy; float pl=max(length(pu),1e-3); vec4 pn=nz(vec3(pu/pl*.55+u_pud.xy*3.,u_silk*.37)); float fr=u_pud.z*(1.+pn.x*.42)-pl; if(fr<0.)discard; const float e=.012; vec2 gd=vec2(sl(q+vec2(e,0.))-sl(q-vec2(e,0.)),sl(q+vec2(0.,e))-sl(q-vec2(0.,e))); gd/=max(length(gd),1e-3); vec2 r=q-u_rip[0].xy; float d=length(r); vec2 g=pu/pl*pow(1.-smoothstep(0.,.045,fr),1.5)*1.5+gd*(1.-smoothstep(0.,.011,m))*.85-r/max(d,1e-3)*u_rip[0].z*cos(d*95.-u_time*13.)*exp(-d*9.)*.34; vec4 w=nz(vec3(q.x*7.,u_time*.5,q.y*7.)); g+=w.xz*.05*(1.-u_set); N=normalize(N+(v_ax*g.x+v_az*g.y)); vec4 k=nz(vec3(q.x*3.,2.+u_time*.05,q.y*3.)); strk=nz(vec3(q.x*6.+k.x*1.6,5.-u_time*.06,q.y*6.+k.z*1.6)).a+u_set; }
#endif
#ifdef RUN
 /* 溝いっぱいに満ちて進む液面。先は薄い舌の形で、溝の壁ぎわだけ持ち上がる。流れの筋は進む向きに長い */
 { float s=v_x.y,w=v_x.x; bool fw=u_run.w>0.; float bf=(fw?u_run.y-s:s-u_run.x)*u_rl,bt=(fw?s-u_run.x:u_run.y-s)*u_rl; float wb=nz(vec3(w*1.3,u_time*.25,5.)).a*.016; float cf=bf-w*w*.050-wb*(1.-w*w); if(cf<0.||bt<w*w*.028)discard;
  vec2 er=normalize(v_p.xz); vec3 al=vec3(-er.y,0.,er.x)*(fw?-1.:1.); vec3 gn=normalize(cross(dFdx(v_p),dFdy(v_p))); if(gn.y<0.)gn=-gn; float sx=(fw?s:1.-s)*u_rl; vec4 f=nz(vec3(sx*4.-u_time*abs(u_run.w)*1.6,w*3.2,3.)),f2=nz(vec3(sx*9.-u_time*abs(u_run.w)*2.4,w*7.,8.));
  N=normalize(mix(vec3(0,1,0),gn,.75)+vec3(er.x,0.,er.y)*(w*w*w*.34+f.y*.055+f2.y*.035)+al*(.60*pow(1.-smoothstep(0.,.030,cf),1.5)+f.x*.030)); strk=nz(vec3(sx*3.-u_time*abs(u_run.w)*1.2,w*3.6,7.)).a; }
#endif
#ifdef DISC
 if(dot(v_p,u_rim.xyz)+u_rim.w>0.)discard; { vec2 q=v_o.xz; float d=length(q); vec4 w=nz(vec3(q.x*2.2,u_time*.6,q.y*2.2)); vec2 r=v_p.xz-u_rip[0].xy; float e=length(r); vec2 g=w.xz*.05-r/max(e,1e-3)*u_rip[0].z*cos(e*130.-u_time*15.)*exp(-e*14.)*.32+q*smoothstep(.86,1.,d)*-.5; N=normalize(vec3(g.x,1.,g.y)); }
#endif
#ifdef FOUNT
 { bool hi=v_p.y>.9; vec2 pq=v_p.xz/(hi?1.08:1.34)*.5+.5; vec3 pt=texture(u_ptx,vec2((clamp(pq.x,.004,.996)+(hi?1.:0.))*.5,pq.y)).rgb; col=max(col+rough*(pt*pt-u_pb[hi?1:0]),0.); rough=.13; }
 float sid=floor(v_m.y*16.+.5)-1.; if(u_cut.w>.5&&sid==u_cut.x&&v_p.y<u_cut.y&&v_p.y>u_cut.z&&cos(atan(v_p.z,v_p.x)-u_rip[0].x-u_cut.x*.785398)>.93)discard;
 float fl=sat(v_x.z*1.4); float up=smoothstep(.75,.95,N.y); vec2 er=normalize(v_p.xz+1e-5); float an=atan(v_p.z,v_p.x);
 vec4 na=nz(vec3(v_p.x*20.,v_p.y*2.2+u_time*2.3,v_p.z*20.)),nb=nz(vec3(v_p.x*46.,v_p.y*5.+u_time*4.2,v_p.z*46.)); bg=vec3(na.x,na.y*.2,na.z)*.055*(1.-up)+vec3(nb.x,nb.y*.2,nb.z)*.012*(1.-up); bg*=mix(1.,.22,smoothstep(2.28,2.40,v_p.y))*smoothstep(.05,.45,dot(N,normalize(u_eye-v_p))); col*=1.+.05*(1.-up)*na.a; if(sid>-.5&&up<.5){ vec3 f=fallW(v_p.y,sid,u_time); bg.y+=f.y*.020*(1.-up*2.); col*=1.+.20*f.x; }
 vec4 nw=nz(vec3(v_p.x*5.,u_time*.35,v_p.z*5.)); bg+=vec3(nw.x,0.,nw.z)*.10*up; for(int i=0;i<8;i++){ float t=u_rip[0].x+float(i)*.785398; vec2 q=v_p.xz-vec2(cos(t),sin(t))*u_rip[0].y; if(abs(v_p.y-u_rip[0].z)>.10)break; float d=length(q); if(d<.45){ float A=.13*exp(-d*8.)*smoothstep(.02,.06,d); bg.xz+=q/max(d,1e-3)*A*cos(d*62.-u_time*8.+float(i)*1.7)*up; } }
 rough=mix(rough,.10,.5); if(sid>-.5)rough=mix(.34,rough,smoothstep(.35,.85,N.y));
#else
 vec4 m0=nz(p*u_kind*.62+vec3(3.1,u_mt,1.7)),m1=nz(p*u_kind*1.7+7.+m0.xyz*.5); float sw=sin(6.2832*(dot(p,vec3(.62,1.,.40))*u_kind*.52+m0.a*1.15+m1.a*.30));
#ifdef MORPH
 if(u_mx<1.){ /* せり上がり始めは液面の模様のまま。立ち上がるにつれて像の模様へ溶け合う */ vec2 d=v_p.xz-u_lc.xy; vec3 p0=vec3(u_lc.z*d.x+u_lc.w*d.y,0.,u_lc.z*d.y-u_lc.w*d.x); vec4 q0=nz(p0*3.72+vec3(3.1,u_mt,1.7)),q1=nz(p0*10.2+7.+q0.xyz*.5); sw=mix(sin(6.2832*(dot(p0,vec3(.62,1.,.40))*3.12+q0.a*1.15+q1.a*.30)),sw,u_mx); }
#endif
 float mw=max(fwidth(sw)*.8,.10); float mk=smoothstep(-mw,mw,sw+(u_cm*2.-1.)*1.04); col=mix(u_ca,u_cb,u_cm<.004?0.:mk); if(strk<8.){ float a=smoothstep(.13,.0,abs(strk))*(1.-u_gold*sign(u_gold)); col=mix(col,col*1.35+vec3(.020,.012,.006),a*.75); }
 #ifdef LIVE
 col=v_c.rgb; { /* 注ぐ筋：丸い側面の映り込みは柔らかく。落ちる向きにふくらみが送られて流れて見える */ float sd=1.-smoothstep(.30,.80,abs(N.y)); rough=mix(.12,.32,sd); float q=v_p.y*13.+u_time*17.; bg.y+=(cos(q)*.6+cos(q*1.73+1.)*.4)*.075*sd; col*=1.+.10*sd*(sin(q)*.6+sin(q*1.73+1.)*.4); }
 #else
 acc=v_m.y; float hil=0.; { float aw=max(fwidth(acc),.02); col=mix(col,u_cacc,smoothstep(.36-aw,.36+aw,acc)*.94*u_acs); }
 if(u_ey.w>0.&&p.z>.06){ /* 目・鼻・口：像の座標の式で画素ごとに描く。濃いチョコの時は鼻と口をホワイトチョコの線に */
  bool dk=u_cacc.g>.3; vec3 rimc=dk?mix(u_cacc,vec3(.40,.18,.075),.55):u_cacc,lnc=dk?u_cacc*.90:u_ceye;
  vec2 q=vec2(abs(p.x)-u_ey.x,p.y-u_ey.y); float e=length(q/u_ey.zw),we=fwidth(e),rk=dk?1.17:1.26; float rim=1.-smoothstep(rk-we,rk+we,e),eye=1.-smoothstep(1.-we,1.+we,e);
  vec2 h=vec2(p.x-sign(p.x)*u_ey.x+u_ey.z*.34,p.y-u_ey.y-u_ey.w*.40)/u_ey.z; hil=1.-smoothstep(.26-we,.26+we,length(h));
  vec2 n=vec2(p.x,p.y-u_no.x); n.x*=1.+.35*sat(-n.y/u_no.z); float f=length(n/u_no.yz),wf=fwidth(f),ln=1.-smoothstep(1.-wf,1.+wf,f);
  vec2 k=vec2(abs(p.x)-u_no.w,p.y-(u_no.x-u_no.z*1.9)); float b=k.y<0.?abs(length(k)-u_no.w):min(length(k-vec2(u_no.w,0.)),length(k+vec2(u_no.w,0.))),wb=fwidth(length(k)); if(p.z>.09)ln=max(ln,1.-smoothstep(.0016-wb*.5,.0016+wb*.7,b));
  col=mix(col,rimc,rim*u_acs); col=mix(col,u_ceye,eye*u_acs); col=mix(col,lnc,ln*u_acs); acc=max(acc,max(eye,ln)); }
 rough=mix(.10,mix(.27,.14,step(.75,acc)),u_set); col=mix(col,vec3(.90,.80,.68),hil*u_acs); vec4 f=nz(p*70.); bg=f.xyz*.030*u_set; col*=1.+.05*f.a*u_set; wet=1.-u_set;
 #endif
#endif
 float g=smoothstep(.10,-.10,(u_goldy-v_p.y+.05*nz(v_p*6.).a)*(u_gold<0.?-1.:1.))*abs(u_gold); 
 N=bumpN(N,bg); vec3 gc=u_goldc*(1.+.06*nz(v_p*3.).a); col=mix(col,gc,g); float metal=.76*g; rough=mix(rough,.17,g);
#ifdef DYN
 vec3 G=amb(N);
#else
 vec3 G=max(v_g,vec3(0)); G=mix(G,vec3(dot(G,vec3(.333)))*vec3(1.05,.98,.86),g*.6);
#endif
 float gN=length(fwidth(N)); rough=clamp(sqrt(rough*rough+min(gN*gN*.30,.08)),.05,1.); float a=max(rough*rough,.0025); float nv=max(dot(N,V),1e-3); vec3 L=k_sundir; float nl=dot(N,L); float sh=shadow(v_p,normalize(v_n)); vec3 H=normalize(L+V); float vh=sat(dot(V,H)); float ct=contact(v_p); vec3 occ=mix(u_cont,vec3(1),smoothstep(0.,.92,ao*ct));
 float lum=dot(col,vec3(.3,.5,.2)); float w=.10+.55*lum; vec3 dl=vec3(sat((nl+w)/(1.+w)))*mix(vec3(1.),vec3(1.05,.98,.92),sat(1.-nl)); vec3 F0=mix(vec3(.045),col,metal); vec3 diff=col*(1.-metal);
 vec3 c=diff*k_sun*dl*mix(sh,1.,.10*lum)*1.+diff*G*occ; c+=diff*k_sun*pow(sat(dot(V,-L)),4.)*lum*.35*sh;
 vec3 fr=F0+(1.-F0)*pow(1.-vh,5.); if(nl>0.)c+=k_sun*sh*nl*min(fr*D(sat(dot(N,H)),a)*Vs(nl,nv,a),vec3(18.)); vec3 R=reflect(-V,N); float so=sat(pow(nv+ao,exp2(-16.*a-1.))-1.+ao)*smoothstep(-.45,.30,R.y+.25*ao); vec3 en=envl(R,max(rough,.16)); en=mix(en,dot(en,vec3(.32,.52,.16))*vec3(1.42,1.02,.62)*1.22,.74*g); /* 金：青空の映り込みで緑に濁らないよう、映る光を夕方の色へ寄せる */ c+=en*(F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.))*mix(1.,so,.85)*ct;
 o=tone(fog(c,V,dist),gl_FragCoord.xy); }`;
const FSKIN = (def) => GH + def + GFS + `
void main(){ vec3 N=normalize(v_n); if(!gl_FrontFacing)N=-N; vec3 E=u_eye-v_p; float dist=length(E); vec3 V=E/dist; vec3 col=v_c.rgb; float ao=sat(v_c.a),rough=v_m.x,sss=v_m.z; vec3 p=v_o; vec4 f=nz(p*620.),g=nz(p*150.); N=bumpN(N,f.xyz*.055+g.xyz*.02); col*=1.+.03*g.a;
 { /* 唇の合わせ目：骨格の式（head.rs の mouth）と同じ曲線を画素ごとに引く */ vec3 h=(p*100.-vec3(0.,150.5,1.4))/1.24; float t=abs(h.x)/2.98,t2=t*t,my=-5.26-.04*exp(-t2*14.)+1.2*t2*sqrt(t); float w=.060*(1.-.55*smoothstep(.55,1.08,t)),fw=fwidth(h.y)*.8+.012; float k=(1.-smoothstep(w-fw,w+fw,abs(h.y-my)))*min(1.,w/fw*1.4)*(1.-smoothstep(1.02,1.12,t))*step(4.,h.z)*step(-7.,h.y)*step(h.y,-3.); col*=mix(vec3(1.),vec3(.34,.20,.22),k*.85); rough=mix(rough,.6,k); }
 vec3 G=amb(N);
 float nv=max(dot(N,V),1e-3); vec3 L=k_sundir; float nl=dot(N,L); float sh=shadow(v_p,normalize(v_n)); vec3 H=normalize(L+V); float a=rough*rough; vec3 occ=mix(vec3(.60,.33,.30),vec3(1),smoothstep(0.,.70,ao));
 vec3 w=vec3(.46,.30,.25); vec3 dl=clamp((nl+w)/(1.+w),0.,1.); dl*=dl*.30+.70; dl*=mix(vec3(1),smoothstep(vec3(-.10,-.03,-.01),vec3(.30,.36,.38),vec3(nl)),.85); /* 影の縁に入る前に光を自然に弱める */ vec3 shc=pow(vec3(sh),vec3(.72,.95,1.0)); float back=sat(dot(V,-L)); 
 vec3 c=col*k_sun*dl*shc*.86+col*G*occ*1.42; c+=col*vec3(1.,.40,.26)*k_sun*v_x.x*sat(-nl*.6+.4)*(.10+.5*pow(back,3.))*.8;
 float fr=.028+.97*pow(1.-sat(dot(V,H)),5.); if(nl>0.)c+=k_sun*sh*nl*min(fr*(D(sat(dot(N,H)),a)*.7+D(sat(dot(N,H)),a*.45)*.3)*Vs(nl,nv,a),6.); vec3 R=reflect(-V,N); c+=envl(R,rough)*(.028+.55*(1.-rough)*pow(1.-nv,5.))*smoothstep(.1,.9,ao)*.9; c+=col*G*pow(1.-nv,3.)*.22;
 o=tone(fog(c,V,dist),gl_FragCoord.xy); }`;
const FEYE = (def) => GH + def + GFS + `
uniform vec3 u_eyeW,u_gazeW; uniform vec2 u_eyeS; uniform vec3 u_key;
void main(){ vec3 N=normalize(v_n); vec3 E=u_eye-v_p; float dist=length(E); vec3 V=E/dist; vec3 col=v_c.rgb; float ao=sat(v_c.a); vec3 L=k_sundir; float nl=dot(N,L),sh=shadow(v_p,N); vec3 G=amb(N);
 vec3 q=v_p-u_eyeW; float ax=dot(q,u_gazeW); vec3 Cc=u_eyeW+u_gazeW*u_eyeS.x*.43; float rc=u_eyeS.x*.70; vec3 rd=-V; vec3 oc=u_eye-Cc; float b=dot(oc,rd); float dc=b*b-dot(oc,oc)+rc*rc; float rad=length(q-u_gazeW*ax); vec3 Nc=normalize(q); if(dc>0.){ vec3 h=u_eye+rd*(-b-sqrt(dc)); vec3 hq=h-u_eyeW; if(dot(hq,u_gazeW)>0.&&length(hq)>u_eyeS.x*.995)Nc=normalize(h-Cc); }
 float lid=smoothstep(.15,.85,ao); float hh=(v_p.y-u_eyeW.y)/u_eyeS.y; vec3 occ=mix(vec3(.55,.40,.42),vec3(1),smoothstep(0.,.8,ao)); vec3 e=(1.-.50*smoothstep(.15,1.0,hh))*G*occ*1.35+k_sun*sat(nl*.8+.2)*sh*.75; vec3 c=col*e; if(rad<u_eyeS.y){ float gl=pow(sat(dot(normalize(q-u_gazeW*ax+1e-5),-normalize(L-u_gazeW*dot(L,u_gazeW)))),2.)*smoothstep(.35,.9,rad/u_eyeS.y); c+=col*(k_sun*sh*.55+G*.6)*gl; }
 vec3 r=reflect(-V,Nc); float f=.04+.96*pow(1.-sat(dot(Nc,V)),5.); c+=envl(r,.12)*f*1.3*lid; c+=k_sun*sh*min(D(sat(dot(Nc,normalize(L+V))),.012)*.0125,7.); float k=smoothstep(.966,.976,dot(r,u_key)); c+=vec3(1.,.95,.88)*k*2.0*lid; c+=vec3(.90,.92,1.)*smoothstep(.978,.992,dot(r,reflect(-u_key,u_gazeW)))*.30*lid; o=tone(fog(c,V,dist),gl_FragCoord.xy); }`;
const FHAIR = (def) => GH + def + GFS + `
void main(){ vec3 N=normalize(v_n); if(!gl_FrontFacing)N=-N; vec3 E=u_eye-v_p; float dist=length(E); vec3 V=E/dist; vec3 col=v_c.rgb; float ao=sat(v_c.a),rough=v_m.x; vec3 hc=vec3(v_m.y,v_m.z,v_m.w); vec3 p=v_o; vec3 T=normalize(v_t+1e-5); float bump=0.;
 { vec2 q=hc.y>.985?vec2((p.y+.36*p.z)*66.,abs(p.x)*22.):(hc.xz-.5)/.38; vec4 w0=nz(p*7.); vec3 k=vec3(q,w0.a*.12); float s0=nz(k*vec3(6.,6.,1.)+hc.y*31.).a,s1=nz(k*vec3(17.,17.,2.)+hc.y*17.+9.).a,s2=nz(k*vec3(44.,44.,3.)+31.).a; bump=s0*.35+s1*.50+s2*.55; col*=max(1.+.42*bump,.35); }
 float nv=max(dot(N,V),1e-3); vec3 L=k_sundir; float nl=dot(N,L); float sh=shadow(v_p+N*.006,normalize(v_n)); vec3 H=normalize(L+V); vec3 G=amb(N); vec3 occ=mix(vec3(.50,.36,.34),vec3(1),smoothstep(0.,.9,ao));
 float sft=bump*.20; vec3 T1=normalize(T+N*(-.10+sft)),T2=normalize(T+N*(.13+sft)); float th1=dot(T1,H),th2=dot(T2,H); float s1=pow(max(1.-th1*th1,0.),70.),s2=pow(max(1.-th2*th2,0.),16.); float tl=dot(T,L),df=sqrt(max(1.-tl*tl,0.)); float wr=smoothstep(-.04,.80,nl)*.80+.10*smoothstep(-.02,.22,nl); vec3 c=col*k_sun*sh*df*wr*.80; c+=k_sun*sh*smoothstep(.0,.40,nl)*(vec3(1.,.92,.78)*s1*.16+pow(col,vec3(.6))*s2*.30); c+=col*k_sun*sh*pow(sat(dot(V,-L)),5.)*1.4*(1.-nv)*smoothstep(-.02,.42,nl);
 vec3 R=normalize(reflect(-V,normalize(N+T*(.1+sft)))); vec3 e=envl(R,.5); e=mix(e,vec3(dot(e,vec3(.3,.5,.2)))*vec3(1.16,.98,.78),.8); /* 空の青が髪に灰色の染みを作らないように */ float te=dot(T,R); vec3 Gh=mix(G,vec3(dot(G,vec3(.3,.5,.2)))*vec3(1.17,.96,.83),.62); c+=col*Gh*occ*1.32+e*(vec3(.012)+pow(col,vec3(.7))*.17)*sqrt(max(1.-te*te,0.))*smoothstep(.2,.9,ao); o=tone(fog(c,V,dist),gl_FragCoord.xy); }`;
const FCLOTH = (def) => GH + def + GFS + `
void main(){ vec3 N=normalize(v_n); vec3 E=u_eye-v_p; if(!gl_FrontFacing&&dot(N,E)<0.)N=-N; /* 折り目の縁で裏返った1画素の向きまで逆にしない */ float dist=length(E); vec3 V=E/dist; vec3 col=v_c.rgb; float ao=sat(v_c.a),rough=v_m.x,sheen=max(v_m.w,.25); vec3 p=v_o; vec4 f=nz(p*vec3(900.,520.,900.)),g=nz(p*vec3(120.,30.,120.)); N=bumpN(N,f.xyz*.07+g.xyz*.04); col*=1.+.06*f.a+.05*g.a; vec3 G=amb(N);
 float nv=max(dot(N,V),1e-3); vec3 L=k_sundir; float nl=dot(N,L); float sh=shadow(v_p,normalize(v_n)); vec3 H=normalize(L+V); float a=max(rough*rough,.02); vec3 occ=mix(u_cont,vec3(1),smoothstep(0.,.9,ao)); vec3 c=col*k_sun*sat((nl+.15)/1.15)*sh+col*G*occ*1.12; c+=sheen*pow(1.-nv,3.)*(G*occ*.5+k_sun*sh*sat(nl+.3)*.35)*pow(col,vec3(.5));
 float hz=dot(H,normalize(vec3(0,1,0)-N*N.y+1e-4)); c+=k_sun*sh*sat(nl)*pow(col,vec3(.55))*sheen*.30*exp(-hz*hz/.16)*pow(sat(dot(N,H)),6.); if(nl>0.)c+=k_sun*sh*nl*min((.04+.96*pow(1.-sat(dot(V,H)),5.))*D(sat(dot(N,H)),a)*Vs(nl,nv,a),4.); { vec3 Nr=normalize(mix(normalize(v_n)*(gl_FrontFacing?1.:-1.),N,.25)); c+=envl(reflect(-V,Nr),max(rough,.80))*(.04+(1.-rough)*.6*pow(1.-nv,5.))*ao; } /* 布の映り込みは大きくぼかす */ o=tone(fog(c,V,dist),gl_FragCoord.xy); }`;
const VSKYS = GH + `out vec3 v_d; uniform mat4 u_ivp; void main(){ vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.; vec4 a=u_ivp*vec4(q,1.,1.),b=u_ivp*vec4(q,-1.,1.); v_d=a.xyz/a.w-b.xyz/b.w; gl_Position=vec4(q,.99999,1.); }`;
const FSKYS = GH + GLOOK + GTONE + `in vec3 v_d; out vec4 o; uniform float u_disk; void main(){ o=tone(sky(normalize(v_d),u_disk),gl_FragCoord.xy); }`;
const VRING = GH + `layout(location=0) in vec4 a_p; uniform mat4 u_vp; uniform vec4 u_c; out vec2 v_u; void main(){ v_u=a_p.xz; gl_Position=u_vp*vec4(u_c.xyz+vec3(a_p.x,0.,a_p.z)*u_c.w,1.); gl_Position.z-=.0004*gl_Position.w; }`;
const FRING = GH + GTONE + `in vec2 v_u; out vec4 o; uniform vec3 u_col; uniform float u_a,u_r,u_wd,u_dot; void main(){ float d=length(v_u); if(u_dot>0.){ float e=fwidth(d); float in_=1.-smoothstep(.50-e,.50+e,d),ou=1.-smoothstep(.80-e,.80+e,d); vec2 h=v_u-vec2(-.16,-.18); float hl=exp(-dot(h,h)*60.); vec3 c=mix(vec3(.95,.80,.58)*1.25,u_col+hl*.8,in_); float a=ou*u_a; if(a<.004)discard; o=vec4(tone(c,gl_FragCoord.xy).rgb,a); return; } float e=fwidth(d),w=u_wd*1.25+e*1.2,q=abs(d-u_r); float core=1.-smoothstep(w*.42-e*.5,w*.42+e*.5,q),a=(1.-smoothstep(w-e,w+e,q))*u_a; if(a<.004)discard; /* 味の色の芯に、クリーム色の縁取り。石畳の上でも読める */ o=vec4(tone(mix(vec3(.95,.80,.58)*1.15,u_col*1.35,core),gl_FragCoord.xy).rgb,a); }`;
