// スペクトラル・パストレーサー + 波長別光子マップ + 霧の光線トレース
#include "bsdf.h"
#include <chrono>
WL W; JH gJH; Scene S; int gThreads=4; thread_local Rng tlRng;
static WLSampler gWS;
struct Opt{std::string scene="scene/scene.txt",cam="main",out="out/a.raw",mode="spectral";int w=0,h=0,spp=64,x0=0,y0=0,x1=0,y1=0,maxd=14;float clampI=20,clampS=400;int nsun=200000,ncan=0;float rA=0.004f,rB=0.07f;int seed=0;float scale=1;int spf=1;bool noDisp=false;}O;
struct CamF{V3 p,r,u,f;float tx,ty,lens,focus;int w,h;}CF;
struct Photon{V3 p,d;float phi;int lane;};
struct PMap{ std::vector<Photon> ph; std::vector<uint32_t> start; float cell=1,r=1; uint32_t mask=0; V3 pad;
  static uint32_t hc(int x,int y,int z){return hash32((uint32_t)x*73856093u^(uint32_t)y*19349663u^(uint32_t)z*83492791u);}
  void build(std::vector<std::vector<Photon>>&in,float rad){r=rad;cell=2*rad;size_t n=0;for(auto&v:in)n+=v.size();uint32_t H=1;while(H<n*2+16)H<<=1;mask=H-1;start.assign(H+1,0);std::vector<uint32_t> key(n);std::vector<Photon> all;all.reserve(n);for(auto&v:in){all.insert(all.end(),v.begin(),v.end());v.clear();}
    for(size_t i=0;i<n;i++){V3 q=all[i].p*(1/cell);key[i]=hc((int)floorf(q.x),(int)floorf(q.y),(int)floorf(q.z))&mask;start[key[i]+1]++;}for(uint32_t i=0;i<H;i++)start[i+1]+=start[i];std::vector<uint32_t> c(start.begin(),start.end()-1);ph.resize(n);for(size_t i=0;i<n;i++)ph[c[key[i]]++]=all[i];}
  template<class F> void query(V3 p,F f)const{ if(ph.empty())return; int a[3],b[3];for(int i=0;i<3;i++){a[i]=(int)floorf((p[i]-r)/cell);b[i]=(int)floorf((p[i]+r)/cell);}uint32_t seen[8];int ns=0;for(int z=a[2];z<=b[2];z++)for(int y=a[1];y<=b[1];y++)for(int x=a[0];x<=b[0];x++){uint32_t k=hc(x,y,z)&mask;bool dup=false;for(int i=0;i<ns;i++)dup|=seen[i]==k;if(dup)continue;if(ns<8)seen[ns++]=k;for(uint32_t i=start[k];i<start[k+1];i++){V3 q=ph[i].p-p;float d2=dot(q,q);if(d2<r*r)f(ph[i],q,d2);}}}
};
static PMap mapA,mapB;
struct Buf{int w,h;std::vector<float> d;void init(int W_,int H_){w=W_;h=H_;d.assign(3ull*w*h,0);}void add(int x,int y,V3 c){float*p=&d[3ull*(y*w+x)];for(int i=0;i<3;i++){auto*a=(std::atomic<float>*)(p+i);float o=a->load(std::memory_order_relaxed);while(!a->compare_exchange_weak(o,o+c[i],std::memory_order_relaxed));}}};
static Buf bMain,bCaus,bHaze,bAlb,bNrm,bM2;
struct Aov{V3 alb{0,0,0},nrm{0,0,0};bool set=false;float depth=0;};
static inline f8 laneMask(){f8 r=F8(0);for(int i=0;i<W.n;i++)r[i]=1;return r;}
// ---- 表面 ----
// 肌の肌理: 空間の値ノイズの勾配で法線を揺らす(約1.3mm と 0.5mm の二段)。表面反射にだけ効く
static V3 noiseGrad(V3 p,float f){p=p*f;int xi=(int)floorf(p.x),yi=(int)floorf(p.y),zi=(int)floorf(p.z);float x=p.x-xi,y=p.y-yi,z=p.z-zi;float c[8];for(int k=0;k<8;k++)c[k]=(hash32((uint32_t)(xi+(k&1))*73856093u^(uint32_t)(yi+((k>>1)&1))*19349663u^(uint32_t)(zi+(k>>2))*83492791u)&0xffff)/32767.5f-1;
  auto s=[](float t){return t*t*(3-2*t);};auto ds=[](float t){return 6*t*(1-t);};float u=s(x),v=s(y),w=s(z);float a00=c[0]+(c[1]-c[0])*u,a10=c[2]+(c[3]-c[2])*u,a01=c[4]+(c[5]-c[4])*u,a11=c[6]+(c[7]-c[6])*u,b0=a00+(a10-a00)*v,b1=a01+(a11-a01)*v;
  float gx=(((c[1]-c[0])*(1-v)+(c[3]-c[2])*v)*(1-w)+((c[5]-c[4])*(1-v)+(c[7]-c[6])*v)*w)*ds(x),gy=((a10-a00)*(1-w)+(a11-a01)*w)*ds(y),gz=(b1-b0)*ds(z);return {gx,gy,gz};}
