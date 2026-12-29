// 第2題材で足した物理: 規則構造による回折・干渉(オパール=シリカ球の格子、真珠層=アラゴナイトの積層)
// どちらも「何ナノメートルの繰り返しに、どの角度で、どの波長が合うか」を波長ごとに解く。色の表やグラデーションは使わない
#pragma once
#include <complex>
typedef std::complex<float> cf;
constexpr float OPAL_N=1.4474f, OPAL_NS=1.460f, OPAL_NV=1.411f, OPAL_D111=0.81649658f;   // 平均屈折率 / 球 / 隙間 / (111)面間隔÷球径
constexpr float NACRE_NA=1.680f, NACRE_NO=1.500f;                                        // アラゴナイト(板の面内) / 有機質の膜
// 多層膜の反射率。下から上へ漸化式で足し合わせる(Parratt)。n0:入射側, c0:その中の余弦, 層(n,厚さ/λ)
struct Lay{float n,t;};
static float stackR(const Lay*L,int N,float n0,float ns,float c0){ float s=n0*std::sqrt(std::max(0.f,1-c0*c0)),R=0; auto C=[&](float n){return std::sqrt(std::max(1e-6f,1-sqr(s/n)));};
  for(int p=0;p<2;p++){float nb=ns,cb=C(ns);cf r(0,0);for(int i=N-1;i>=-1;i--){float na=i>=0?L[i].n:n0,ca=i>=0?C(na):c0;float q=p?(nb*ca-na*cb)/(nb*ca+na*cb):(na*ca-nb*cb)/(na*ca+nb*cb);
      if(i<N-1){float ph=4*PI*L[i+1].n*L[i+1].t*C(L[i+1].n);r*=cf(std::cos(ph),std::sin(ph));}r=(q+r)/(1.f+q*r);nb=na;cb=ca;}R+=0.5f*std::norm(r);}
  return R;}
struct StackTab{ float x0=0,x1=1,c0=0;int nx=0,nc=0;std::vector<float> d; float jit=0;int N=0;
  float at(float x,float c)const{float u=(x-x0)/(x1-x0)*(nx-1);if(u<0||u>=nx-1)return 0;float v=clampf((c-c0)/(1-c0),0,0.99999f)*(nc-1);int i=(int)u,j=(int)v;float fu=u-i,fv=v-j;const float*p=&d[j*nx+i];return (p[0]*(1-fu)+p[1]*fu)*(1-fv)+(p[nx]*(1-fu)+p[nx+1]*fu)*fv;}
  // オパール: 横軸 λ/(球径・cosθ)、縦軸 cosθ(石の中)。(111)に沿った屈折率の凹凸を球の断面積から作り、結晶塊ごとの球径の揺らぎで平均する
  void opal(float jitter,int layers){ jit=jitter;N=layers;x0=1.7f;x1=2.9f;c0=0.35f;nx=1024;nc=14;d.assign(nx*nc,0);const int M=10,E=24;
    parFor(nx*nc,256,[&](int a,int b,int){std::vector<Lay> L;for(int k=a;k<b;k++){float x=x0+(x1-x0)*(k%nx)/(nx-1),c=c0+(1-c0)*(k/nx)/(nc-1);float s=0;for(int e=0;e<E;e++){float g=1.4142136f*jitter*std::tan(PI*0.4f*((e+0.5f)/E*2-1))*0.62f;/*±2.5σ に収めた釣鐘状の揺らぎ*/int Ne=(int)(layers*(0.6f+0.8f*((e*7)%E)/E));L.resize(Ne*M);
          for(int i=0;i<Ne*M;i++){float z=((i%M)+0.5f)/M*OPAL_D111,f=0;for(int q=-1;q<=2;q++){float dz=z-q*OPAL_D111;f+=std::max(0.f,PI*(0.25f-dz*dz)/0.8660254f);}f=std::min(f,1.f);L[i]={std::sqrt(f*OPAL_NS*OPAL_NS+(1-f)*OPAL_NV*OPAL_NV),OPAL_D111/M*(1+g)/(x*c)};}
          s+=stackR(L.data(),Ne*M,OPAL_N,OPAL_N,c);}d[k]=s/E;}});}
  // 真珠層: 横軸 λ/板厚、縦軸 cosθ(アラゴナイトの中)。板厚は1枚ずつ jitter だけばらつく。外側の空気との界面は別に扱う
  void nacre(float jitter,int layers){ jit=jitter;N=layers;x0=0.50f;x1=3.4f;c0=0.78f;nx=1400;nc=16;d.assign(nx*nc,0);const int E=32;std::vector<std::vector<Lay>> S0(E);Rng r;r.seed(77);for(auto&v:S0){v.resize(2*layers);for(int i=0;i<layers;i++){float g=std::sqrt(-2*std::log(1-r.f()*0.9999f))*std::cos(2*PI*r.f());v[2*i]={NACRE_NA,std::max(0.3f,1+jitter*g)};v[2*i+1]={NACRE_NO,0.065f};}}
    parFor(nx*nc,128,[&](int a,int b,int){std::vector<Lay> L(2*layers);for(int k=a;k<b;k++){float x=x0+(x1-x0)*(k%nx)/(nx-1),c=c0+(1-c0)*(k/nx)/(nc-1);float s=0;for(int e=0;e<E;e++){for(int i=0;i<2*layers;i++)L[i]={S0[e][i].n,S0[e][i].t/x};s+=stackR(L.data(),2*layers,NACRE_NA,NACRE_NA,c);}d[k]=s/E;}});
    std::vector<float> q(d);for(int j=0;j<nc;j++)for(int i=0;i<nx;i++){float w=0,s=0,sg=0.012f*(x0+(x1-x0)*i/(nx-1))/((x1-x0)/(nx-1));int r=(int)(2.5f*sg);for(int k=-r;k<=r;k++){int z=std::clamp(i+k,0,nx-1);float g=std::exp(-0.5f*k*k/(sg*sg));w+=g;s+=g*q[j*nx+z];}d[j*nx+i]=s/w;}}   // 珠の場所ごとの平均の板厚の違い(1.2%)でならす
};
static StackTab gOpal; static std::vector<StackTab*> gNacre;
static void structInit(){ // 使う材質があるときだけ表を作る(第1題材の場面では何もしない)
  for(auto&m:S.mats){ if(m.type==M_OPAL&&gOpal.nx==0)gOpal.opal(0.012f,34); if(m.type==M_NACRE){int f=-1;for(size_t i=0;i<gNacre.size();i++)if(gNacre[i]->jit==m.jit&&gNacre[i]->N==m.nlay)f=(int)i;if(f<0){auto*t=new StackTab;t->nacre(m.jit,m.nlay);gNacre.push_back(t);f=(int)gNacre.size()-1;}m.ntab=f;}}}
