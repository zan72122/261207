// 体積ガウスのスプラッティング描画器（WebGL2・外部ライブラリなし）
// 1 スプラット = 位置・回転・3軸の標準偏差・光学的厚み τ・両面の色・質感。
// α = 1 - exp(-τ·g)。τ は「密度ガウスを視線に沿って積分した量」なので、縁から見た薄布は自然に濃くなる。
'use strict';
const VS=`#version 300 es
precision highp float; precision highp int; precision highp usampler2D; precision highp sampler2DArray;
layout(location=0) in vec2 corner; layout(location=1) in uint aIdx;
uniform usampler2D T; uniform sampler2DArray ENV;
uniform mat4 V; uniform vec4 P;            // P = fx,fy(px), near, far
uniform vec2 VP; uniform vec3 eye; uniform vec3 sunD; uniform vec3 sunC0;
uniform float time, focusD, aperture, lodScale, pxVar, mirBlur, motion, lodF, mirF, haze;
flat out vec4 vC; flat out vec2 vT; out vec2 vQ;
const float PI=3.14159265;
vec3 e5(uint c){float e=exp2(float(c>>27)-24.);return vec3(float(c&511u),float((c>>9)&511u),float((c>>18)&511u))*e;}
vec4 quat(uint q){uint m=q>>30; vec3 v=(vec3(float(q&1023u),float((q>>10)&1023u),float((q>>20)&1023u))/1023.*2.-1.)*0.70710678;
  float w=sqrt(max(0.,1.-dot(v,v))); return m==0u?vec4(w,v):m==1u?vec4(v.x,w,v.yz):m==2u?vec4(v.xy,w,v.z):vec4(v,w);} // (x,y,z,w)
mat3 rot(vec4 q){float x=q.x,y=q.y,z=q.z,w=q.w;
  return mat3(1.-2.*(y*y+z*z),2.*(x*y+z*w),2.*(x*z-y*w), 2.*(x*y-z*w),1.-2.*(x*x+z*z),2.*(y*z+x*w), 2.*(x*z+y*w),2.*(y*z-x*w),1.-2.*(x*x+y*y));}
vec2 oct(vec3 d){d/=abs(d.x)+abs(d.y)+abs(d.z); vec2 p=d.xz; if(d.y<0.)p=(1.-abs(p.yx))*vec2(p.x>=0.?1.:-1.,p.y>=0.?1.:-1.); return p*.5+.5;}
vec3 env(vec3 d,float r){float l=clamp(r,0.,1.)*4.;float a=floor(l);vec2 u=oct(d)*(126./128.)+1./128.;
  return mix(textureLod(ENV,vec3(u,a),0.).rgb,textureLod(ENV,vec3(u,min(a+1.,4.)),0.).rgb,l-a);}
float D_ggx(float nh,float a){float a2=a*a;float d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d);}
vec3 sway(vec3 p,uint sw,float tt){uint g=sw>>5; float w=float(sw&31u)/31.; if(g==0u||w==0.)return vec3(0);
  if(g==1u){float a=tt*.9+p.x*1.7+p.z*1.3; return vec3(sin(a)+.4*sin(a*2.3+1.),.25*sin(a*1.4),cos(a*.8+.5))*w*w*.022;}
  if(g==2u){float a=tt*1.15+p.y*3.2; return vec3(sin(a)*.8+.35*sin(a*2.1+p.x*9.),0.,cos(a*.83+1.))*w*w*.020;}
  if(g==3u){float th=atan(p.z,p.x); float a=tt*1.05+p.y*1.6; return vec3(sin(a+th)*.8,.10*sin(a*1.3+th*3.),cos(a*.9+th))*w*w*.022;}
  if(g==4u){float a=tt*1.5; return vec3(0.,.0022,.0016)*sin(a)*w;}
  return vec3(0);}
vec3 sunC;
void main(){ sunC=sunC0*2.2;
  uint id=aIdx&0x7fffffffu; bool mir=(aIdx>>31)==1u;
  ivec2 uv=ivec2(int(id&2047u)*2,int(id>>11));
  uvec4 a=texelFetch(T,uv,0),b=texelFetch(T,uv+ivec2(1,0),0);
  vec3 p=uintBitsToFloat(a.xyz); mat3 R=rot(quat(a.w));
  vec3 s=exp(vec3(float(b.y&255u),float((b.y>>8)&255u),float((b.y>>16)&255u))*(13./255.)-11.5);
  float tau=exp(float(b.y>>24)*(9.2/255.)-6.0);
  uint mt=b.z&7u; bool lodf=((b.z>>3)&1u)==1u; float sv=float((b.z>>4)&15u)/15.; float sp=float((b.z>>8)&255u)/255.; float ro=float((b.z>>16)&255u)/255.;
  if(lodf){float f=mir?lodF*mirF:lodF; if(f<1.){ if(mt==2u){s.yz*=1./f;} else {s.xy*=1./sqrt(f);} }}
  float fade=1.; { uint sg=b.z>>29;
    if(sg==5u){ float ph=fract(time/3.4+float((b.z>>24)&31u)/31.); float q=clamp(ph/.13,0.,1.); p.y-=.300*q*q; p.xz+=vec2(-.0,.0); fade=ph<.13?1.:0.; if(motion<.5){fade=1.;p.y+=.300*q*q;} }
    else if(sg==6u){ float w=float((b.z>>24)&31u)/31.; vec3 cen=p-R[1]*.10; float id=floor(w*31.+.5),ring=floor(id*.5),sl=id-2.*ring; float ph=fract(time/3.4+fract(cen.x*1.73+cen.z*2.39)); float rr=.17*(1.-pow(1.-ph,1.7))-ring*.030; p=vec3(cen.x,.0016,cen.z)+normalize(vec3(R[1].x,0.,R[1].z))*(rr+(sl-.5)*.0085); s.x*=max(rr,.004)/.10; fade=rr<.006?0.:pow(1.-ph,1.4)*(.45+.275*ring); }
    else p+=sway(p,b.z>>24,time)*motion; }
  vec3 ey=eye; if(mir){p.y=-p.y; ey.y=eye.y;}
  // 鏡像側では「鏡に映した目」から見た色を使う
  vec3 pw=mir?vec3(p.x,-p.y,p.z):p; vec3 ew=mir?vec3(eye.x,-eye.y,eye.z):eye;
  vec3 v=normalize(ew-pw);
  int k=s.x<s.y?(s.x<s.z?0:2):(s.y<s.z?1:2); float smin=min(s.x,min(s.y,s.z)); float smax=max(s.x,max(s.y,s.z));
  vec3 n=R[2]; // 生成側で 3 番目の軸を法線に固定
  float nv=dot(n,v); 
  vec3 cA=e5(b.x),cB=e5(b.w); float side=smoothstep(-.12,.12,nv); vec3 c=mt==2u?cA:mix(cB,cA,side);
  vec3 nn=nv<0.?-n:n; float anv=abs(nv);
  // 視線に沿った光学的厚み
  vec3 l=(transpose(R)*v)/s; float ratio=1./(smin*length(l));
  float te=tau*min(ratio,8.);
  if(mt==1u){ // 艶のある面
    float a2=max(ro*ro,.02); vec3 r=reflect(-v,nn); float F=.04+.96*pow(1.-anv,5.);
    c+=env(r,ro)*F*sp*1.2;
    vec3 h=normalize(v+sunD); float nl=max(dot(nn,sunD),0.),nh=max(dot(nn,h),0.); 
    c+=sunC*sv*sp*min(D_ggx(nh,a2)*.25*F/.04*.04*nl/max(anv,.15)*4.*.25,6.);
  }else if(mt==2u){ // 毛（長軸が接線＝1番目の軸）
    vec3 t=R[0]; float tv=dot(t,v),tl=dot(t,sunD); float sh=.10*(ro-.5);
    float th1=asin(clamp(tv,-1.,1.))+asin(clamp(tl,-1.,1.));
    float lR=exp(-pow((th1-.07-sh)/.11,2.)), lT=exp(-pow((th1+.09-sh)/.20,2.));
    float cp=dot(normalize(v-t*tv),normalize(sunD-t*tl)); 
    float lTT=exp(-pow(th1/.22,2.))*pow(max(-cp,0.),2.5);
    c+=sunC*sv*sp*(lR*.10*(.45+.55*max(cp,0.))+ (lT*.50+lTT*2.2)*pow(cA/max(max(cA.r,max(cA.g,cA.b)),1e-3)*.42,vec3(.85)));
    vec3 q=normalize(cross(t,cross(v,t))); vec3 rr=normalize(reflect(-v,q)); c+=env(rr,.75)*sp*.035;
  }else if(mt==3u){ // 濡れた床：反射率ぶんだけ透けて、下の鏡像世界が見える
    float F=clamp(.075+.925*pow(1.-anv,3.6),0.,.97);
    float t0=max(F*sp,.004); te=tau*(-log(t0));
    vec3 r=reflect(-v,nn); vec3 h=normalize(v+sunD); float a2=max(ro*ro,.03);
    c+=sunC*sv*min(D_ggx(max(dot(nn,h),0.),a2)*.02,3.)*(1.-t0);
    c+=env(r,max(ro,.5))*F*(1.-sp)*.6;
  }else if(mt==4u){ // 水滴：球レンズ＝倒立像
    vec3 r=reflect(-v,nn); float F=.02+.98*pow(1.-anv,5.);
    vec3 g=refract(-v,nn,1./1.33); g=normalize(mix(g,-nn,.55)); 
    vec3 h=normalize(v+sunD); float nh=max(dot(nn,h),0.);
    if(sp>.9){ // 宝石・耳飾り
      c=cA*.35+env(g,ro)*(1.-F)*.85+env(r,ro*.5)*F; c+=sunC*sv*min(D_ggx(nh,.10)*.02,5.);
      vec3 fw=normalize(-sunD); float ca=pow(max(dot(nn,fw),0.),6.); c+=sunC*sv*ca*.35;
    }else{ vec3 tl=normalize(-sunD+v*dot(v,sunD)+vec3(0.,-.25,0.)); float q=dot(nn,tl);
      if(sp<.6){ // 葉や肌に乗った雫：下地の色が透ける。光の来る側は暗く、反対側に光が集まる
        c=cA*(.55+.30*sunC*max(sv,.35))*mix(.34,1.25,smoothstep(-.75,.70,q)); c+=cA*sunC*max(sv,.35)*.75*pow(max(q,0.),4.);
        c=mix(c,env(r,.10)*vec3(.80,.95,1.04),F*.85);
      }else{ // 宙の雫：中は後ろの景色が透け、輪郭だけ暗い
        float rim=smoothstep(.30,.95,1.-anv); c=env(g,.12)*vec3(.74,.94,1.04)*mix(.95,.22,rim)*mix(.7,1.35,smoothstep(-.6,.7,q)); c+=env(r,.05)*F*.7; c=mix(c,vec3(.80,1.,1.04)*dot(c,vec3(.3,.55,.15)),.65); te*=mix(.15,.9,rim*rim); }
      c+=sunC*max(sv,.4)*smoothstep(.985,.994,nh)*.8; }
  }else if(mt==5u){ // 板ガラス・水膜
    vec3 r=reflect(-v,nn); float F=.05+.95*pow(1.-anv,3.4);
    c+=env(r,ro)*vec3(.86,1.,1.03)*F*sp/max(te,.03)*.8; float fs=pow(max(dot(-v,sunD),0.),24.); c+=sunC*sv*fs*.25;
  }else if(mt==7u){ // 角膜：窓と太陽の映り込みだけを足す
    vec3 r=reflect(-v,nn); float F=.03+.97*pow(1.-anv,5.); c=env(r,.06)*F*1.9;
    vec3 h=normalize(v+normalize(sunD+vec3(.25,.0,.95))); float q=dot(nn,h); c+=sunC*(.62*smoothstep(.9905,.9955,q));
    h=normalize(v+normalize(vec3(.55,.45,.75))); q=dot(nn,h); c+=vec3(.55,.72,1.)*.55*smoothstep(.9945,.9985,q);
  }
  if(mt==6u){ float g=.72; float cs=dot(-v,sunD); float ph=(1.-g*g)/pow(1.+g*g-2.*g*cs,1.5)*.25+.12; c*=ph; }
  // 湿った空気：距離で光の色へ溶ける。太陽の方を見るほど明るい
  if(!(mt==6u||mt==7u)){ vec3 dv=p-eye; float ds=length(dv); dv/=ds; float hz=1.-exp(-max(ds-1.2,0.)*haze); float g=pow(max(dot(dv,sunD),0.),3.); vec3 hc=mix(vec3(.50,.66,.74),vec3(1.25,1.02,.70),clamp(.18+g,0.,1.))*(.62+.9*g); if(ds>30.)hz*=.35; c=mix(c,hc,hz); }
  vec3 pc=(V*vec4(p,1.)).xyz; float z=-pc.z;
  gl_Position=vec4(0,0,2,1); vC=vec4(0); vT=vec2(0); vQ=vec2(0);
  if(z<P.z) return;
  mat3 W=mat3(V); mat3 M=mat3(R[0]*s.x,R[1]*s.y,R[2]*s.z)*lodScale; if(mir)M=mat3(vec3(M[0].x,-M[0].y,M[0].z),vec3(M[1].x,-M[1].y,M[1].z),vec3(M[2].x,-M[2].y,M[2].z));
  mat3 C=W*M; float iz=1./z; vec2 f=P.xy*iz;
  // 射影のヤコビアン（カメラは -z を見る）
  vec3 j0=vec3(f.x,0.,f.x*pc.x*iz), j1=vec3(0.,f.y,f.y*pc.y*iz);
  vec3 r0=j0*C, r1=j1*C; 
  float A=dot(r0,r0),B=dot(r0,r1),D=dot(r1,r1); float d0=max(A*D-B*B,1e-7);
  if(mir){ float h=max(pw.y,0.)*mirBlur; vec3 w0=j0*W,w1=j1*W; vec3 q=vec3(h*.35,h*1.5,h*.35); vec3 q0=w0*q,q1=w1*q; A+=dot(q0,q0);B+=dot(q0,q1);D+=dot(q1,q1);} 
  float coc=aperture*abs(1./focusD-iz)*P.y; float add=pxVar+coc*coc; A+=add; D+=add;
  float det=A*D-B*B; float ar=sqrt(d0/det); 
  // 覆う面積が増えたぶん厚みを薄める（光学的厚みの総量を保存）
  // ただし不透明なものは厚みに上限を置く。細い桟が、ぼけたぶんだけ太って見えるのを防ぐ。
  // 上限を置くのは鉄の桟（揺れの組 7）。隙間なく敷いた面に置くと、遠景で裏側が透ける
  uint sg=(b.z>>24)>>5; float cap=sg==7u?1.4:mt==2u?4.5:9.; if(mt!=3u) te=min(te,cap/(1.-ar+.02))*ar; if(mt==7u)te=.62*min(ar,1.);
  te*=fade; if(te<.0006) return;
  // 裾の打ち切りは厚みに比例させ、切ったぶん（2次元ガウスなら 切る高さ/頂点の割合）を厚みに戻す。
  // 固定の高さで切ると、細かく敷いた所（目元・口元）ほど遠景で丸ごと消えて透ける
  float cut=min(.008,.10*te); te/=1.-cut/te;
  float tr=.5*(A+D),di=sqrt(max(.25*(A-D)*(A-D)+B*B,0.)); float l1=tr+di,l2=max(tr-di,.02);
  vec2 e1=abs(B)>1e-6?normalize(vec2(B,l1-A)):(A>=D?vec2(1,0):vec2(0,1)); vec2 e2=vec2(-e1.y,e1.x);
  float ext=sqrt(2.*log(max(te/cut,1.05))); ext=min(ext,mt==6u?2.8:3.9);
  float m1=min(sqrt(l1)*ext,1400.),m2=min(sqrt(l2)*ext,1400.);
  vec2 ctr=vec2(P.x*pc.x*iz,P.y*pc.y*iz); vec2 lim=VP*.5+vec2(m1);
  if(any(greaterThan(abs(ctr),lim)))return;
  vec2 o=corner.x*m1*e1+corner.y*m2*e2;
  gl_Position=vec4((ctr+o)/(VP*.5),0.,1.); vQ=corner*ext; vC=vec4(c,(mt==6u||mt==7u)?1.:0.); vT=vec2(te,0.);
}`;
const FS=`#version 300 es
precision highp float; flat in vec4 vC; flat in vec2 vT; in vec2 vQ; out vec4 o;
void main(){float t=vT.x*exp(-.5*dot(vQ,vQ)); if(vC.w>.5){o=vec4(vC.rgb*t,0.);return;} float a=1.-exp(-t); if(a<1e-4)discard; o=vec4(vC.rgb*a,a);}`;
const QV=`#version 300 es
layout(location=0) in vec2 corner; out vec2 u; void main(){u=corner*.5+.5;gl_Position=vec4(corner,0,1);}`;
const DOWN=`#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D S; uniform vec2 px; uniform float first;
void main(){vec3 c=vec3(0);float w=0.;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec2 d=vec2(x,y)-.5;float g=exp(-dot(d,d)*.45);vec3 s=texture(S,u+d*px).rgb; if(first>.5){float l=max(s.r,max(s.g,s.b)); s=min(s,vec3(24.))*smoothstep(1.7,4.2,l);} c+=s*g;w+=g;}o=vec4(c/w,1);}`;
const UP=`#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D S; uniform vec2 px; uniform float k;
void main(){vec3 c=vec3(0);float w=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){float g=exp(-float(x*x+y*y)*.6);c+=texture(S,u+vec2(x,y)*px*1.2).rgb*g;w+=g;}o=vec4(c/w*k,1);}`;
const POST=`#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D S,BL; uniform float expo,bloomK,seed,vig,cont; uniform vec2 VP; uniform vec4 bg0;
vec3 toLab(vec3 c){vec3 l=mat3(.4122214708,.2119034982,.0883024619,.5363325363,.6806995451,.2817188376,.0514459929,.1073969566,.6299787005)*c;l=pow(max(l,0.),vec3(1./3.));
 return mat3(.2104542553,1.9779984951,.0259040371,.7936177850,-2.4285922050,.7827717662,-.0040720468,.4505937099,-.8086757660)*l;}
vec3 fromLab(vec3 L){vec3 l=mat3(1.,1.,1.,.3963377774,-.1055613458,-.0894841775,.2158037573,-.0638541728,-1.2914855480)*L;l=l*l*l;
 return mat3(4.0767416621,-1.2684380046,-.0041960863,-3.3077115913,2.6097574011,-.7034186147,.2309699292,-.3413193965,1.7076147010)*l;}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453);}
vec3 gam(vec3 c){return mix(1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,c*12.92,step(c,vec3(.0031308)));}
void main(){ vec4 s=texture(S,u); vec3 c=s.rgb; c+=texture(BL,u).rgb*bloomK; c*=expo;
 float q=length((u-.5)*vec2(1.,.85)); c*=1.-vig*smoothstep(.35,.95,q);
 // 明るさだけを曲線に通し、彩度は OKLab で面倒を見る（白飛びで色相が転ばない）
 vec3 L=toLab(c); float C=length(L.yz); 
 float x=L.x; float t=x<.5?x*.95:.475+.55*(1.-exp(-(x-.5)*.95/.55)); t=min(t,1.); t=mix(t, t*t*(3.-2.*t), cont); // 肩は必ず単調に寝かせる（白の中が抜けない）
 float k=t/max(x,1e-4); L.yz*=mix(1.,k,.80)*1.08*(1.-.42*smoothstep(.70,1.02,t)); L.x=t;
 L.x=.032+L.x*.958; // 純黒・純白を作らない
 float sh=1.-smoothstep(.10,.50,L.x), hi=smoothstep(.72,.98,L.x);
 L.yz+=sh*vec2(.010,-.022)+hi*vec2(.004,.012);
 float C2=length(L.yz); vec2 dir=C2>1e-4?L.yz/C2:vec2(.3,-.95); C2=max(C2,.008); L.yz=dir*C2;
 vec3 r=fromLab(L); for(int i=0;i<5;i++){ if(max(r.r,max(r.g,r.b))>1.||min(r.r,min(r.g,r.b))<0.){L.yz*=.88; r=fromLab(L);} }
 r=gam(clamp(r,.0004,.985)); r+=(h(gl_FragCoord.xy)-.5)/255.; 
 ivec3 e=ivec3(r*255.+.5); if(e.r==e.g&&e.g==e.b) r.b+=1.6/255.;
 o=vec4(r,1);} `;