static void makeSurf(const Isect&is,Surf&s,V3&rgb){const Geom&g=S.geo[is.g];const Mat&m=S.mats[g.mat];s.m=&m;s.type=m.type;s.p=is.p;V3 wo=-is.d;V3 ng=is.ng,ns=is.ns;if(dot(ng,wo)<0)ng=-ng;if(dot(ns,ng)<0)ns=-ns;s.ng=ng;V3 tan{0,0,0};
  if(g.hasUV&&(m.bump>=0||m.ry!=m.rough||m.weave)){int a0=g.I[is.prim*3],a1=g.I[is.prim*3+1],a2=g.I[is.prim*3+2];V3 e1=g.P[a1]-g.P[a0],e2=g.P[a2]-g.P[a0];float du1=g.UV[a1*2]-g.UV[a0*2],dv1=g.UV[a1*2+1]-g.UV[a0*2+1],du2=g.UV[a2*2]-g.UV[a0*2],dv2=g.UV[a2*2+1]-g.UV[a0*2+1];float det=du1*dv2-dv1*du2;if(fabsf(det)>1e-14f){V3 Pu=(e1*dv2-e2*dv1)*(1/det),Pv=(e2*du1-e1*du2)*(1/det);tan=Pu;
      if(m.bump>=0){const Img&b=S.imgs[m.bump];float eu=0.7f/b.w,ev=0.7f/b.h;float h0=b.f(is.uv[0],is.uv[1]);float hu=(b.f(is.uv[0]+eu,is.uv[1])-h0)/eu*m.bumpH,hv=(b.f(is.uv[0],is.uv[1]+ev)-h0)/ev*m.bumpH;V3 a=Pu+ns*hu,bb=Pv+ns*hv;V3 n=norm(cross(a,bb));if(dot(n,ns)<0)n=-n;ns=n;}
      if(m.weave){float su=is.uv[0]*m.weaveScale,sv=is.uv[1]*m.weaveScale;float th=su-floorf(su);uint32_t id=hash32((uint32_t)(int)floorf(su)*7919u+(uint32_t)(int)floorf(sv*0.11f+(hash32((uint32_t)(int)floorf(su))&1023)*0.001f*1.f));float jit=((id>>8)&0xffff)/65535.f-0.5f;V3 T=norm(Pu);ns=norm(ns+T*((th-0.5f)*0.35f+jit*0.10f)+norm(Pv)*(jit*0.05f));}
  }}
  if(m.pore>0){V3 q=noiseGrad(is.p,780.f)*0.6f+noiseGrad(is.p+V3{3.1f,1.7f,5.3f},2000.f)*0.4f;q=q-ns*dot(q,ns);ns=norm(ns-q*m.pore);}
  if(dot(ns,wo)<0.02f){ns=norm(ns+wo*(0.02f-dot(ns,wo)+0.02f));} s.fr=dot(tan,tan)>0?Frame(ns,tan):Frame(ns);s.wo=s.fr.to(wo);s.wo.z=std::max(s.wo.z,1e-3f);
  rgb=m.rgb;s.base=m.sBase;if(m.tex>=0){rgb=S.imgs[m.tex].at(is.uv[0],is.uv[1]);if(m.vcol)rgb=rgb*is.col;s.base=reflSpec(rgb);}else if(m.vcol){rgb=m.rgb*is.col;s.base=reflSpec(rgb);}
  s.spec=m.sSpec;s.sheen=m.sSheen;s.trans=m.sTrans;float r=m.rough,ry=m.ry;if(m.rtex>=0){float k=S.imgs[m.rtex].f(is.uv[0],is.uv[1]);r*=k;ry*=k;}if(m.type==M_SKIN&&m.vcol){r*=is.col.z;ry*=is.col.z;}s.ax=std::max(0.001f,r*r);s.ay=std::max(0.001f,ry*ry);s.F0=m.f0;
  if(m.type==M_COND)rgb=V3{havg(frCond(1.f,m.cN,m.cK))*8/W.n*0.9f,0.8f,0.6f};}
// ---- 直接光 (RIS + MIS) ----
template<class E> static f8 direct(V3 p,V3 ng,bool hair,float eps,Rng&rng,Sampler&sp,int M,E eval){ if(S.lights.empty())return F8(0); float wsum=0,cw=0;f8 cf=F8(0);V3 cp{};float u0,v0;sp.get2(u0,v0);
  for(int i=0;i<M;i++){float u=i==0?u0:rng.f(),a=i==0?v0:rng.f(),b=rng.f();u=(u+i)/M;int lo=0,hi=(int)S.lights.size();float x=u*S.lsum;while(hi-lo>1){int m=(lo+hi)/2;if(S.lcdf[m]<=x)lo=m;else hi=m;}const TriLight&l=S.lights[lo];float sa=std::sqrt(a);float b0=1-sa,b1=b*sa;V3 q=l.a+l.e1*b0+l.e2*b1;V3 d=q-p;float r2=dot(d,d);float r=std::sqrt(r2);d=d*(1/r);float cl=-dot(l.n,d);if(cl<=1e-4f||r<1e-5f)continue;float pA=(l.lumi/S.lsum)/l.area;float pw=pA*r2/cl;float pb=0;f8 f=eval(d,pb);float hm=hmaxv(f);if(!(hm>0))continue;const Geom&g=S.geo[l.g];const Mat&m=S.mats[g.mat];float c=1;if(g.hasC){c=g.C[g.I[l.t*3]].x*(1-b0-b1)+g.C[g.I[l.t*3+1]].x*b0+g.C[g.I[l.t*3+2]].x*b1;}
    float wm=pw*pw/(pw*pw+pb*pb);f8 C=f*m.emit*(c*wm);float t=havg(C);float w=t/pw;wsum+=w;if(rng.f()*wsum<w){cp=q+l.n*1e-5f;cw=t;cf=C;}}
  if(wsum<=0||cw<=0)return F8(0);V3 d=norm(cp-p);V3 o=hair?p+d*eps:offs(p,dot(d,ng)>0?ng:-ng);if(occluded(o,cp))return F8(0);return cf*(wsum/(M*cw));}