static inline float h01(uint32_t h){return (h>>8)*(1.f/16777216.f);}
static inline float gaussH(uint32_t h){return std::sqrt(-2*std::log(1-h01(h)*0.9999f))*std::cos(2*PI*h01(hash32(h+0x51ed27u)));}
static inline uint32_t cellH(int x,int y,int z){return hash32((uint32_t)x*73856093u^(uint32_t)y*19349663u^(uint32_t)z*83492791u);}
static V3 vnoise(V3 p){int xi=(int)floorf(p.x),yi=(int)floorf(p.y),zi=(int)floorf(p.z);float x=p.x-xi,y=p.y-yi,z=p.z-zi;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);V3 r{0,0,0};for(int k=0;k<8;k++){uint32_t h=cellH(xi+(k&1),yi+((k>>1)&1),zi+(k>>2));float w=((k&1)?x:1-x)*((k&2)?y:1-y)*((k&4)?z:1-z);r=r+V3{h01(h),h01(hash32(h+1)),h01(hash32(h+2))}*(w*2)-V3{w,w,w};}return r;}
static uint32_t worley(V3 q){int xi=(int)floorf(q.x),yi=(int)floorf(q.y),zi=(int)floorf(q.z);float b=1e9f;uint32_t id=0;for(int k=0;k<27;k++){int x=xi+k%3-1,y=yi+(k/3)%3-1,z=zi+k/9-1;uint32_t h=cellH(x,y,z);V3 d=V3{x+h01(h),y+h01(hash32(h+11)),z+h01(hash32(h+23))}-q;float l=dot(d,d);if(l<b){b=l;id=h;}}return id;}
// ---- オパール ----
static void opalSetup(Surf&s,V3 axis){ const Mat&m=*s.m; auto&o=s.o; o.ko={s.wo.x/OPAL_N,s.wo.y/OPAL_N,0};o.ko.z=std::sqrt(std::max(1e-4f,1-sqr(o.ko.x)-sqr(o.ko.y)));o.To=1-frDiel(s.wo.z,OPAL_N);
  V3 P=s.p-s.fr.from(o.ko)*(-std::log(1-tlRng.f()*0.98f)*m.dep);   // 視線が石の中へ進んで最初に回折する深さ
  V3 q=P*(1/m.gs);q=q+vnoise(q*1.9f)*0.30f;uint32_t id=worley(q);if(h01(hash32(id+3))<m.sub)id=hcomb(id,worley(q*2.6f+V3{7.3f,1.1f,4.7f}));o.id=id;
  Frame A(axis);float th=m.tilt*std::sqrt(-2*std::log(1-h01(hash32(id+5))*0.999f)),ph=2*PI*h01(hash32(id+6));th=std::min(th,1.4f);V3 c=A.from({std::sin(th)*std::cos(ph),std::sin(th)*std::sin(ph),std::cos(th)});Frame G(c);float tw=2*PI*h01(hash32(id+7));V3 a=G.s*std::cos(tw)+G.t*std::sin(tw);
  o.D=m.dnm*(1+m.dvar*gaussH(hash32(id+8)));o.br=1;
  if(m.lam>0){V3 e=c*0.334f+a*0.9426f;float x=dot(P,e)/(m.lam*(0.6f+0.9f*h01(hash32(id+9))))+0.35f*vnoise(P*(0.45f/m.lam)).x;uint32_t l=hcomb(id,(uint32_t)(int)floorf(x));c=norm(c+a*(m.lamt*gaussH(l))+cross(c,a)*(m.lamt*gaussH(hash32(l+1))));o.br=0.30f+0.70f*h01(hash32(l+2));}   // 双晶の薄板: 筋状の明暗
  if(dot(c,s.fr.from(o.ko))<0)c=-c;o.c=s.fr.to(c);o.a=norm(s.fr.to(a)-o.c*dot(s.fr.to(a),o.c));o.b=cross(o.c,o.a);}