const SORT_WASM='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';
function makeWasmSorter(b64s){ // WebAssembly SIMD 版。使えない環境では makeSorter に戻る
  const s=atob(b64s),b=new Uint8Array(s.length);for(let i=0;i<b.length;i++)b[i]=s.charCodeAt(i);const mod=new WebAssembly.Module(b);
  let ex,mem,P,N,NM; return {init(pos,rank,mirror){N=rank.length;NM=mirror.length;const pad=(x)=>(x+63)&~63;const S=[N*4+16,N*4+16,N*4+16,N+16,NM*4+16,(N+NM)*4+16,(N+NM)*4+16,(N+NM)*4+16,64];const need=S.reduce((a,x)=>a+pad(x),0);
     mem=new WebAssembly.Memory({initial:Math.ceil((need+1048576)/65536)});ex=new WebAssembly.Instance(mod,{env:{memory:mem}}).exports;let o=pad(ex.__heap_base.value);P=S.map(x=>{const r=o;o+=pad(x);return r;});
     const x=new Float32Array(mem.buffer,P[0],N),y=new Float32Array(mem.buffer,P[1],N),z=new Float32Array(mem.buffer,P[2],N);for(let i=0,j=0;i<N;i++,j+=3){x[i]=pos[j];y[i]=pos[j+1];z[i]=pos[j+2];}new Uint8Array(mem.buffer,P[3],N).set(rank);new Uint32Array(mem.buffer,P[4],NM).set(mirror);this.bytes=mem.buffer.byteLength;},
   sort(V,fx,fy,W,H,near,lod){new Float32Array(mem.buffer,P[8],16).set(V);const lr=lod>=1?256:Math.max(1,Math.ceil(lod*256)),lm=lod>=1?256:Math.max(1,Math.ceil(lod*64));
     const n=ex.sort(P[0],P[1],P[2],P[3],N,P[4],NM,P[5],P[6],P[7],P[8],W*.5/fx*1.12,H*.5/fy*1.12,near,lr,lm);return new Uint32Array(mem.buffer,P[7],n>>>0).slice();}};}