// ---- 光子集計 ----
static f8 gather(const PMap&mp,const Surf&s,bool isA,bool lambertExit){f8 E=F8(0),R=F8(0);float k=1/(PI*mp.r*mp.r);bool full=!lambertExit&&s.type!=M_SKIN&&s.type!=M_SSS&&(s.type==M_COND||s.m->sheen>0||s.m->trans>0||isA);
  mp.query(s.p,[&](const Photon&q,V3 dp,float d2){if(fabsf(dot(dp,s.ng))>mp.r*0.35f)return;V3 wi=s.fr.to(-q.d);float side=dot(q.d,s.ng);if(full){if(side>0&&s.m->trans<=0)return;f8 f=evalF(s,wi,!isA);R[q.lane]+=f[q.lane]*q.phi;}else{if(side>=0)return;E[q.lane]+=q.phi;}});
  if(lambertExit)return E*(k*INVPI);if(full)return R*k;return E*s.base*(k*INVPI);}
// ---- 媒質ランダムウォーク(皮膚・蝋) ----
struct SssP{f8 mus,mua;f8 epi;};
static void sssParams(const Mat&m,V3 col,bool vc,const f8&base,SssP&q){ if(m.type==M_SKIN){float mel=vc?col.x:m.mel,bl=vc?col.y:m.blood;q.mus=m.mus;q.mua=m.muBase+(m.muO*m.sat+m.muD*(1-m.sat))*bl;q.epi=exp8(m.muMel*(-mel*m.epi*2.f));}
  else{f8 A=vmin(base,F8(0.995f));f8 a=1.f-exp8(-5.09406f*A+2.61188f*A*A-4.31805f*A*A*A);float st=1/m.mfp;q.mus=a*st;q.mua=(1.f-a)*st;q.epi=F8(1);}for(int l=W.n;l<8;l++){q.mus[l]=1;q.mua[l]=1;}}
static bool sssWalk(const Mat&m,V3 p,V3 n,const SssP&q,f8&beta,int lane,Rng&r,Isect&ex){unsigned mask=m.type==M_SKIN?MASK_SKIN:MASK_WAX;f8 st=q.mus+q.mua;f8 wl=F8(0);if(lane>=0)wl[lane]=1;else for(int i=0;i<W.n;i++)wl[i]=1.f/W.n;Frame fr(-n);V3 d=fr.from(cosHemi(r.f(),r.f()));p=offs(p,-n);
  for(int i=0;i<400;i++){int c=lane>=0?lane:std::min(W.n-1,(int)(r.f()*W.n));float t=-std::log(1-r.f())/st[c];bool h=trace(p,d,0,t,mask,ex);
    if(h){f8 T=exp8(st*(-ex.t));float pd=hsum(T*wl);beta*=T*(1/pd);if(dot(d,ex.ng)<0){p=ex.p+d*2e-5f;continue;}return true;}
    f8 T=exp8(st*(-t));float pd=hsum(T*st*wl);beta*=T*q.mus*(1/pd);p=p+d*t;d=uniSphere(r.f(),r.f());
    if(i>24){float a=hmaxv(beta*wl)*(lane>=0?1:W.n);float k=std::min(1.f,a);if(k<0.5f){if(r.f()>k*2)return false;beta*=F8(1/(k*2));}}}
  return false;}