static inline float mosD(float ch,float al){if(ch<=0.05f)return 0;float c2=ch*ch,t=(1-c2)/(c2*al*al);return t>30?0:std::exp(-t)/(PI*al*al*c2*c2);}
static f8 opalLobe(const Surf&s,V3 wi){ const Mat&m=*s.m;const auto&o=s.o;V3 ki{wi.x/OPAL_N,wi.y/OPAL_N,0};ki.z=std::sqrt(std::max(1e-4f,1-sqr(ki.x)-sqr(ki.y)));V3 h=ki+o.ko;float hl=len(h);if(hl<0.2f)return F8(0);h=h*(1/hl);float co=0.5f*hl;f8 f=F8(0);
  float ch=dot(h,o.c),D=0.92f*mosD(ch,m.mos)+0.08f*mosD(ch,m.mos*2.6f);float zz=ki.z+o.ko.z;
  if(D>1e-3f&&co>0.35f){float A=fabsf(dot(o.ko,o.c))*ki.z+fabsf(dot(ki,o.c))*o.ko.z+1e-3f,B=m.mub*zz;for(int l=0;l<W.n;l++){float R=gOpal.at(W.lam[l]/(o.D*co),co);if(R<1e-4f)continue;float y=1+B/(R*A);f[l]=D*0.5f/A*(y-std::sqrt(std::max(0.f,y*y-1)));}}
  if(m.rods>0){float x=dot(h,o.a),y=dot(h,o.b),r=std::sqrt(x*x+y*y);if(r>0.35f){float p=std::atan2(y,x)*(3/PI);p-=std::round(p);float cd=std::cos(p*PI/3);const float sg=0.075f;for(int l=0;l<W.n;l++){float k=OPAL_N*hl*o.D/W.lam[l];float u=r*k*0.8660254f,e=(u*u+1-2*u*cd)/(2*sg*sg);if(e>12)continue;float qR=PI*k,F=3*(std::sin(qR)-qR*std::cos(qR))/(qR*qR*qR);f[l]+=m.rods*std::min(3.f,F*F/0.0143f)*std::exp(-e)/(2*PI*sg*sg)/(4*zz);}}}   // 積み重ねの乱れによる線状の回折(2次元の六方格子)
  return f*(o.br*o.To*(1-frDiel(wi.z,OPAL_N))/(OPAL_N*OPAL_N));}
