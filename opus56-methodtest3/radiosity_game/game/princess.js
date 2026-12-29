// 姫の描画：骨つきメッシュ。肌・目・髪・白い絹・金の刺繍を画素ごとに塗り、染まった光の格子と日差しで照らす
'use strict';
const PVS=`layout(location=0) in vec3 pos; layout(location=1) in vec4 nrm; layout(location=2) in vec4 tan; layout(location=3) in vec2 uv; layout(location=4) in vec4 col; layout(location=5) in uvec4 jnt; layout(location=6) in vec4 wgt; layout(location=7) in uint mat; layout(location=8) in vec3 rest;
uniform sampler2D BONE; uniform mat4 uVP;uniform vec3 uEye;uniform float pxK;
out vec3 vW,vN,vT,vR; out vec2 vUV; out vec4 vC; flat out uint vM;
void main(){mat4x3 m=mat4x3(0.); for(int k=0;k<4;k++){float w=wgt[k];if(w<=0.)continue;int j=int(jnt[k]);vec4 a=texelFetch(BONE,ivec2(0,j),0),b=texelFetch(BONE,ivec2(1,j),0),c=texelFetch(BONE,ivec2(2,j),0);m+=w*mat4x3(vec3(a.x,b.x,c.x),vec3(a.y,b.y,c.y),vec3(a.z,b.z,c.z),vec3(a.w,b.w,c.w));}
 vec3 w=m*vec4(pos,1.);vN=mat3(m)*nrm.xyz;vT=mat3(m)*tan.xyz;vUV=uv;vC=col;vM=mat;
 // 一画素より細い物は一画素ほどに太らせ、その分だけ薄くする（遠目の毛先・まつげ・眉・金細工の粒々を防ぐ）
 if(pxK>0.){float px=pxK*distance(w,uEye),h=1e3,k=.7;vec3 a=vec3(0.);float sg=uv.x*2.-1.;
  if(mat==3u&&col.b<.5){h=.020*(.45+.55*smoothstep(0.,.18,uv.y))*(1.-.88*pow(smoothstep(.58,1.,uv.y),1.2));a=cross(vT,vN);k=.85;}
  else if(mat==2u){a=vT;h=col.r>.5?.00036*pow(max(1.-uv.y,.02),.7):.00050;k=.55;}
  else if(mat==9u){a=vec3(0.,1.,0.);sg=uv.y*2.-1.;h=.0052*(1.-.66*uv.x)*.55;k=.60;}
  else if(mat==6u){a=vN;sg=1.;h=.0018;k=.50;}
  if(dot(a,a)>0.&&h<k*px){w+=normalize(a)*sg*(k*px-h);vC.a=mat==2u&&col.r<.5?max(h/(k*px),.55):h/(k*px);}else vC.a=1.;}
 vW=w;vR=rest;gl_Position=uVP*vec4(w,1.);}`;