// ---- 境界面 ----
static inline bool refr(V3 d,V3 n,float eta,V3&t){float ci=-dot(d,n),s2=(1-ci*ci)/(eta*eta);if(s2>=1)return false;t=norm(d*(1/eta)+n*(ci/eta-std::sqrt(1-s2)));return true;}
static inline void addC(f8&L,f8 c,float lim){float m=havg(c);if(!(m<1e30f))return;if(m>lim)c*=F8(lim/m);L+=c;}
static void radiance(V3 o,V3 d,Sampler&sp,f8&L,f8&Lc,Aov&av){ f8 beta=laneMask();int lane=-1;const Mat*med=nullptr;bool spec=true,diffused=false,gOK=true;float pdfB=0;V3 prevP=o;int lastC=-1;float tmin=0;Rng&rng=sp.rng;int ndelta=0,nb=0;float dist=0;
  for(int depth=0;depth<64&&nb<O.maxd;depth++){ Isect is;bool h=trace(o,d,tmin,1e9f,~0u,is);
    // 太陽を鏡面経路だけで直視する煌めき(L S+ E)
    if(gOK&&spec&&ndelta>0)for(auto&a:S.aps)if(a.glintCone>0){V3 n=norm(cross(a.u,a.v));float dn=dot(d,n);if(fabsf(dn)<1e-6f)continue;float t=dot(a.c-o,n)/dn;if(t<=0||(h&&t>is.t+0.05f))continue;V3 q=o+d*t-a.c;if(fabsf(dot(q,a.u))>dot(a.u,a.u)||fabsf(dot(q,a.v))>dot(a.v,a.v))continue;float c=dot(d,-S.sunDir);if(c<std::cos(a.glintCone))continue;f8 Ls=emitSpec(a.spd)*(a.E/(PI*sqr(std::sin(a.glintCone))));if(med)Ls*=exp8(med->sigA*(-t));addC(L,beta*Ls,O.clampS);}
    if(!h)break;dist+=is.t;tmin=0;const Geom&g=S.geo[is.g];const Mat&m=S.mats[g.mat];if(med)beta*=exp8(med->sigA*(-is.t));
    if(m.type==M_EMIT){if(dot(is.ng,d)<0){f8 Le=m.emit*is.col.x;if(!av.set){av.set=true;av.alb={1,1,1};av.nrm=is.ns;av.depth=dist;}
        if(spec&&!diffused)addC(L,beta*Le,O.clampS);else if(spec){if(!(m.photon&&lastC>=0))addC(L,beta*Le,O.clampI);}
        else{auto it=S.tl.find({is.g,is.prim});float w=1;if(it!=S.tl.end()){const TriLight&l=S.lights[it->second];V3 dd=is.p-prevP;float pl=(l.lumi/S.lsum)/l.area*dot(dd,dd)/std::max(1e-6f,-dot(l.n,d));w=pdfB*pdfB/(pdfB*pdfB+pl*pl);}addC(L,beta*Le*w,diffused?O.clampI:O.clampS);}}break;}
    // ---- デルタ界面 ----
    if(m.type==M_DIEL||m.type==M_FILMW){bool enter=dot(d,is.ng)<0;V3 n=enter?is.ns:-is.ns;float ci=-dot(d,n);if(ci<=1e-4f){n=enter?is.ng:-is.ng;ci=std::max(1e-4f,-dot(d,n));}
      f8 F=F8(0),et=F8(1);bool disp=m.nT!=nullptr&&m.type==M_DIEL&&!O.noDisp;for(int l=0;l<W.n;l++){float e=m.eta[disp?l:W.n/2];et[l]=enter?e:1/e;}
      if(m.type==M_FILMW&&enter){for(int l=0;l<W.n;l++)F[l]=airy(ci,W.lam[l],1,m.nF[l],m.eta[l],is.col.x);}else for(int l=0;l<W.n;l++)F[l]=frDiel(ci,et[l]);
      if(!av.set){av.set=true;av.alb={1,1,1};av.nrm=is.ns;av.depth=dist;}
      float Fa=lane>=0?F[lane]:hsum(F)/W.n;float pr=Fa;if(ndelta==0&&Fa<0.999f)pr=clampf(Fa,0.2f,0.8f);ndelta++;
      if(rng.f()<pr){beta*=F*(1/pr);d=norm(d+n*(2*ci));o=offs(is.p,dot(d,is.ng)>0?is.ng:-is.ng);spec=true;if(m.caster>=0)lastC=m.caster;else if(enter)lastC=-1;}
      else{int c=lane;if(c<0&&disp){c=std::min(W.n-1,(int)(rng.f()*W.n));lane=c;f8 b=F8(0);b[c]=beta[c]*W.n;beta=b;}beta*=(1.f-F)*(1/(1-pr));V3 t;if(!refr(d,n,et[c>=0?c:0],t))break;d=t;o=offs(is.p,dot(d,is.ng)>0?is.ng:-is.ng);med=enter?&m:nullptr;if(!m.clearShadow){spec=true;if(m.caster>=0)lastC=m.caster;}}
      if(depth>30&&rng.f()>0.8f)break;else if(depth>30)beta*=F8(1.25f);continue;}
    if(m.type==M_SHELL){float ci=std::max(1e-3f,fabsf(dot(d,is.ns)));f8 R=F8(0);for(int l=0;l<W.n;l++)R[l]=airy(ci,W.lam[l],1,m.nF[l],1,is.col.x);float ra=lane>=0?R[lane]:hsum(R)/W.n;float pr=diffused?clampf(ra,0.02f,0.98f):clampf(ra*2,0.25f,0.9f);
      if(rng.f()<pr){beta*=R*(1/pr);V3 n=dot(d,is.ns)<0?is.ns:-is.ns;d=norm(d+n*(2*ci));V3 gg=dot(d,is.ng)>0?is.ng:-is.ng;o=offs(is.p,gg);spec=true;lastC=-1;ndelta++;}else{beta*=(1.f-R)*(1/(1-pr));o=offs(is.p,dot(d,is.ng)>0?is.ng:-is.ng);}
      if(depth>24)break;continue;}
    if(m.type==M_COND&&m.rough<0.03f){V3 n=dot(d,is.ns)<0?is.ns:-is.ns;float ci=std::max(1e-3f,-dot(d,n));beta*=frCond(ci,m.cN,m.cK)*m.sSpec;d=norm(d+n*(2*ci));o=offs(is.p,dot(d,is.ng)>0?is.ng:-is.ng);spec=true;ndelta++;lastC=m.caster>=0?m.caster:-1;if(depth>30)break;continue;}
    // ---- 非デルタ ----
    nb++;
    if(m.type==M_HAIR){V3 cp,ct;float cr;curvePos(g,is.prim,is.u,cp,ct,cr);ct=norm(ct);V3 wo=-d;V3 zz=wo-ct*dot(wo,ct);if(dot(zz,zz)<1e-10f)break;zz=norm(zz);Frame fr;fr.s=ct;fr.n=zz;fr.t=cross(zz,ct);uint32_t sid=g.SID[is.prim];float r1=(hash32(sid*31+7)>>8)/16777216.f,r2=(hash32(sid*57+11)>>8)/16777216.f;float tt=g.T[g.S[is.prim]+1];
      float var=std::exp((r1-0.5f)*2*m.hvar);float e=m.eum*var*(1.12f-0.35f*tt),ph=m.phe*(1+0.6f*(r2-0.5f));f8 sa=(m.hE*(0.697f*e)+m.hP*(0.4f*ph));HairE he;he.init(fr.to(wo),is.v,sa,m.bm,m.bn,m.hairAlpha);
      if(!av.set){av.set=true;{float q=clampf(0.62f/(0.35f+e*1.6f)*(0.80f+0.40f*r2),0.08f,1.f);av.alb=V3{0.62f,0.45f,0.30f}*q;}av.nrm=zz;av.depth=dist;}
      auto ev=[&](V3 w,float&p){return he.eval(fr.to(w),p);};f8 D=direct(is.p,zz,true,cr*2.2f,rng,sp,2,ev);addC(L,beta*D,diffused?O.clampI:O.clampS);
      float u,v,a,b;sp.get2(u,v);sp.get2(a,b);V3 wl=he.sample(u,v,a,b);float p;f8 f=he.eval(wl,p);if(!(p>1e-7f))break;beta*=f*(1/p);prevP=is.p;pdfB=p;d=fr.from(wl);o=is.p;tmin=cr*2.2f;spec=false;diffused=true;gOK=false;}
    else{ Surf s;V3 rgb;makeSurf(is,s,rgb);bool sss=m.type==M_SKIN||m.type==M_SSS;
      if(!av.set){av.set=true;av.alb=m.type==M_SKIN?V3{0.80f,0.58f,0.48f}*std::exp(-5.f*(std::max(0.f,is.col.y-0.015f))):rgb;av.nrm=s.fr.n;av.depth=dist;}
      if(sss)s.base=F8(0); // 表面反射のみ
      auto ev=[&](V3 w,float&p){V3 l=s.fr.to(w);if(dot(w,s.ng)*l.z<=0){p=0;return F8(0);}p=pdfF(s,l);return evalF(s,l)*fabsf(l.z);};
      if(!sss||s.F0>0){f8 D=direct(s.p,s.ng,false,0,rng,sp,4,ev);addC(L,beta*D,diffused?O.clampI:O.clampS);}
      if(gOK){if(!sss)addC(Lc,beta*gather(mapA,s,true,false),O.clampS);if(!sss)addC(L,beta*gather(mapB,s,false,false),O.clampS);}
      float u,v,ul=sp.get1();sp.get2(u,v);
      if(sss){float ps=clampf(s.F0+(1-s.F0)*schlick(s.wo.z),0.08f,0.9f)*(diffused?0.6f:1.f);
        if(ul<ps){V3 hh=vndf(s.wo,s.ax,s.ay,u,v);V3 wi=hh*(2*dot(s.wo,hh))-s.wo;if(wi.z<=0)break;float pdf=ggxPdf(s.wo,hh,s.ax,s.ay);f8 f=evalF(s,wi);if(!(pdf>1e-8f))break;beta*=f*(wi.z/(pdf*ps));prevP=s.p;pdfB=pdf;d=s.fr.from(wi);if(dot(d,s.ng)<=0)break;o=offs(s.p,s.ng);spec=false;if(!s.glossy()){diffused=true;gOK=false;}}
        else{beta*=F8((1-(s.F0+(1-s.F0)*schlick(s.wo.z)))/(1-ps));SssP q;bool vc=g.hasC&&m.vcol;f8 bs=m.sBase;if(m.type==M_SSS&&(m.tex>=0||m.vcol))bs=reflSpec(rgb);sssParams(m,is.col,vc,bs,q);if(m.type==M_SKIN&&m.tex>=0){float k=S.imgs[m.tex].f(is.uv[0],is.uv[1]);q.epi=exp8(m.muMel*(-(vc?is.col.x:m.mel)*m.epi*2.f*k));}beta*=q.epi;Isect ex;
          if(!sssWalk(m,s.p,s.ng,q,beta,lane,rng,ex))break;if(m.type==M_SKIN){SssP q2;sssParams(m,ex.col,S.geo[ex.g].hasC&&m.vcol,bs,q2);beta*=q2.epi;}
          Surf e;V3 r2;ex.d=-ex.ng;if(ex.ng.x!=ex.ng.x)break;makeSurf(ex,e,r2);e.fr=Frame(ex.ns);e.ng=ex.ng;auto el=[&](V3 w,float&p){float c=dot(w,ex.ns);if(c<=0||dot(w,ex.ng)<=0){p=0;return F8(0);}p=c*INVPI;return F8(c*INVPI*(1-0.028f-0.972f*schlick(c)));};
          f8 D=direct(e.p,ex.ng,false,0,rng,sp,4,el);addC(L,beta*D,diffused?O.clampI:O.clampS);if(gOK){addC(Lc,beta*gather(mapA,e,true,true),O.clampS);addC(L,beta*gather(mapB,e,false,true),O.clampS);}
          float a,b;sp.get2(a,b);V3 wl=cosHemi(a,b);d=e.fr.from(wl);if(dot(d,ex.ng)<=0)break;pdfB=wl.z*INVPI;prevP=ex.p;o=offs(ex.p,ex.ng);spec=false;diffused=true;gOK=false;}}
      else{V3 wi;float pdf;f8 f;bool diff;if(!sampleF(s,ul,u,v,wi,pdf,f,diff))break;d=s.fr.from(wi);float sd=dot(d,s.ng);if(sd*wi.z<=0)break;beta*=f*(fabsf(wi.z)/pdf);prevP=s.p;pdfB=pdf;o=offs(s.p,sd>0?s.ng:-s.ng);spec=false;if(diff){diffused=true;gOK=false;}}
    }
    if(nb>=3){float q=std::min(0.95f,havg(beta)*1.3f*8/W.n);if(m.type==M_HAIR)q=std::max(q,0.5f);if(!(q>0.01f))break;if(rng.f()>q)break;beta*=F8(1/q);}
  }}
