// 姫の描画：骨つきメッシュ。肌・目・髪・布を画素ごとに塗り、温室の光の格子と日差しの影で照らす
'use strict';
const PVS=`#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) in vec3 pos; layout(location=1) in vec4 nrm; layout(location=2) in vec4 tan; layout(location=3) in vec2 uv; layout(location=4) in vec4 col; layout(location=5) in uvec4 jnt; layout(location=6) in vec4 wgt; layout(location=7) in uint mat; layout(location=8) in vec3 rest;
uniform sampler2D BONE; uniform mat4 V,VP4; uniform vec3 eye; uniform float flipY,puff,pxK;
out vec3 vW,vN,vT,vR; out vec2 vUV; out vec4 vC; flat out uint vM;
void main(){mat4x3 m=mat4x3(0.); for(int k=0;k<4;k++){float w=wgt[k];if(w<=0.)continue;int j=int(jnt[k]);vec4 a=texelFetch(BONE,ivec2(0,j),0),b=texelFetch(BONE,ivec2(1,j),0),c=texelFetch(BONE,ivec2(2,j),0);m+=w*mat4x3(vec3(a.x,b.x,c.x),vec3(a.y,b.y,c.y),vec3(a.z,b.z,c.z),vec3(a.w,b.w,c.w));}
 vec3 w=m*vec4(pos,1.);vN=mat3(m)*nrm.xyz;vT=mat3(m)*tan.xyz;vUV=uv;vC=col;vM=mat;
 // 一画素より細い物は一画素ほどに太らせ、その分だけ薄くする（遠目の毛先・まつげ・眉・金細工の粒々を防ぐ）
 if(pxK>0.){float px=pxK*distance(w,eye),h=1e3,k=.7;vec3 a=vec3(0.);float sg=uv.x*2.-1.;
  if(mat==3u&&col.b<.5){h=.020*(.45+.55*smoothstep(0.,.18,uv.y))*(1.-.88*pow(smoothstep(.58,1.,uv.y),1.2));a=cross(vT,vN);k=.85;}
  else if(mat==2u){a=vT;h=col.r>.5?.00044*pow(max(1.-uv.y,.02),.7):.00050;k=.55;}
  else if(mat==9u){a=vec3(0.,1.,0.);sg=uv.y*2.-1.;h=.0040*(1.-.62*uv.x)*.55;k=.60;}
  else if(mat==6u){a=vN;sg=1.;h=.0018;k=.50;}
  if(dot(a,a)>0.&&h<k*px){w+=normalize(a)*sg*(k*px-h);vC.a=mat==2u&&col.r<.5?max(h/(k*px),.55):h/(k*px);}else vC.a=1.;}
 vW=w;vR=rest;w.y*=flipY;gl_Position=VP4*vec4(w,1.);}`;