const PFS=`in vec3 vW,vN,vT,vR;in vec2 vUV;in vec4 vC;flat in uint vM;out vec4 o;uniform vec3 uEye,eyeL,eyeR,lipP,fillD,fillC;uniform vec4 look;uniform float blushK,uOut;uniform sampler2D uVine;uniform vec4 uDye,uDy2;${G_COL}${G_NOISE}${G_SUN}${G_AMB}${G_ENV}
uniform vec4 uHp;uniform vec3 uHc;
const vec3 mood=vec3(1.);float dg(float nh,float a){float d=nh*nh*(a*a-1.)+1.;return a*a/(3.14159*d*d);}
float hsh(float n){return fract(sin(n*127.1)*43758.5453);}
// 金の刺繍：裾の蔓草と小花、帯の下に散る小さな花、胸元の蔓。uv は make.py が置く（スカート y=0..1、胴着 y=2..）
float ln(float d,float w,float r){return (1.-smoothstep(w,w+r,abs(d)))*clamp(w*1.6/r,0.,1.);}
float fl5(vec2 p,float R,float r){float a=atan(p.y,p.x),l=length(p);float k=R*(.62+.38*cos(a*5.));return max((1.-smoothstep(k-r,k+r*.4,l))*smoothstep(R*.12,R*.12+r,l),1.-smoothstep(R*.16,R*.16+r,l)*1.)*clamp(R*.8/r,0.,1.);}
float embr(vec2 uv){vec2 d=fwidth(uv);if(uv.y<1.5){float a=uv.x/.4,t=uv.y;float s=a*.55,y=(1.-t)*.99,r=max(fwidth(s)*0.+d.x*1.4,d.y)+.0006;float g=0.;if(y<.20){float N=34.,P=6.2831853*.55/N,x=s/P,i=floor(x),f=x-i;float w=.050+.016*sin(x*3.14159);g=max(g,ln(y-.012,.0034,r));g=max(g,ln(y-.0215,.0019,r));g=max(g,ln(y-w,.0026,r));float sg=mod(i,2.)*2.-1.;vec2 c=vec2((f-.5)*P,y-(.050+sg*.016));float an=atan(c.y,c.x)*sg,l=length(c);float sp=l-.022*(1.-(an+3.14159)/6.2831*.75);g=max(g,ln(sp,.0022,r)*step(.004,l));g=max(g,fl5(c-vec2(0.,sg*.001),.0115,r));vec2 lf=vec2(abs(f-.5)*P-.024,y-.050-sg*.010);float le=length(lf*mat2(.8,.6,-.6,.8)*vec2(.8,2.0));g=max(g,1.-smoothstep(.0085-r,.0085+r,le));if(mod(i,2.)>.5){vec2 q=vec2((f-.5)*P,y-.108);g=max(g,fl5(q,.0165,r));g=max(g,ln(q.x-.004*sin(q.y*90.),.0019,r)*step(abs(q.y+.022),.014));g=max(g,1.-smoothstep(.006-r,.006+r,length(vec2(abs(q.x)-.012,q.y+.018)*vec2(1.,2.))));g=max(g,ln(q.x,.0018,r)*step(abs(q.y-.030),.015));g=max(g,1.-smoothstep(.004-r,.004+r,length(q-vec2(0.,.048))));}}
  else{vec2 q=vec2(s/.17,y/.15);q.x+=.5*mod(floor(q.y),2.);vec2 c=(fract(q)-.5)*vec2(.17,.15);g=fl5(c,.0095,r)*smoothstep(.92,.70,y)*.9;}return clamp(g,0.,1.);}
 float x=abs(uv.x),y=uv.y-2.,r=max(d.x,d.y)*1.2+.0004,g=0.;g=max(g,ln(y-(.105+.020*sin(x*58.)),.0013,r));g=max(g,ln(y-(.135-.016*sin(x*58.+.6)),.0011,r));g=max(g,ln(x-(.012+.030*smoothstep(.02,.19,y)),.0012,r));{vec2 c=vec2(mod(x+.027,.054)-.027,y-.120);g=max(g,fl5(c,.0062,r));}{vec2 c=vec2(x,mod(y,.030)-.015);g=max(g,fl5(c,.0045,r)*step(y,.10)*step(.012,y));}return clamp(g,0.,1.)*step(x,.36);}
void main(){vec3 N=normalize(vN),v=normalize(uEye-vW);if(!gl_FrontFacing)N=-N;uint m=vM;vec3 T=normalize(vT-N*dot(vT,N));float al=1.;vec3 L=uSunD;vec3 A0=amb(vW,N);{vec3 d=uHp.xyz-vW;float l=length(d)+1e-4;A0+=uHc*(dot(N,d/l)*.42+.58)*1.15/(1.+l*l*15.);}vec3 S=uSunC*statVis(vW,N)*herVis(vW,N);S*=silkT(vW);float ao=vC.a;vec3 c;float nv=clamp(dot(N,v),0.,1.),nl=dot(N,L);
 vec3 h=normalize(v+L);float fl=clamp(dot(N,fillD)*.62+.38,0.,1.);A0+=fillC*dot(A0,vec3(.33))*fl*fl;{vec3 K=normalize(uSunD*.75+v*.75+vec3(0.,.40,0.));A0*=mix(.60,1.18,smoothstep(-.45,.95,dot(N,K)));}float nh=max(dot(N,h),0.);
 if(m==0u){ // 肌：光が回り込み、影の縁が赤く色づく
   vec3 p=vR; vec3 al0=lch(.815,.055,50.); float side=sign(p.x); vec3 E=p.x>0.?eyeL:eyeR; vec3 q=p-E;
   float face=smoothstep(1.44,1.47,p.y)*smoothstep(.06,.10,p.z);
   float ch=exp(-(pow((q.x*side-.012)/.021,2.)+pow((q.y+.036)/.016,2.)))*face; al0=mix(al0,lch(.76,.105,22.),ch*(.30+.30*blushK));
   float nz=exp(-pow(length((p-vec3(0,lipP.y+.031,p.z)).xy/vec2(.014,.011)),2.))*face; al0=mix(al0,lch(.79,.085,30.),nz*.35);
   float lidc=exp(-(pow(q.x/.024,2.)+pow((q.y-.013)/.010,2.)))*face; al0=mix(al0,lch(.79,.062,20.),lidc*.34);
   float und=exp(-(pow(q.x/.020,2.)+pow((q.y+.013)/.005,2.)))*face; 
   float ear=smoothstep(.062,.072,abs(p.x))*smoothstep(1.47,1.50,p.y)*smoothstep(1.57,1.55,p.y); al0=mix(al0,lch(.78,.085,28.),ear*.5);
   float lp=smoothstep(.42,.70,vC.r)*face; vec3 lc=mix(lch(.665,.098,22.),lch(.630,.100,20.),vC.g); al0=mix(al0,lc,lp*.88);
   float line=exp(-pow((p.y-lipP.y)/max(.0016,.6*fwidth(p.y)),2.))*lp*min(1.,.0016/max(.6*fwidth(p.y),1e-5)+.35); al0*=1.-.35*line;
   {float hs=vC.b*(.84+.28*vn(vec3(atan(p.x,p.z-.03)*46.,p.y*22.,1.))); al0*=mix(vec3(1.),vec3(.52,.38,.30),clamp(hs,0.,1.)*.78);}   // 生え際：髪の根もとの色と影
   al0*=1.+.02*vn(p*900.)+.03*(vn(p*60.)-.5);
   vec3 w3=vec3(.36,.25,.21); vec3 dl=clamp((vec3(nl)+w3)/(1.+w3),0.,1.); dl*=dl*mix(vec3(1.),vec3(1.05,.95,.92),.5)+(1.-dl)*vec3(.40,.31,.28); float a1=max(ao,.05); vec3 aoC=pow(vec3(a1),vec3(.62,1.0,1.05))+vec3(.050,.012,.014);
   c=al0*(A0*aoC*1.22+S*.86*dl); float ro=mix(.46,.26,lp); float F=.028+.97*pow(1.-nv,5.);
   c+=S*dg(nh,ro*ro+.02)*.022*max(nl,0.)*(1.+1.2*lp)*2.2; vec3 r=reflect(-v,N); c+=env(r,.55)*F*.55*ao*(1.+lp*1.0); c+=al0*A0*pow(1.-nv,3.)*.35*ao;
 } else if(m==1u){ // 目：白目・虹彩・瞳・映り込み。視線は骨が回す
   vec2 e=vUV; vec3 view=normalize(vec3(dot(v,normalize(vT)),0.,0.)); float r=length(e); float R=.64; 
   // 角膜の奥の虹彩：見る角度で少しずれる
   vec3 Z=normalize(vN); vec3 X=normalize(cross(vec3(0,1,0),look.xyz)),Y=cross(look.xyz,X); vec2 vo=vec2(dot(v,X),dot(v,Y)); vec2 ie=e-vo*.085*smoothstep(R,0.,r); float ir=length(ie)/R; float an=atan(ie.y,ie.x);
   vec3 sc=mix(lch(.945,.012,70.),lch(.86,.045,28.),smoothstep(.62,1.,r)*.55); float fib=.5+.5*sin(an*34.+3.*vn(vec3(ie*22.,2.)))*vn(vec3(an*7.,ir*5.,1.)); float lim=smoothstep(.76,.99,ir);
   vec3 ic=mix(lch(.58,.036,165.),lch(.40,.034,205.),smoothstep(.35,.95,ir)); ic=mix(ic,lch(.62,.06,85.),smoothstep(.62,.40,ir)*.5); ic*=.72+.55*fib; ic=mix(ic,lch(.26,.05,190.),lim*.85); ic*=mix(1.35,.50,smoothstep(-.7,.8,ie.y/R)); 
   float pu=smoothstep(.455,.405,ir); ic=mix(ic,lch(.15,.03,250.),pu); float im=smoothstep(1.03,.95,ir); vec3 al1=mix(sc,ic,im);
   float lidS=smoothstep(.95,.25,e.y+.12*abs(e.x))*.62+.38; float cor=1.-.35*smoothstep(.5,1.,abs(e.x));
   c=al1*(A0*.92+S*.42*clamp(nl+.35,0.,1.))*lidS*cor*mix(1.,1.25,im); vec3 r3=reflect(-v,normalize(Z)); float F=.03+.97*pow(1.-nv,5.); c+=env(r3,.08)*F*1.6*lidS;
   vec2 g=e-vec2(-.17,.20)-vo*.05; float hi=smoothstep(.105,.075,length(g*vec2(1.,.85))); vec2 g2=e-vec2(.16,-.19)-vo*.03; float hi2=smoothstep(.075,.035,length(g2)); c=mix(c,vec3(1.35,1.30,1.22)*mix(.75,1.,1.),hi*.95); c+=vec3(.55,.62,.62)*hi2*.28;
 } else if(m==2u){ // 睫毛
   c=lch(.27,.045,40.)*(A0*.75+S*.25); al=vC.a;
 } else if(m==9u){ // 眉：短い毛の流れ
   float t=vUV.x,y=vUV.y*2.-1.; float st=vn(vec3(t*42.-y*5.,y*2.5,3.))*.5+.5; float st2=vn(vec3(t*90.-y*9.,y*3.,8.))*.5+.5; float ed=1.-smoothstep(.35,1.,abs(y)+.25*st); {float q=smoothstep(.026,.009,fwidth(t));st2=mix(.5,st2,q);} al=mix(1.,vC.a,.5)*ed*smoothstep(0.,.10,t)*smoothstep(1.,.86,t)*(.50+.42*st2); c=lch(.43,.055,54.)*(A0*1.15+S*.35*clamp(nl+.3,0.,1.));
 } else if(m==3u){ // 髪：繊維に沿った二本の照り
   S=mix(S,vec3(dot(S,vec3(.30,.50,.20))),.42);ao=mix(.40,1.,ao); A0=mix(A0,vec3(dot(A0,vec3(.3,.5,.2)))*vec3(1.06,1.,.98),.45);
   float sd=vC.g*61.; float u=vUV.x; float s1=vn(vec3(u*18.+sd,vUV.y*1.3,sd)),s2=vn(vec3(u*52.+sd*3.,vUV.y*2.2,sd+4.)),s3=vn(vec3(u*130.+sd*7.,vUV.y*3.,sd+9.)); float fw=fwidth(u); s1*=smoothstep(.10,.03,fw); s2*=smoothstep(.034,.010,fw); s3*=smoothstep(.014,.004,fw); float st=s1*.35+s2*.4+s3*.35;
   float ed=1.-pow(abs(u*2.-1.),1.0); al=vC.b>.5?1.:smoothstep(.02,.34,ed+.26*(s2+.6*s3)+.10-smoothstep(.62,1.,vUV.y)*.62-smoothstep(.055,.0,vUV.y)*.55); if(vC.b>.5){float g=vC.a*1.35-.12-vn(vec3(u*46.,vUV.y*3.,2.))*.62-vn(vec3(u*120.,vUV.y*5.,7.))*.30;al=clamp(g/max(fwidth(g),.05)+.5,0.,1.);}else al=clamp((al-.42)/max(fwidth(al),.02)+.5,0.,1.)*mix(1.,sqrt(vC.a),.6);
   float dep=vC.r; vec3 base=mix(lch(.350,.048,58.),lch(.590,.080,68.),clamp(.10+.50*st+.40*smoothstep(.05,.80,vUV.y),0.,1.)); base*=mix(.40,1.22,dep);base=mix(base,lch(.56,.062,55.),(1.-step(.5,vC.b))*smoothstep(.10,.0,vUV.y)*.55); base=mix(base,lch(.66,.086,74.),.26*clamp(s1,0.,1.));
   vec3 t=normalize(T+N*(.22*st)); float tl=dot(t,L),tv=dot(t,v); float dif=sqrt(max(0.,1.-tl*tl)); float wrap=clamp((nl+.45)/1.45,0.,1.);
   vec3 rgb=base; c=rgb*(A0*ao*.98+S*dif*wrap*.62*(.35+.65*ao)); float th=dot(t,h); float k1=pow(max(1.-pow(th+.06+.10*s2,2.),0.),220.),k2=pow(max(1.-pow(th-.10+.12*s3,2.),0.),60.); float back=pow(max(dot(-v,L),0.),3.);
   c+=S*(vec3(.30,.27,.22)*k1*.30+rgb*k2*.85)*wrap*ao; c+=rgb*S*back*.75*(1.-ao*.3)*(.5+.5*st); vec3 r=reflect(-v,normalize(N+t*.0)); float ta=dot(t,normalize(v+vec3(0,1,0)));float ks=pow(max(1.-pow(ta+.08*s2,2.),0.),26.); c+=dot(A0,vec3(.33))*vec3(1.04,1.,.92)*ks*.13*ao*(.6+.6*st); c+=rgb*A0*pow(1.-nv,3.)*.4*ao;
 } else if(m==4u||m==10u||m==11u){ // 布：色は頂点、織りと折りは画素で
   ao=mix(.36,1.,ao); vec3 al0=vC.rgb*vC.rgb; float gd=0.; if(m==11u){gd=embr(vUV);} float wv=1.+.035*sin(vUV.x*2600.)*sin(vUV.y*2600.)*smoothstep(1.6,.6,length(uEye-vW)); al0*=wv;
   // 光を着る：白い絹だけが、裾から染み上がって染まる
   vec2 vq=vec2(vUV.x/.4*.55,(1.-vUV.y)*.99)/1.10,vgx=dFdx(vq),vgy=dFdy(vq);
   if(uDye.a>.003){float w=smoothstep(.30,.62,min(al0.r,min(al0.g,al0.b))),y=vR.y,n=(vn(vec3(vR.xz*7.,y*5.))-.5)*.16,f=uDy2.x;float d=w*uDye.a*smoothstep(f+.05,f-.30,y+n)*(1.-.62*smoothstep(.10,1.05,y));vec3 h=uDye.rgb,h2=h*h;al0*=mix(vec3(1.),mix(h,h2,.18),d*.86);
     if(m==11u&&vUV.y<1.5){float yy=(1.-vUV.y)*.99;vec4 q=textureGrad(uVine,vq,vgx,vgy);float k=smoothstep(0.,.2,(f+.02-yy)*1.9-q.a*.55)*uDye.a*smoothstep(1.02,.62,yy)*w;vec3 lf=mix(h2*mix(h,vec3(1.),.45)*.94,lch(.80,.050,145.),.24),pt=h2*mix(h,vec3(1.),.1)*.92;al0=mix(al0,lf,q.r*k*.62);al0=mix(al0,pt,q.g*k*.85);gd=max(gd,q.b*k*.85);}}
   float tr=.55; float f1=clamp((nl+.22)/1.22,0.,1.),b1=clamp((-nl+.10)/1.10,0.,1.); c=al0*(A0*ao+S*.95*(f1*(1.-tr*.40)+b1*tr*.8)); float sheen=pow(1.-nv,2.6); c+=mix(al0,vec3(dot(al0,vec3(.33))),.25)*(A0*ao+S*.25*f1)*sheen*.62; c+=S*dg(nh,.30)*.018*max(nl,0.); c+=env(reflect(-v,N),.7)*(.02+.12*pow(1.-nv,5.))*ao*.5; if(gd>0.){vec3 ga=lch(.76,.125,80.);float sp=vn(vR*1100.);vec3 F=ga+(1.-ga)*pow(1.-nv,5.);vec3 g=ga*(A0*.86*ao+S*f1*.62)*(.72+.56*sp)+env(reflect(-v,normalize(N+.22*(vec3(vn(vR*700.),vn(vR*700.+7.),vn(vR*700.+3.))-.5))),.4)*F*.30*ao+S*F*min(dg(nh,.16)*.10,1.4)*f1;c=mix(c,g,gd);}
 } else if(m==5u){ // 小花の飾り
   vec3 al0=vC.rgb*vC.rgb; float f1=clamp((nl+.3)/1.3,0.,1.),b1=clamp((-nl+.2)/1.2,0.,1.); c=al0*(A0*(.55+.45*ao)*1.05+S*.9*(f1*.75+b1*.4)); c+=al0*A0*pow(1.-nv,3.)*.4;
 } else if(m==6u){ // 金
   vec3 al0=vC.rgb*vC.rgb; vec3 r=reflect(-v,N); vec3 F=al0+(1.-al0)*pow(1.-nv,5.); c=env(r,.22)*F*1.25*(.4+.6*ao)+al0*A0*.35*ao; c+=S*F*min(dg(nh,.10)*.10,3.)*max(nl,0.);
 } else if(m==7u){ // 真珠と宝石
   vec3 al0=vC.rgb*vC.rgb; vec3 r=reflect(-v,N); float F=.05+.95*pow(1.-nv,4.); c=al0*(A0*(.5+.5*ao)*1.05+S*.7*clamp((nl+.3)/1.3,0.,1.)); c+=env(r,.12)*F*.9; c+=mix(lch(.86,.05,340.),lch(.88,.045,200.),nv)*A0*.12; c+=S*min(dg(nh,.06)*.03,2.5);
 } else { c=vC.rgb*vC.rgb*A0*.26*vec3(1.,.80,.76); }

 c=min(c,vec3(6.));
#ifdef FLAT
 if(al<.5)discard;al=1.;
#endif
 o=vec4(uOut>.5?sqrt(min(c,4.)*.25):develop(c),al);}`;