// ---- カメラへの接続(霧・髪に当たった光子) ----
static inline void splat(V3 P,V3 wiTravel,float phiTimes,int lane,bool haze,Rng&r,f8 fval){ float a=2*PI*r.f(),q=CF.lens*std::sqrt(r.f());V3 Ls=CF.p+CF.r*(q*std::cos(a))+CF.u*(q*std::sin(a));V3 D=P-Ls;float z=dot(D,CF.f);if(z<0.02f)return;float R=len(D);V3 Q=Ls+D*(CF.focus/z);V3 c=Q-CF.p;float x=dot(c,CF.r)/(CF.focus*CF.tx),y=dot(c,CF.u)/(CF.focus*CF.ty);if(fabsf(x)>=1||fabsf(y)>=1)return;int px=(int)((x*0.5f+0.5f)*CF.w),py=(int)((0.5f-y*0.5f)*CF.h);px=std::min(px,CF.w-1);py=std::min(py,CF.h-1);px-=O.x0;py-=O.y0;if(px<0||py<0||px>=bMain.w||py>=bMain.h)return;
  V3 dir=D*(1/R);if(occluded(P-dir*(haze?1e-4f:4e-4f),Ls))return;float Afp=4*CF.focus*CF.focus*CF.tx*CF.ty/(CF.w*(float)CF.h);V3 QL=Q-Ls;float Om=Afp*dot(dir,CF.f)/dot(QL,QL);float s=phiTimes/(R*R*Om);f8 v=F8(0);v[lane]=1;if(haze){float ct=dot(wiTravel,-dir),g=S.hazeG;s*=(1-g*g)/(4*PI*powf(std::max(1e-4f,1+g*g-2*g*ct),1.5f));v*=F8(s);}else v=v*fval*s;V3 c3=toXYZ(v);if(c3.y<1e6f)(haze?bHaze:bCaus).add(px,py,c3);}