function makeSorter(){ // ワーカーと主スレッドの両方で使う深度ソート（16bit 計数ソート・視錐台の間引き付き）
  let pos,rank,mirror,N,counts=new Uint32Array(65536),keys,ids; 
  return {init(p,r,m){pos=p;rank=r;mirror=m;N=p.length/3;keys=new Uint16Array(N+m.length);ids=new Uint32Array(N+m.length);},
   sort(V,fx,fy,W,H,near,lod){ // V 列優先
     const a=V[2],b=V[6],c=V[10],d=V[14],x0=V[0],x1=V[4],x2=V[8],x3=V[12],y0=V[1],y1=V[5],y2=V[9],y3=V[13];
     const tx=(W*.5/fx)*1.12, ty=(H*.5/fy)*1.12; let n=0; const zmin=near,zmax=60; const lg=65535/Math.log(zmax/zmin);
     const lr=lod>=1?256:lod*256;
     const cnt=counts; cnt.fill(0);
     for(let i=0,j=0;i<N;i++,j+=3){ if(rank[i]>=lr)continue; const x=pos[j],y=pos[j+1],z=pos[j+2];
       const w=-(a*x+b*y+c*z+d); if(w<zmin)continue; const m=.35+.02*w;
       const X=x0*x+x1*y+x2*z+x3; if(X>w*tx+m||X<-w*tx-m)continue; const Y=y0*x+y1*y+y2*z+y3; if(Y>w*ty+m||Y<-w*ty-m)continue;
       const k=w>=zmax?65535:(Math.log(w/zmin)*lg)|0; keys[n]=k;ids[n]=i;cnt[k]++;n++;}
     for(let q=0;q<mirror.length;q++){const i=mirror[q],j=i*3; if(lod<1&&rank[i]>=lod*64)continue; const x=pos[j],y=-pos[j+1],z=pos[j+2];
       const w=-(a*x+b*y+c*z+d); if(w<zmin)continue; const m=.35+.02*w; const X=x0*x+x1*y+x2*z+x3; if(X>w*tx+m||X<-w*tx-m)continue; const Y=y0*x+y1*y+y2*z+y3; if(Y>w*ty+m||Y<-w*ty-m)continue;
       const k=w>=zmax?65535:(Math.log(w/zmin)*lg)|0; keys[n]=k;ids[n]=(i|0x80000000)>>>0;cnt[k]++;n++;}
     let acc=0; for(let k=65535;k>=0;k--){const t=cnt[k];cnt[k]=acc;acc+=t;}
     const out=new Uint32Array(n); for(let i=0;i<n;i++)out[cnt[keys[i]]++]=ids[i]; return out; }};
}
class GS{
  constructor(cv){this.cv=cv; const g=this.g=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
    if(!g)throw new Error('WebGL2 が使えません'); this.hdr=!!g.getExtension('EXT_color_buffer_float')||!!g.getExtension('EXT_color_buffer_half_float');
    this.pS=this.prog(VS,FS);this.pD=this.prog(QV,DOWN);this.pU=this.prog(QV,UP);this.pP=this.prog(QV,POST);
    this.vao=g.createVertexArray();g.bindVertexArray(this.vao);const q=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,q);
    g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
    this.ib=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.ib);g.enableVertexAttribArray(1);g.vertexAttribIPointer(1,1,g.UNSIGNED_INT,0,0);g.vertexAttribDivisor(1,1);
    this.qv=g.createVertexArray();g.bindVertexArray(this.qv);g.bindBuffer(g.ARRAY_BUFFER,q);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
    this.count=0;this.time=0;this.W=0;this.H=0;
    this.o={aperture:0,focusD:4,expo:1.12,cont:.80,bloomK:.5,vig:.32,pxVar:.16,mirBlur:.02,lodScale:1,motion:1,lodF:1,mirF:.25,haze:.006,bg:[.5,.6,.8]};}
  prog(v,f){const g=this.g,p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);
      if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(h));g.attachShader(p,h);}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(p));
    const u={};for(let i=0,n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i<n;i++){const a=g.getActiveUniform(p,i);u[a.name]=g.getUniformLocation(p,a.name);}return{p,u};}
  setData(d){const g=this.g;this.d=d;this.tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.tex);const rows=Math.ceil(d.n/2048);
    g.texStorage2D(g.TEXTURE_2D,1,g.RGBA32UI,4096,rows);const full=Math.floor(d.n/2048);g.texSubImage2D(g.TEXTURE_2D,0,0,0,4096,rows,g.RGBA_INTEGER,g.UNSIGNED_INT,d.tex);
    for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.NEAREST],[g.TEXTURE_MAG_FILTER,g.NEAREST]])g.texParameteri(g.TEXTURE_2D,a,b);
    this.env=g.createTexture();g.bindTexture(g.TEXTURE_2D_ARRAY,this.env);g.texImage3D(g.TEXTURE_2D_ARRAY,0,g.RGB9_E5,128,128,5,0,g.RGB,g.UNSIGNED_INT_5_9_9_9_REV,d.env);
    for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D_ARRAY,a,b);
    this.sunD=d.sunD;this.sunC=d.sunC;}
  setOrder(ix){const g=this.g;g.bindBuffer(g.ARRAY_BUFFER,this.ib);g.bufferData(g.ARRAY_BUFFER,ix,g.DYNAMIC_DRAW);this.count=ix.length;}
  rt(w,h,hdr){const g=this.g,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);
    if(hdr)g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,w,h,0,g.RGBA,g.HALF_FLOAT,null);else g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);
    for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);
    const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);return{t,f,w,h};}
  resize(w,h){if(w===this.W&&h===this.H)return;const g=this.g;for(const r of this.rts||[]){g.deleteTexture(r.t);g.deleteFramebuffer(r.f);}
    this.W=w;this.H=h;this.cv.width=w;this.cv.height=h;this.main=this.rt(w,h,this.hdr);this.bl=[];let a=w,b=h;for(let i=0;i<6;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);this.bl.push(this.rt(a,b,this.hdr));}this.rts=[this.main,...this.bl];}
  render(cam){const g=this.g,o=this.o,{W,H}=this;
    g.bindFramebuffer(g.FRAMEBUFFER,this.main.f);g.viewport(0,0,W,H);g.disable(g.DEPTH_TEST);g.clearColor(o.bg[0],o.bg[1],o.bg[2],1);g.clear(g.COLOR_BUFFER_BIT);
    g.useProgram(this.pS.p);const u=this.pS.u;g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.tex);g.uniform1i(u.T,0);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D_ARRAY,this.env);g.uniform1i(u.ENV,1);
    g.uniformMatrix4fv(u.V,false,cam.V);g.uniform4f(u.P,cam.fx,cam.fy,.08,100);g.uniform2f(u.VP,W,H);g.uniform3fv(u.eye,cam.eye);g.uniform3fv(u.sunD,this.sunD);g.uniform3fv(u.sunC0,this.sunC);
    g.uniform1f(u.time,this.time);for(const k of['focusD','aperture','lodScale','pxVar','mirBlur','motion','lodF','mirF','haze'])g.uniform1f(u[k],o[k]);
    g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.bindVertexArray(this.vao);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,this.count);g.disable(g.BLEND);
    g.bindVertexArray(this.qv);g.activeTexture(g.TEXTURE0);let src=this.main;
    g.useProgram(this.pD.p);this.bl.forEach((r,i)=>{g.bindFramebuffer(g.FRAMEBUFFER,r.f);g.viewport(0,0,r.w,r.h);g.bindTexture(g.TEXTURE_2D,src.t);g.uniform1i(this.pD.u.S,0);g.uniform2f(this.pD.u.px,1/src.w,1/src.h);g.uniform1f(this.pD.u.first,i?0:1);g.drawArrays(g.TRIANGLE_STRIP,0,4);src=r;});
    g.useProgram(this.pU.p);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);for(let i=this.bl.length-1;i>0;i--){const r=this.bl[i-1],s=this.bl[i];g.bindFramebuffer(g.FRAMEBUFFER,r.f);g.viewport(0,0,r.w,r.h);g.bindTexture(g.TEXTURE_2D,s.t);g.uniform1i(this.pU.u.S,0);g.uniform2f(this.pU.u.px,1/s.w,1/s.h);g.uniform1f(this.pU.u.k,.72);g.drawArrays(g.TRIANGLE_STRIP,0,4);}g.disable(g.BLEND);
    g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,W,H);g.useProgram(this.pP.p);const q=this.pP.u;g.bindTexture(g.TEXTURE_2D,this.main.t);g.uniform1i(q.S,0);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,this.bl[0].t);g.uniform1i(q.BL,1);
    g.uniform1f(q.expo,o.expo);g.uniform1f(q.bloomK,o.bloomK*.22);g.uniform1f(q.seed,(this.time*7)%10);g.uniform1f(q.vig,o.vig);g.uniform1f(q.cont,o.cont);g.drawArrays(g.TRIANGLE_STRIP,0,4);}
}
// 詰めたファイル（.gsp）を GPU 用の並びへ戻す
function decodeGSP(buf){const dv=new DataView(buf);if(dv.getUint32(0,true)!==0x32505347)throw new Error('GSP2 の印がありません');
  const n=dv.getUint32(4,true),nc=dv.getUint32(8,true),nb=dv.getUint32(12,true);const f=(o)=>dv.getFloat32(o,true);const sunD=[f(16),f(20),f(24)],sunC=[f(28),f(32),f(36)];let o=64;
  const env=new Uint32Array(buf.slice(o,o+128*128*5*4));o+=128*128*5*4;const box=new Float32Array(buf.slice(o,o+nc*24));o+=nc*24;
  const u8=(k)=>{const r=new Uint8Array(buf,o,k);o+=k;return r;};
  const px=u8(n),py=u8(n),pz=u8(n),lxy=u8(n),lz=u8((n+1)>>1),q0=u8(n),q1=u8(n),q2=u8(n),s0=u8(n),s1=u8(n),s2=u8(n),tu=u8(n),a0=u8(n),a1=u8(n),a2=u8(n),mt=u8(n),sp=u8(n),ro=u8(n),sw=u8(n),cb=u8(nb*3);
  const rows=Math.ceil(n/2048),tex=new Uint32Array(rows*4096*4),tf=new Float32Array(tex.buffer),pos=new Float32Array(n*3),rank=new Uint8Array(n);
  const ex=new Float32Array(512),sq=new Float32Array(64);for(let i=0;i<512;i++)ex[i]=2**(i/511*17-12.3);for(let i=0;i<64;i++)sq[i]=(i/63)**2;const c=[0,0,0];
  const e5=(u)=>{const m=ex[u&511];if((u&0x7fffff)===0)return 0;const k=(u>>9)&3;c[k]=m;c[(k+1)%3]=m*sq[(u>>11)&63];c[(k+2)%3]=m*sq[(u>>17)&63];let e=Math.floor(Math.log2(m))+1;if(e<-15)e=-15;const s=2**(9-e);return((Math.min(511,c[0]*s+.5|0))|(Math.min(511,c[1]*s+.5|0))<<9|(Math.min(511,c[2]*s+.5|0))<<18|(e+15)<<27)>>>0;};
  const mir=new Uint32Array(n);let mk=0,bi=0,fix=0,lk=0;const RV=new Uint8Array(256);for(let i=0;i<256;i++){let r=0;for(let b=0;b<8;b++)if(i>>b&1)r|=128>>b;RV[i]=r;} // モートン順に並んだ列をビット反転で間引く＝空間に均等に残る
  
  for(let i=0,t=0;i<n;i++,t+=8){const k=(i>>8)*6;const x=box[k]+((px[i]<<4|lxy[i]&15)/4095)*box[k+3],y=box[k+1]+((py[i]<<4|lxy[i]>>4)/4095)*box[k+4],z=box[k+2]+((pz[i]<<4|(lz[i>>1]>>(4*(i&1))&15))/4095)*box[k+5];
    tf[t]=pos[i*3]=x;tf[t+1]=pos[i*3+1]=y;tf[t+2]=pos[i*3+2]=z;const q=q0[i]|q1[i]<<8|q2[i]<<16;
    const u=(v)=>(v&127)*1023/127+.5|0;tex[t+3]=(u(q>>2)|u(q>>9)<<10|u(q>>16)<<20|(q&3)<<30)>>>0;const A=a0[i]|a1[i]<<8|a2[i]<<16;const ca=e5(A&0x7fffff);tex[t+4]=ca;
    let cB=ca;if(A>>23){cB=e5(cb[bi]|cb[bi+1]<<8|cb[bi+2]<<16);bi+=3;}tex[t+7]=cB;tex[t+5]=(s0[i]|s1[i]<<8|s2[i]<<16|tu[i]<<24)>>>0;tex[t+6]=(mt[i]|sp[i]<<8|ro[i]<<16|sw[i]<<24)>>>0;
    const lod=(mt[i]>>3)&1;fix+=1-lod;let r=0;if(lod){r=RV[lk++&255];}rank[i]=r;if((q>>23)&1&&r<64)mir[mk++]=i;}
  return{n,fix,tex,pos,rank,mirror:mir.slice(0,mk),env,sunD,sunC,bytes:buf.byteLength};}
function lookAt(e,t,fovy,W,H){const s=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nz=a=>{const l=Math.hypot(...a);return a.map(v=>v/l);},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const z=nz(s(e,t)),x=nz(cr([0,1,0],z)),y=cr(z,x);const f=H*.5/Math.tan(fovy*Math.PI/360);
  return{V:new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dt(x,e),-dt(y,e),-dt(z,e),1]),eye:e,fx:f,fy:f,dist:Math.hypot(...s(e,t))};}