const DFS=`in vec2 vUV;in vec4 vC;flat in uint vM;out vec4 o;void main(){if(vM==2u||vM==9u)discard;if(vM==3u&&vC.b<.5&&vUV.y>.93)discard;o=vec4(1);}`;
class PrincessMesh{
  constructor(W,buf){this.W=W;const G=this.G=W.G,g=this.g=W.g;const dv=new DataView(buf.buffer,buf.byteOffset,buf.byteLength);if(dv.getUint32(0,true)!==0x534e5250)throw new Error('姫のファイルの印が違います');const jl=dv.getUint32(4,true),h=this.h=JSON.parse(new TextDecoder().decode(buf.subarray(8,8+jl)));const base=8+jl;const get=(k,T)=>{const[o,l]=h.buf[k];return new T(buf.slice(base+o,base+o+l).buffer);};
    this.n=h.n;this.pos=get('pos',Float32Array);this.cur=this.pos.slice();this.bones=h.bones;this.nb=h.bones.length;this.name={};h.bones.forEach((b,i)=>this.name[b.name]=i);
    this.mo={};this.mw={};let hi=0;for(const m in h.morph){this.mo[m]={i:get('mi_'+m,Uint32Array),d:get('md_'+m,Float32Array),ni:get('ni_'+m,Uint32Array),nd:get('nd_'+m,Int8Array)};this.mw[m]=0;for(const i of this.mo[m].i)hi=Math.max(hi,i+1);}this.mHi=hi;this.mPrev='';
    this.p=G.prog(PVS,PFS);this.pf=G.prog(PVS,PFS,'#define FLAT');this.pd=G.prog(PVS,DFS);const v=this.v=g.createVertexArray();g.bindVertexArray(v);const at=(l,k,T,n,t,norm,int)=>{const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,get(k,T),g.STATIC_DRAW);g.enableVertexAttribArray(l);if(int)g.vertexAttribIPointer(l,n,t,0,0);else g.vertexAttribPointer(l,n,t,norm,0,0);return b;};
    this.pb=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.pb);g.bufferData(g.ARRAY_BUFFER,this.cur,g.DYNAMIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,3,g.FLOAT,false,0,0);this.n0=get('nrm',Int8Array);this.nc=this.n0.slice();this.nb0=at(1,'nrm',Int8Array,4,g.BYTE,true);at(2,'tan',Int8Array,4,g.BYTE,true);at(3,'uv',Float32Array,2,g.FLOAT,false);at(4,'col',Uint8Array,4,g.UNSIGNED_BYTE,true);at(5,'jnt',Uint8Array,4,g.UNSIGNED_BYTE,false,true);at(6,'wgt',Uint8Array,4,g.UNSIGNED_BYTE,true);at(7,'mat',Uint8Array,1,g.UNSIGNED_BYTE,false,true);at(8,'pos',Float32Array,3,g.FLOAT,false);
    const ix=get('idx',Uint32Array);G.buf(ix,g.ELEMENT_ARRAY_BUFFER);this.ni=ix.length;g.bindVertexArray(null);
    this.B=new Float32Array(this.nb*12);this.bt=G.tex(3,this.nb,g.RGBA32F,g.RGBA,g.FLOAT,this.B,{near:1});this.root=[0,0,0];this.look=[0,0,1];this.blush=0;this.visible=true;this.dye=[1,1,1,0];this.dyF=0;}
  // 骨の行列（3 行 × 4 列、世界座標）を受け取る
  setBones(m){this.B.set(m);const g=this.g;g.bindTexture(g.TEXTURE_2D,this.bt.t);g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.texSubImage2D(g.TEXTURE_2D,0,0,0,3,this.nb,g.RGBA,g.FLOAT,this.B);}
  morph(){let k='';for(const m in this.mw)k+=Math.round(this.mw[m]*400)+',';if(k===this.mPrev)return;this.mPrev=k;const c=this.cur;c.set(this.pos.subarray(0,this.mHi*3));for(const m in this.mw){const w=this.mw[m];if(Math.abs(w)<.002)continue;const{i,d}=this.mo[m];for(let q=0,l=i.length;q<l;q++){const a=i[q]*3,b=q*3;c[a]+=d[b]*w;c[a+1]+=d[b+1]*w;c[a+2]+=d[b+2]*w;}}
    const g=this.g;g.bindBuffer(g.ARRAY_BUFFER,this.pb);g.bufferSubData(g.ARRAY_BUFFER,0,c,0,this.mHi*3);
    const n=this.nc;let hi=0;n.set(this.n0);for(const m in this.mw){const w=Math.min(1,this.mw[m]);if(w<.02)continue;const{ni,nd}=this.mo[m];for(let q=0,l=ni.length;q<l;q++){const a=ni[q]*4,b=q*3;for(let k=0;k<3;k++)n[a+k]=Math.max(-127,Math.min(127,n[a+k]+nd[b+k]*w));}if(ni.length)hi=Math.max(hi,ni[ni.length-1]+1);}this.nHi=Math.max(hi,this.nHi||0);if(this.nHi){g.bindBuffer(g.ARRAY_BUFFER,this.nb0);g.bufferSubData(g.ARRAY_BUFFER,0,n,0,this.nHi*4);}}

  un(){const f=this.h.face,V=this.W.V||[1,0,0,0,0,1,0,0,0,0,1,0],z=[V[2],V[6],V[10]],x=[V[0],V[4],V[8]];return{BONE:this.bt,eyeL:f.eyeL,eyeR:f.eyeR,lipP:f.lip.slice(0,3),look:[...this.look,0],blushK:this.blush,fillD:v3.nrm([z[0]*.8+x[0]*.35,.55,z[2]*.8+x[2]*.35]),fillC:[.20,.20,.215],uDye:this.dye,uDy2:[this.dyF,0,0,0]};}
  go(P){const g=this.g;g.bindVertexArray(this.v);g.drawElements(g.TRIANGLES,this.ni,g.UNSIGNED_INT,0);}
  // 日差しの影：姫のまわりだけを写す
  shadow(W){this.morph();if(!this.visible)return;const c=[this.root[0],.92,this.root[2]],V=M4.look(v3.mad(c,W.sunD,3),c);W.herM=M4.mul(M4.ortho(-1.25,1.25,-1.25,1.25,.5,6.5),V);this.G.use(this.pd,this.un(),{uVP:W.herM,uEye:c,pxK:0});this.go();for(const a of W.actors)a.small&&a.small(W,W.herM);}
  draw(W,VP,cam){if(!this.visible)return;const g=this.g;g.enable(g.SAMPLE_ALPHA_TO_COVERAGE);const ms=W.T.ms;const P=ms?this.p:this.pf;if(!ms)g.disable(g.SAMPLE_ALPHA_TO_COVERAGE);this.G.use(P,W.common(),this.un(),{uVP:VP,uEye:cam.e,uOut:0,pxK:2*Math.tan(cam.fov*Math.PI/360)/W.T.main.h});this.go();g.disable(g.SAMPLE_ALPHA_TO_COVERAGE);}
  mirror(W,VP,e){if(!this.visible)return;this.G.use(this.pf,W.common(),this.un(),{uVP:VP,uEye:e,uOut:1,pxK:0});this.go();}
}