static void photonPath(V3 o,V3 d,int lane,float phi,bool sun,int wantC,Rng&r,std::vector<Photon>&A,std::vector<Photon>&B,float hz=1){ const Mat*med=nullptr;bool diffused=false;int nd=0;bool first=true;float phi0=phi;
  for(int b=0;b<40;b++){Isect is;if(!trace(o,d,0,1e9f,~0u,is))return;const Geom&g=S.geo[is.g];const Mat&m=S.mats[g.mat];
    if(!sun&&first){if(m.type==M_SHELL){o=offs(is.p,dot(d,is.ng)>0?is.ng:-is.ng);continue;}if(m.caster!=wantC)return;}first=false;
    if(sun&&!diffused&&!med&&S.haze>0){V3 P=o+d*(is.t*r.f());splat(P,d,phi*S.haze*hz*is.t,lane,true,r,F8(1));}
    if(med)phi*=std::exp(-med->sigA[lane]*is.t);if(phi<phi0*1e-4f)return;
    if(m.type==M_EMIT)return;
    if(m.type==M_DIEL||m.type==M_FILMW){bool enter=dot(d,is.ng)<0;V3 n=enter?is.ns:-is.ns;float ci=-dot(d,n);if(ci<=1e-4f){n=enter?is.ng:-is.ng;ci=std::max(1e-4f,-dot(d,n));}float e=m.eta[O.noDisp?W.n/2:lane];e=enter?e:1/e;float F=m.type==M_FILMW&&enter?airy(ci,W.lam[lane],1,m.nF[lane],m.eta[lane],is.col.x):frDiel(ci,e);nd++;if(r.f()<F)d=norm(d+n*(2*ci));else{V3 t;if(!refr(d,n,e,t))return;d=t;med=enter?&m:nullptr;}o=offs(is.p,dot(d,is.ng)>0?is.ng:-is.ng);continue;}
    if(m.type==M_SHELL){float ci=std::max(1e-3f,fabsf(dot(d,is.ns)));float R=airy(ci,W.lam[lane],1,m.nF[lane],1,is.col.x);if(r.f()<R){V3 n=dot(d,is.ns)<0?is.ns:-is.ns;d=norm(d+n*(2*ci));}o=offs(is.p,dot(d,is.ng)>0?is.ng:-is.ng);continue;}
    if(m.type==M_COND&&m.rough<0.03f){V3 n=dot(d,is.ns)<0?is.ns:-is.ns;float ci=std::max(1e-3f,-dot(d,n));phi*=frCond(ci,m.cN,m.cK)[lane]*m.sSpec[lane];d=norm(d+n*(2*ci));o=offs(is.p,dot(d,is.ng)>0?is.ng:-is.ng);nd++;continue;}
    if(m.type==M_HAIR){ if(sun&&!diffused){V3 cp,ct;float cr;curvePos(g,is.prim,is.u,cp,ct,cr);ct=norm(ct);V3 wo=norm(CF.p-is.p);V3 zz=wo-ct*dot(wo,ct);if(dot(zz,zz)>1e-10f){zz=norm(zz);Frame fr;fr.s=ct;fr.n=zz;fr.t=cross(zz,ct);HairE he;f8 sa=m.hE*(0.697f*m.eum)+m.hP*(0.4f*m.phe);he.init(fr.to(wo),is.v,sa,m.bm,m.bn,m.hairAlpha);float p;splat(is.p,d,phi,lane,false,r,he.eval(fr.to(-d),p));}} return;}
    bool useA=!diffused;(useA?A:B).push_back({is.p,d,phi,lane});if(!sun)return;
    float al;Surf s;V3 rgb;makeSurf(is,s,rgb);if(m.type==M_SKIN)al=W.rgb?(lane==0?0.7f:lane==1?0.42f:0.3f):clampf(0.25f+(W.lam[lane]-420)*0.0018f,0.2f,0.72f);else if(m.type==M_COND)al=0.8f;else al=clampf(s.base[lane]+0.03f,0,0.96f);if(b>12||r.f()>al)return;diffused=true;
    if(m.type==M_COND){V3 h=vndf(s.wo,s.ax,s.ay,r.f(),r.f());V3 wi=h*(2*dot(s.wo,h))-s.wo;if(wi.z<=0)return;d=s.fr.from(wi);}
    else{V3 wi=cosHemi(r.f(),r.f());if(m.trans>0&&r.f()<m.trans)wi.z=-wi.z;d=s.fr.from(wi);}
    o=offs(is.p,dot(d,is.ng)>0?is.ng:-is.ng);med=nullptr;}}