const PFS=`#version 300 es
${GLSL_COM}${OKL}${NOISE}
in vec3 vW,vN,vT,vR; in vec2 vUV; in vec4 vC; flat in uint vM; out vec4 o;
uniform vec3 eye; uniform mat4 SM; uniform highp sampler2DShadow SHD; uniform sampler3D PB0,PB1,PB2,PB3; uniform vec3 pLo,pHi; uniform vec3 eyeL,eyeR,lipP; uniform vec4 look; uniform vec3 fillD,fillC; uniform float blushK,flipY,wetK,simple;
vec3 amb(vec3 n,out vec3 sv){vec3 u=clamp((vW-pLo)/(pHi-pLo),0.,1.);vec3 d=vec3(textureSize(PB0,0));u=(u*(d-1.)+.5)/d;vec4 a=texture(PB0,u),x=texture(PB1,u),y=texture(PB2,u),z=texture(PB3,u);sv=vec3(a.w,x.w,y.w);return max(a.rgb+2.*(x.rgb*n.x+y.rgb*n.y+z.rgb*n.z)*.75,a.rgb*.25)*mood.rgb;}
float shad(vec3 n){vec4 s=SM*vec4(vW+n*.008,1.);s.xyz=s.xyz*.5+.5;float a=0.;const vec2 k[8]=vec2[8](vec2(-.7,-.2),vec2(.3,-.8),vec2(.8,.3),vec2(-.2,.7),vec2(-.35,-.65),vec2(.65,-.25),vec2(.3,.45),vec2(-.6,.4));float r=fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)*6.28;mat2 R=mat2(cos(r),sin(r),-sin(r),cos(r));for(int i=0;i<8;i++)a+=texture(SHD,vec3(s.xy+R*k[i]*.0030,s.z-.0016));return a/8.;}
float hsh(float n){return fract(sin(n*127.1)*43758.5453);}
void main(){ vec3 N=normalize(vN); vec3 v=normalize(eye-vW); if(!gl_FrontFacing)N=-N; uint m=vM; vec3 T=normalize(vT-N*dot(vT,N)); float al=1.; vec3 L=sunD; vec3 sv; vec3 A0=amb(N,sv); float sh=simple>.5?.7:shad(N); vec3 S=sunC0*sunK*sv*sh; float ao=vC.a; vec3 c; float nv=clamp(dot(N,v),0.,1.),nl=dot(N,L);
 vec3 h=normalize(v+L); A0*=1.16; float fl=clamp(dot(N,fillD)*.62+.38,0.,1.); A0+=fillC*fl*fl; float nh=max(dot(N,h),0.);
 if(m==0u){ // 肌：光が回り込み、影の縁が赤く色づく
   vec3 p=vR; vec3 al0=lch(.875,.042,46.); float side=sign(p.x); vec3 E=p.x>0.?eyeL:eyeR; vec3 q=p-E;
   float face=smoothstep(1.44,1.47,p.y)*smoothstep(.06,.10,p.z);
   float ch=exp(-(pow((q.x*side-.012)/.021,2.)+pow((q.y+.036)/.016,2.)))*face; al0=mix(al0,lch(.76,.105,22.),ch*(.42+.35*blushK));
   float nz=exp(-pow(length((p-vec3(0,lipP.y+.031,p.z)).xy/vec2(.014,.011)),2.))*face; al0=mix(al0,lch(.79,.085,30.),nz*.35);
   float lidc=exp(-(pow(q.x/.024,2.)+pow((q.y-.013)/.010,2.)))*face; al0=mix(al0,lch(.79,.062,20.),lidc*.34);
   float und=exp(-(pow(q.x/.020,2.)+pow((q.y+.013)/.005,2.)))*face; 
   float ear=smoothstep(.062,.072,abs(p.x))*smoothstep(1.47,1.50,p.y)*smoothstep(1.57,1.55,p.y); al0=mix(al0,lch(.78,.085,28.),ear*.5);
   float lp=smoothstep(.42,.70,vC.r)*face; vec3 lc=mix(lch(.745,.108,14.),lch(.715,.110,10.),vC.g); al0=mix(al0,lc,lp*.88);
   float line=exp(-pow((p.y-lipP.y)/max(.0016,.6*fwidth(p.y)),2.))*lp*min(1.,.0016/max(.6*fwidth(p.y),1e-5)+.35); al0*=1.-.35*line;
   al0*=1.+.02*vn(p*900.)+.03*fbm(p*60.,2,.5);
   vec3 w3=vec3(.36,.25,.21); vec3 dl=clamp((vec3(nl)+w3)/(1.+w3),0.,1.); dl*=dl*mix(vec3(1.),vec3(1.05,.95,.92),.5)+(1.-dl)*vec3(.40,.31,.28); float a1=max(ao,.05); vec3 aoC=pow(vec3(a1),vec3(.62,1.0,1.05))+vec3(.050,.012,.014);
   c=al0*(A0*aoC*1.22+S*.86*dl); float ro=mix(.46,.26,lp); float F=.028+.97*pow(1.-nv,5.);
   c+=S*D_ggx(nh,ro*ro+.02)*.022*max(nl,0.)*(1.+1.2*lp)*2.2; vec3 r=reflect(-v,N); c+=env(r,.55)*F*.55*ao*(1.+lp*1.0); c+=al0*A0*pow(1.-nv,3.)*.35*ao;
 } else if(m==1u){ // 目：白目・虹彩・瞳・映り込み。視線は骨が回す
   vec2 e=vUV; vec3 view=normalize(vec3(dot(v,normalize(vT)),0.,0.)); float r=length(e); float R=.64; 
   // 角膜の奥の虹彩：見る角度で少しずれる
   vec3 Z=normalize(vN); vec3 X=normalize(cross(vec3(0,1,0),look.xyz)),Y=cross(look.xyz,X); vec2 vo=vec2(dot(v,X),dot(v,Y)); vec2 ie=e-vo*.085*smoothstep(R,0.,r); float ir=length(ie)/R; float an=atan(ie.y,ie.x);
   vec3 sc=mix(lch(.945,.012,70.),lch(.86,.045,28.),smoothstep(.62,1.,r)*.55); float fib=.5+.5*sin(an*34.+3.*vn(vec3(ie*22.,2.)))*vn(vec3(an*7.,ir*5.,1.)); float lim=smoothstep(.76,.99,ir);
   vec3 ic=mix(lch(.70,.100,155.),lch(.50,.085,172.),smoothstep(.35,.95,ir)); ic=mix(ic,lch(.80,.09,115.),smoothstep(.62,.40,ir)*.55); ic*=.72+.55*fib; ic=mix(ic,lch(.26,.05,190.),lim*.85); ic*=mix(1.55,.55,smoothstep(-.7,.8,ie.y/R)); 
   float pu=smoothstep(.455,.405,ir); ic=mix(ic,lch(.15,.03,250.),pu); float im=smoothstep(1.03,.95,ir); vec3 al1=mix(sc,ic,im);
   float lidS=smoothstep(.95,.25,e.y+.12*abs(e.x))*.62+.38; float cor=1.-.35*smoothstep(.5,1.,abs(e.x));
   c=al1*(A0*1.15+S*.42*clamp(nl+.35,0.,1.))*lidS*cor*mix(1.,1.25,im); vec3 r3=reflect(-v,normalize(Z)); float F=.03+.97*pow(1.-nv,5.); c+=env(r3,.08)*F*1.6*lidS;
   vec2 g=e-vec2(-.17,.20)-vo*.05; float hi=smoothstep(.150,.105,length(g*vec2(1.,.85))); vec2 g2=e-vec2(.16,-.19)-vo*.03; float hi2=smoothstep(.075,.035,length(g2)); c=mix(c,vec3(1.35,1.30,1.22)*mix(.75,1.,sunK),hi*.95); c+=vec3(.55,.62,.62)*hi2*.7;
 } else if(m==2u){ // 睫毛
   c=lch(.27,.045,40.)*(A0*.75+S*.25); al=vC.a;
 } else if(m==9u){ // 眉：短い毛の流れ
   float t=vUV.x,y=vUV.y*2.-1.; float st=vn(vec3(t*42.-y*5.,y*2.5,3.))*.5+.5; float st2=vn(vec3(t*90.-y*9.,y*3.,8.))*.5+.5; float ed=1.-smoothstep(.35,1.,abs(y)+.25*st); {float q=smoothstep(.026,.009,fwidth(t));st2=mix(.5,st2,q);} al=mix(1.,vC.a,.5)*ed*smoothstep(0.,.10,t)*smoothstep(1.,.86,t)*(.62+.45*st2); c=lch(.52,.085,52.)*(A0*1.15+S*.35*clamp(nl+.3,0.,1.));
 } else if(m==3u){ // 髪：繊維に沿った二本の照り
   ao=mix(.40,1.,ao); A0=mix(A0,vec3(dot(A0,vec3(.3,.5,.2)))*vec3(1.06,1.,.98),.45);
   float sd=vC.g*61.; float u=vUV.x; float s1=vn(vec3(u*18.+sd,vUV.y*1.3,sd)),s2=vn(vec3(u*52.+sd*3.,vUV.y*2.2,sd+4.)),s3=vn(vec3(u*130.+sd*7.,vUV.y*3.,sd+9.)); float fw=fwidth(u); s1*=smoothstep(.10,.03,fw); s2*=smoothstep(.034,.010,fw); s3*=smoothstep(.014,.004,fw); float st=s1*.35+s2*.4+s3*.35;
   float ed=1.-pow(abs(u*2.-1.),1.0); al=vC.b>.5?1.:smoothstep(.02,.34,ed+.26*(s2+.6*s3)+.10-smoothstep(.72,1.,vUV.y)*.50); al=vC.b>.5?1.:clamp((al-.42)/max(fwidth(al),.02)+.5,0.,1.)*mix(1.,sqrt(vC.a),.6);
   float dep=vC.r; vec3 base=mix(lch(.46,.092,44.),lch(.74,.118,68.),clamp(.16+.42*st+.62*smoothstep(.05,.80,vUV.y),0.,1.)); base*=mix(.62,1.08,dep); base=mix(base,lch(.76,.105,74.),.30*clamp(s1,0.,1.));
   vec3 t=normalize(T+N*(.22*st)); float tl=dot(t,L),tv=dot(t,v); float dif=sqrt(max(0.,1.-tl*tl)); float wrap=clamp((nl+.45)/1.45,0.,1.);
   vec3 rgb=base; c=rgb*(A0*ao*.98+S*dif*wrap*.62*(.35+.65*ao)); float th=dot(t,h); float k1=pow(max(1.-pow(th+.06+.10*s2,2.),0.),220.),k2=pow(max(1.-pow(th-.10+.12*s3,2.),0.),60.); float back=pow(max(dot(-v,L),0.),3.);
   c+=S*(vec3(.30,.27,.22)*k1*.30+rgb*k2*.85)*wrap*ao; c+=rgb*S*back*.75*(1.-ao*.3)*(.5+.5*st); vec3 r=reflect(-v,normalize(N+t*.0)); float ta=dot(t,normalize(v+vec3(0,1,0)));float ks=pow(max(1.-pow(ta+.08*s2,2.),0.),26.); c+=A0*ks*.13*ao*(.6+.6*st); c+=rgb*A0*pow(1.-nv,3.)*.4*ao;
 } else if(m==4u||m==10u){ // 布：色は頂点、織りと折りは画素で
   ao=mix(.42,1.,ao); A0=mix(A0,vec3(dot(A0,vec3(.3,.5,.2)))*vec3(1.05,1.,1.05),.65)*1.30; vec3 al0=vC.rgb*vC.rgb; float wv=1.+.035*sin(vUV.x*2600.)*sin(vUV.y*2600.)*smoothstep(1.6,.6,length(eye-vW)); al0*=wv; al0=max(mix(vec3(dot(al0,vec3(.25,.6,.15))),al0,1.20),.01); A0*=1.22; { float fo=smoothstep(.98,.50,ao); al0*=mix(vec3(1.),vec3(.80,.62,.92),fo*.85); al0=mix(al0,sqrt(al0),.16*smoothstep(.1,.95,nl)*(1.-fo)); }
   float tr=.55; float f1=clamp((nl+.22)/1.22,0.,1.),b1=clamp((-nl+.10)/1.10,0.,1.); c=al0*(A0*ao*1.02+S*.95*(f1*(1.-tr*.45)+b1*tr)); float sheen=pow(1.-nv,2.6); c+=mix(al0,vec3(dot(al0,vec3(.33))),.25)*(A0*ao+S*.25*f1)*sheen*.62; c+=S*D_ggx(nh,.30)*.018*max(nl,0.); c+=env(reflect(-v,N),.7)*(.03+.25*pow(1.-nv,5.))*ao*.5;
 } else if(m==5u){ // 小花の飾り
   A0=mix(A0,vec3(dot(A0,vec3(.3,.5,.2)))*vec3(1.05,1.,1.05),.5)*1.3; vec3 al0=vC.rgb*vC.rgb; float f1=clamp((nl+.3)/1.3,0.,1.),b1=clamp((-nl+.2)/1.2,0.,1.); c=al0*(A0*(.55+.45*ao)*1.05+S*.9*(f1*.75+b1*.4)); c+=al0*A0*pow(1.-nv,3.)*.4;
 } else if(m==6u){ // 金
   vec3 al0=vC.rgb*vC.rgb; vec3 r=reflect(-v,N); vec3 F=al0+(1.-al0)*pow(1.-nv,5.); c=env(r,.22)*F*1.25*(.4+.6*ao)+al0*A0*.35*ao; c+=S*F*min(D_ggx(nh,.10)*.10,3.)*max(nl,0.);
 } else if(m==7u){ // 真珠と宝石
   vec3 al0=vC.rgb*vC.rgb; vec3 r=reflect(-v,N); float F=.05+.95*pow(1.-nv,4.); c=al0*(A0*(.5+.5*ao)*1.05+S*.7*clamp((nl+.3)/1.3,0.,1.)); c+=env(r,.12)*F*.9; c+=mix(lch(.86,.05,340.),lch(.88,.045,200.),nv)*A0*.12; c+=S*min(D_ggx(nh,.06)*.03,2.5);
 } else { c=vC.rgb*vC.rgb*(A0*(.35+.65*ao)+S*.15*max(nl,0.)); }
 float ds=distance(vW,eye); vec3 dv=(vW-eye)/ds; float hz=1.-exp(-max(ds-1.2,0.)*.006); c=mix(c,hazeC(dv),hz); c=min(c,vec3(6.));
#ifdef FLAT
 if(al<.5)discard; al=1.;
#endif
 o=vec4(c,al);}`;