// ---- 真珠層 ----
static void nacreSetup(Surf&s,float col,bool has){ const Mat&m=*s.m; float d=has?col:m.dnm; V3 q=s.p*(1/m.gs);s.o.D=d*(1+m.dvar*(vnoise(q).x+0.45f*vnoise(q*2.7f+V3{3,5,1}).y));}
static inline f8 nacreR(const Surf&s,float ce){float ci=std::sqrt(1-(1-ce*ce)/(NACRE_NA*NACRE_NA));f8 r=F8(0);const StackTab&t=*gNacre[s.m->ntab];for(int l=0;l<W.n;l++)r[l]=t.at(W.lam[l]/s.o.D,ci);return r;}
// ---- BSDF への接続 ----
static inline f8 evalStruct(const Surf&s,V3 wi,bool diffuseOnly){ if(wi.z<=0)return F8(0);const Mat&m=*s.m;V3 wo=s.wo,h=norm(wo+wi);float ch=dot(wo,h);float nn=m.type==M_OPAL?OPAL_N:NACRE_NA;float To=1-frDiel(wo.z,nn),Ti=1-frDiel(wi.z,nn),dn=1/(4*std::max(1e-5f,wo.z*wi.z));f8 f=F8(0);
  if(!diffuseOnly){float D=D_ggx(h,s.ax,s.ay);if(D>1e-4f)f+=F8(frDiel(ch,nn)*D*dn/(1+Lam(wo,s.ax,s.ay)+Lam(wi,s.ax,s.ay)));}
  if(m.type==M_OPAL){f+=s.base*(To*Ti*INVPI);if(!diffuseOnly)f+=opalLobe(s,wi);}
  else{f+=s.base*(1.f-nacreR(s,wo.z))*(To*Ti*INVPI);if(!diffuseOnly){float a=m.nrough*m.nrough,D=D_ggx(h,a,a);f+=nacreR(s,ch)*(To*Ti*D*dn/(1+Lam(wo,a,a)+Lam(wi,a,a)));}}
  return f;}
static inline void lobeS(const Surf&s,float&pd,float&ps,float&pg){ps=std::max(0.10f,1-(s.m->type==M_OPAL?s.o.To:1-frDiel(s.wo.z,NACRE_NA)));pd=0.12f+havg(s.base)*(8.f/W.n);pg=s.m->type==M_OPAL?0.55f:0.30f;float t=1/(pd+ps+pg);pd*=t;ps*=t;pg*=t;}
static inline float pdfS(const Surf&s,V3 wi){if(wi.z<=0)return 0;float pd,ps,pg;lobeS(s,pd,ps,pg);V3 h=norm(s.wo+wi);float p=pd*wi.z*INVPI+ps*ggxPdf(s.wo,h,s.ax,s.ay);if(s.m->type==M_NACRE){float a=s.m->nrough*s.m->nrough;return p+pg*ggxPdf(s.wo,h,a,a);}
  V3 ki{wi.x/OPAL_N,wi.y/OPAL_N,0};ki.z=std::sqrt(std::max(1e-4f,1-sqr(ki.x)-sqr(ki.y)));V3 g=norm(ki+s.o.ko);float ch=dot(g,s.o.c);return p+pg*mosD(ch,s.m->mos*1.3f)*ch/(4*std::max(0.05f,dot(g,s.o.ko)))*wi.z/(OPAL_N*OPAL_N*ki.z);}
static inline bool sampleS(const Surf&s,float ul,float u,float v,V3&wi,float&pdf,f8&f,bool&diff){float pd,ps,pg;lobeS(s,pd,ps,pg);diff=false;if(ul<ps){V3 h=vndf(s.wo,s.ax,s.ay,u,v);wi=h*(2*dot(s.wo,h))-s.wo;}
  else if(ul<ps+pd){wi=cosHemi(u,v);diff=true;}
  else if(s.m->type==M_NACRE){float a=s.m->nrough*s.m->nrough;V3 h=vndf(s.wo,a,a,u,v);wi=h*(2*dot(s.wo,h))-s.wo;}
  else{float al=s.m->mos*1.3f,t2=-al*al*std::log(1-u*0.99999f),c=1/std::sqrt(1+t2),sn=std::sqrt(std::max(0.f,1-c*c)),p=2*PI*v;V3 h=s.o.a*(sn*std::cos(p))+s.o.b*(sn*std::sin(p))+s.o.c*c;V3 ki=h*(2*dot(s.o.ko,h))-s.o.ko;wi={ki.x*OPAL_N,ki.y*OPAL_N,0};float z2=1-wi.x*wi.x-wi.y*wi.y;if(ki.z<=0||z2<=1e-6f)return false;wi.z=std::sqrt(z2);}
  if(wi.z<1e-5f)return false;pdf=pdfS(s,wi);f=evalStruct(s,wi,false);return pdf>1e-9f;}