static void emitPhotons(int it){ static std::vector<std::vector<Photon>> A(16),B(16);
  int tot=0;for(auto&a:S.aps)tot+=std::max(1,a.n);static std::vector<int> cs;static std::vector<float> flC;static std::vector<int> flI;if(cs.empty()&&!S.casters.empty()){for(auto&c:S.casters)cs.push_back(c.first);float s=0;for(size_t i=0;i<S.lights.size();i++)if(S.mats[S.geo[S.lights[i].g].mat].photon){s+=S.lights[i].lumi;flC.push_back(s);flI.push_back((int)i);}}
  for(size_t ai=0;ai<S.aps.size();ai++){const SunAp&a=S.aps[ai];int N=(int)((double)O.nsun*std::max(1,a.n)/tot);V3 nn=cross(a.u,a.v);float area=4*len(nn);nn=norm(nn);float cosA=fabsf(dot(nn,S.sunDir));f8 em=emitSpec(a.spd);Frame fr(S.sunDir);
    parFor(N,4096,[&](int x,int y,int t){for(int i=x;i<y;i++){Rng r;r.seed(((uint64_t)hcomb(hash32(it*131+O.seed),(uint32_t)ai*7+1)<<32)^(uint32_t)i);if(i==x)tlRng.seed(r.next());int lane=std::min(W.n-1,(int)(r.f()*W.n));float su=2*r.f()-1,sv=2*r.f()-1;if(a.shape==1&&su*su+sv*sv>1)continue;float ph=2*PI*r.f(),th=a.cone*std::sqrt(r.f());V3 d=norm(fr.from({th*std::cos(ph),th*std::sin(ph),1}));V3 o=a.c+a.u*su+a.v*sv;photonPath(o,d,lane,em[lane]*a.E*area*cosA*W.n/N,true,-1,r,A[t],B[t],a.hz);}});}
  if(O.ncan>0&&!flI.empty()&&!cs.empty())parFor(O.ncan,2048,[&](int x,int y,int t){for(int i=x;i<y;i++){Rng r;r.seed(((uint64_t)hcomb(hash32(it*977+O.seed),99)<<32)^(uint32_t)i);if(i==x)tlRng.seed(r.next());int lane=std::min(W.n-1,(int)(r.f()*W.n));float u=r.f()*flC.back();int k=(int)(std::upper_bound(flC.begin(),flC.end(),u)-flC.begin());k=std::min(k,(int)flI.size()-1);const TriLight&l=S.lights[flI[k]];float pl=l.lumi/flC.back()/l.area;float sa=std::sqrt(r.f()),b1=r.f()*sa;V3 p=l.a+l.e1*(1-sa)+l.e2*b1;int c=cs[std::min((int)cs.size()-1,(int)(r.f()*cs.size()))];Sphere sp=S.casters[c];V3 w=sp.c-p;float D=len(w);if(D<=sp.r)continue;float cm=std::sqrt(1-sqr(sp.r/D));float om=2*PI*(1-cm);float z=1-r.f()*(1-cm),sn=std::sqrt(std::max(0.f,1-z*z)),ph=2*PI*r.f();V3 d=Frame(w*(1/D)).from({sn*std::cos(ph),sn*std::sin(ph),z});float cl=dot(d,l.n);if(cl<=0)continue;const Geom&g=S.geo[l.g];const Mat&m=S.mats[g.mat];float cc=g.hasC?(g.C[g.I[l.t*3]].x+g.C[g.I[l.t*3+1]].x+g.C[g.I[l.t*3+2]].x)/3:1;float phi=m.emit[lane]*cc*cl/pl*om*cs.size()*W.n/O.ncan;photonPath(offs(p,l.n),d,lane,phi,false,c,r,A[t],B[t]);}});
  float k=powf((float)(it+1),-0.13f);mapA.build(A,O.rA*k);mapB.build(B,O.rB*powf((float)(it+1),-0.08f));}