const DFS=`#version 300 es
precision highp float; in vec2 vUV; in vec4 vC; flat in uint vM; out vec4 o; uniform float cutA; void main(){ if(cutA>0.&&(vM==2u||vM==9u))discard; if(vM==3u&&vC.b<.5&&vUV.y>.93)discard; o=vec4(1);}`;
// 小さな行列の道具（列優先 4x4）
const M4={mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s;}return o;},
 proj(c,n=.06,f=60){const o=new Float32Array(16);o[0]=2*c.fx/c.W;o[5]=2*c.fy/c.H;o[10]=-(f+n)/(f-n);o[11]=-1;o[14]=-2*f*n/(f-n);return o;}};
class PrincessMesh{
  constructor(E,buf){this.E=E;const g=this.g=E.g;const dv=new DataView(buf.buffer,buf.byteOffset,buf.byteLength);if(dv.getUint32(0,true)!==0x534e5250)throw new Error('姫のファイルの印が違います');const jl=dv.getUint32(4,true),h=this.h=JSON.parse(new TextDecoder().decode(buf.subarray(8,8+jl)));const base=8+jl;const get=(k,T)=>{const[o,l]=h.buf[k];return new T(buf.slice(base+o,base+o+l).buffer);};
    this.n=h.n;this.pos=get('pos',Float32Array);this.cur=this.pos.slice();this.bones=h.bones;this.nb=h.bones.length;this.name={};h.bones.forEach((b,i)=>this.name[b.name]=i);
    this.mo={};this.mw={};let hi=0;for(const m in h.morph){this.mo[m]={i:get('mi_'+m,Uint32Array),d:get('md_'+m,Float32Array),ni:get('ni_'+m,Uint32Array),nd:get('nd_'+m,Int8Array)};this.mw[m]=0;for(const i of this.mo[m].i)hi=Math.max(hi,i+1);}this.mHi=hi;this.mPrev='';
    this.p=E.prog(PVS,PFS);this.pf=E.prog(PVS,PFS.replace('es\n','es\n#define FLAT\n'));this.pd=E.prog(PVS,DFS);const v=this.v=g.createVertexArray();g.bindVertexArray(v);const at=(l,k,T,n,t,norm,int)=>{const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,get(k,T),g.STATIC_DRAW);g.enableVertexAttribArray(l);if(int)g.vertexAttribIPointer(l,n,t,0,0);else g.vertexAttribPointer(l,n,t,norm,0,0);return b;};
    this.pb=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.pb);g.bufferData(g.ARRAY_BUFFER,this.cur,g.DYNAMIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,3,g.FLOAT,false,0,0);this.n0=get('nrm',Int8Array);this.nc=this.n0.slice();this.nb0=at(1,'nrm',Int8Array,4,g.BYTE,true);at(2,'tan',Int8Array,4,g.BYTE,true);at(3,'uv',Float32Array,2,g.FLOAT,false);at(4,'col',Uint8Array,4,g.UNSIGNED_BYTE,true);at(5,'jnt',Uint8Array,4,g.UNSIGNED_BYTE,false,true);at(6,'wgt',Uint8Array,4,g.UNSIGNED_BYTE,true);at(7,'mat',Uint8Array,1,g.UNSIGNED_BYTE,false,true);at(8,'pos',Float32Array,3,g.FLOAT,false);
    const ix=get('idx',Uint32Array);const b=g.createBuffer();g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,b);g.bufferData(g.ELEMENT_ARRAY_BUFFER,ix,g.STATIC_DRAW);this.ni=ix.length;g.bindVertexArray(null);
    this.B=new Float32Array(this.nb*12);this.bt=E.tex2(3,this.nb,g.RGBA32F,g.RGBA,g.FLOAT,this.B,g.NEAREST);
    // 日差しの影：姫のまわり 2.6 m だけを写す
    const Z=this.sz=1024,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.DEPTH_COMPONENT24,Z,Z,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_FUNC,g.LEQUAL);E.filt(g.TEXTURE_2D,g.LINEAR,g.LINEAR,g.CLAMP_TO_EDGE);const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,t,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);this.shadow={t,f,M:new Float32Array(16)};
    this.root=[0,0,0];this.look=[0,0,1];this.blush=0;this.visible=true;}
  // 骨の行列（3 行 × 4 列、世界座標）を受け取る
  setBones(m){this.B.set(m);const g=this.g;g.bindTexture(g.TEXTURE_2D,this.bt);g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.texSubImage2D(g.TEXTURE_2D,0,0,0,3,this.nb,g.RGBA,g.FLOAT,this.B);}
  morph(){let k='';for(const m in this.mw)k+=Math.round(this.mw[m]*400)+',';if(k===this.mPrev)return;this.mPrev=k;const c=this.cur;c.set(this.pos.subarray(0,this.mHi*3));for(const m in this.mw){const w=this.mw[m];if(Math.abs(w)<.002)continue;const{i,d}=this.mo[m];for(let q=0,l=i.length;q<l;q++){const a=i[q]*3,b=q*3;c[a]+=d[b]*w;c[a+1]+=d[b+1]*w;c[a+2]+=d[b+2]*w;}}
    const g=this.g;g.bindBuffer(g.ARRAY_BUFFER,this.pb);g.bufferSubData(g.ARRAY_BUFFER,0,c,0,this.mHi*3);
    const n=this.nc;let hi=0;n.set(this.n0);for(const m in this.mw){const w=Math.min(1,this.mw[m]);if(w<.02)continue;const{ni,nd}=this.mo[m];for(let q=0,l=ni.length;q<l;q++){const a=ni[q]*4,b=q*3;for(let k=0;k<3;k++)n[a+k]=Math.max(-127,Math.min(127,n[a+k]+nd[b+k]*w));}if(ni.length)hi=Math.max(hi,ni[ni.length-1]+1);}this.nHi=Math.max(hi,this.nHi||0);if(this.nHi){g.bindBuffer(g.ARRAY_BUFFER,this.nb0);g.bufferSubData(g.ARRAY_BUFFER,0,n,0,this.nHi*4);}}
  geo(p,c,flip){const g=this.g,u=p.u,E=this.E;g.useProgram(p.p);E.bindT(u,'BONE',this.bt,7);g.uniform1f(u.flipY,flip||1);if(c.VP4)g.uniformMatrix4fv(u.VP4,false,c.VP4);g.bindVertexArray(this.v);g.drawElements(g.TRIANGLES,this.ni,g.UNSIGNED_INT,0);}
  shade(c,flip,simple){const g=this.g,E=this.E,P=simple?this.pf:this.p,u=E.common(P,c);E.bindT(u,'SHD',this.shadow.t,5);for(let i=0;i<4;i++)E.bindT(u,'PB'+i,E.prb[i],1+i,g.TEXTURE_3D);g.uniform3fv(u.pLo,E.pLo);g.uniform3fv(u.pHi,E.pHi);g.uniformMatrix4fv(u.SM,false,this.shadow.M);const f=this.h.face;g.uniform3fv(u.eyeL,f.eyeL);g.uniform3fv(u.eyeR,f.eyeR);g.uniform3fv(u.lipP,f.lip.slice(0,3));g.uniform4f(u.look,...this.look,0);if(u.pxK)g.uniform1f(u.pxK,2/(c.fy*c.H));g.uniform1f(u.blushK,this.blush);{const V=c.V,z=[V[2],V[6],V[10]],x=[V[0],V[4],V[8]];const d=[z[0]*.8+x[0]*.35,.55,z[2]*.8+x[2]*.35],l=Math.hypot(...d);g.uniform3f(u.fillD,d[0]/l,d[1]/l,d[2]/l);const k=E.o.fill===undefined?.30:E.o.fill;g.uniform3f(u.fillC,k*1.0,k*1.01,k*1.06);}if(u.simple)g.uniform1f(u.simple,simple?1:0);
    this.geo(P,{VP4:M4.mul(M4.proj(c),c.V)},flip);}
  prepare(E,c){const g=this.g;this.morph();if(!this.visible)return;
    // 影
    const ce=[this.root[0],.85,this.root[2]],z=SUN,x=[z[2],0,-z[0]],l=Math.hypot(...x);x[0]/=l;x[2]/=l;const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]],R=1.15,D=3.2,dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    const M=new Float32Array([x[0]/R,y[0]/R,-z[0]/D,0,x[1]/R,y[1]/R,-z[1]/D,0,x[2]/R,y[2]/R,-z[2]/D,0,-dt(x,ce)/R,-dt(y,ce)/R,dt(z,ce)/D,1]);this.shadow.M=M;g.bindFramebuffer(g.FRAMEBUFFER,this.shadow.f);g.viewport(0,0,this.sz,this.sz);g.enable(g.DEPTH_TEST);g.depthMask(true);g.depthFunc(g.LEQUAL);g.disable(g.BLEND);g.clearDepth(1);g.clear(g.DEPTH_BUFFER_BIT);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(1.5,3);g.useProgram(this.pd.p);g.uniform1f(this.pd.u.cutA,1);this.geo(this.pd,{VP4:M});if(this.extraShadow)this.extraShadow(M);g.disable(g.POLYGON_OFFSET_FILL);
    // 本人：4 倍の標本で別の面へ
    const V=c.V,d=-(V[2]*this.root[0]+V[6]*1+V[10]*this.root[2]+V[14]);this.depth=d;g.bindFramebuffer(g.FRAMEBUFFER,E.ms.f);g.viewport(0,0,E.W,E.H);g.clearColor(0,0,0,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);if(d<-.8)return;g.enable(g.SAMPLE_ALPHA_TO_COVERAGE);g.enable(g.BLEND);g.blendFuncSeparate(g.ONE,g.ZERO,g.ZERO,g.ZERO);this.shade(c);g.disable(g.SAMPLE_ALPHA_TO_COVERAGE);
    g.bindFramebuffer(g.READ_FRAMEBUFFER,E.ms.f);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,E.pr.f);g.blitFramebuffer(0,0,E.W,E.H,0,0,E.W,E.H,g.COLOR_BUFFER_BIT,g.NEAREST);}
  mirror(E,m){if(!this.visible)return;const g=this.g;g.disable(g.BLEND);g.enable(g.DEPTH_TEST);g.depthMask(true);g.depthFunc(g.LEQUAL);this.shade(m,1,true);}
  layer(E,c){this.near(E,c);}
  near(E,c){if(!this.visible||this.depth<-.8)return;const g=this.g;g.disable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFunc(g.ONE,g.SRC_ALPHA);const p=E.p.cp;g.useProgram(p.p);E.bindT(p.u,'S',E.pr.t,0);g.bindVertexArray(E.qv);g.drawArrays(g.TRIANGLE_STRIP,0,4);
    g.enable(g.DEPTH_TEST);g.depthMask(true);g.depthFunc(g.LEQUAL);g.disable(g.BLEND);g.colorMask(false,false,false,false);g.useProgram(this.pd.p);g.uniform1f(this.pd.u.cutA,1);this.geo(this.pd,{VP4:M4.mul(M4.proj(c),c.V)});g.colorMask(true,true,true,true);g.depthMask(false);}
}