int main(int argc,char**argv){ std::map<std::string,std::string> a;for(int i=1;i<argc;i++){std::string s=argv[i];if(s.substr(0,2)=="--"){s=s.substr(2);if(i+1<argc&&std::string(argv[i+1]).substr(0,2)!="--")a[s]=argv[++i];else a[s]="1";}}
  auto SI=[&](const char*k,int&v){if(a.count(k))v=atoi(a[k].c_str());};auto SF=[&](const char*k,float&v){if(a.count(k))v=strtof(a[k].c_str(),0);};auto SS=[&](const char*k,std::string&v){if(a.count(k))v=a[k];};
  SS("scene",O.scene);SS("cam",O.cam);SS("out",O.out);SS("mode",O.mode);SI("spp",O.spp);SF("scale",O.scale);SI("maxd",O.maxd);SF("clampi",O.clampI);SF("clamps",O.clampS);SI("nsun",O.nsun);SI("ncan",O.ncan);SF("ra",O.rA);SF("rb",O.rB);SI("seed",O.seed);SI("threads",gThreads);if(a.count("nodisp"))O.noDisp=true;
  auto T0=std::chrono::steady_clock::now();auto el=[&]{return std::chrono::duration<double>(std::chrono::steady_clock::now()-T0).count();};
  gJH.build();S.load(O.scene);S.build();fprintf(stderr,"準備 %.1fs\n",el());
  if(!S.cams.count(O.cam)){fprintf(stderr,"カメラ無し %s\n",O.cam.c_str());return 1;}Cam c=S.cams[O.cam];SI("w",c.w);SI("h",c.h);c.w=(int)(c.w*O.scale);c.h=(int)(c.h*O.scale);
  CF.p=c.p;CF.f=norm(c.at-c.p);CF.r=norm(cross(CF.f,c.up));CF.u=cross(CF.r,CF.f);CF.ty=std::tan(c.fov*PI/360);CF.tx=CF.ty*c.w/c.h;CF.lens=c.lens;CF.focus=c.focus>0?c.focus:len(c.at-c.p);CF.w=c.w;CF.h=c.h;
  O.x1=c.w;O.y1=c.h;if(a.count("crop")){auto q=nums(a["crop"]);O.x0=(int)(q[0]*c.w);O.y0=(int)(q[1]*c.h);O.x1=(int)(q[2]*c.w);O.y1=(int)(q[3]*c.h);}int w=O.x1-O.x0,h=O.y1-O.y0;for(Buf*b:{&bMain,&bCaus,&bHaze,&bAlb,&bNrm,&bM2})b->init(w,h);
  auto save=[&](int n){FILE*f=fopen(O.out.c_str(),"wb");int hd[8]={0x31574152,w,h,n,O.x0,O.y0,c.w,c.h};fwrite(hd,4,8,f);for(Buf*b:{&bMain,&bCaus,&bHaze,&bAlb,&bNrm,&bM2}){std::vector<float> t(b->d);for(auto&v:t)v/=n;fwrite(t.data(),4,t.size(),f);}fclose(f);};
  double tp=0;double lastS=0;for(int it=0;it<O.spp;it++){gWS.set(it+O.seed*7919,O.mode=="rgb");S.prepare();double t1=el();emitPhotons(it+O.seed*100003);tp+=el()-t1;
    const int TS=32;int nx=(w+TS-1)/TS,ny=(h+TS-1)/TS;parFor(nx*ny,1,[&](int x,int y,int){for(int k=x;k<y;k++){int tx=k%nx,ty=k/nx;for(int j=ty*TS;j<std::min(h,(ty+1)*TS);j++)for(int i=tx*TS;i<std::min(w,(tx+1)*TS);i++){int X=i+O.x0,Y=j+O.y0;Sampler s((uint32_t)(Y*65537+X+1),it+O.seed*65536);tlRng.seed(((uint64_t)s.px<<32)|hash32(it+1));float u,v,lu,lv;s.get2(u,v);s.get2(lu,lv);
        // Blackman-Harris 近似のフィルタ重点サンプル(テント)
        float fx=u<0.5f?std::sqrt(2*u)-1:1-std::sqrt(2-2*u),fy=v<0.5f?std::sqrt(2*v)-1:1-std::sqrt(2-2*v);float px=((X+0.5f+fx*0.75f)/c.w*2-1)*CF.tx,py=(1-(Y+0.5f+fy*0.75f)/c.h*2)*CF.ty;V3 fp=(CF.f+CF.r*px+CF.u*py)*CF.focus;V3 L0{0,0,0};if(CF.lens>0){float r=CF.lens*std::sqrt(lu),p=2*PI*lv;L0=CF.r*(r*std::cos(p))+CF.u*(r*std::sin(p));}V3 d=norm(fp-L0);
        f8 L=F8(0),Lc=F8(0);Aov av;radiance(CF.p+L0,d,s,L,Lc,av);V3 m=toXYZ(L),q=toXYZ(Lc);if(!(m.x+m.y+m.z<1e20f))m={0,0,0};if(!(q.x+q.y+q.z<1e20f))q={0,0,0};size_t o=3ull*(j*w+i);for(int z=0;z<3;z++){bMain.d[o+z]+=m[z];bCaus.d[o+z]+=q[z];bAlb.d[o+z]+=av.alb[z];bNrm.d[o+z]+=av.nrm[z];}bM2.d[o]+=m.y*m.y;bM2.d[o+1]+=av.depth;}}});
    if(it==0||it==3||(it+1)%64==0)fprintf(stderr,"%d/%d %.1fs (光子 %.1fs, A%zu B%zu)\n",it+1,O.spp,el(),tp,mapA.ph.size(),mapB.ph.size());if(el()-lastS>120){save(it+1);lastS=el();}}
  save(O.spp);fprintf(stderr,"完了 %.1fs -> %s\n",el(),O.out.c_str());return 0;}
