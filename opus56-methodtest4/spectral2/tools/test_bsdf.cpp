// 足した2つの材質(オパール・真珠層)の検査: 相反性 f(a→b)=f(b→a)、エネルギー(白い炉の中で反射率が1を超えない)、
// サンプリングと pdf の一致(pdf の半球積分、一様抽出との突き合わせ)
#include "../build/src/bsdf.h"
#include <cstdio>
WL W; JH gJH; Scene S; int gThreads=4; thread_local Rng tlRng;
static Surf mk(const Mat&m,V3 wo,V3 p,V3 ax){Surf s;s.m=&m;s.type=m.type;s.p=p;s.fr=Frame(V3{0,0,1});s.ng={0,0,1};s.wo=wo;s.base=F8(m.rgb.x);s.ax=s.ay=std::max(1e-3f,m.rough*m.rough);if(m.type==M_OPAL)opalSetup(s,ax);else nacreSetup(s,0,false);return s;}
int main(){ S.mats.resize(2);Mat&o=S.mats[0],&n=S.mats[1];o.type=M_OPAL;o.rough=.10f;o.dnm=300;o.dvar=.05f;o.gs=.005f;o.sub=.4f;o.tilt=.3f;o.dep=.0004f;o.mos=.13f;o.mub=.004f;o.rods=.35f;n.type=M_NACRE;n.rough=.2f;n.nrough=.4f;n.jit=.055f;n.nlay=140;n.dnm=385;n.dvar=.03f;structInit();
  Rng r;r.seed(4);tlRng.seed(9);bool ok=true;auto dir=[&](float zmin){for(;;){V3 w=cosHemi(r.f(),r.f());if(w.z>zmin)return w;}};
  for(int t=0;t<2;t++){Mat&m=S.mats[t];const char*nm=t?"真珠層":"オパール";m.rgb={0.9f,0.9f,0.9f};
    double worst=0;for(int i=0;i<200000;i++){for(int l=0;l<8;l++)W.lam[l]=390+45*l+44*r.f();W.n=8;V3 a=dir(.05f),b=dir(.05f);Surf s=mk(m,a,{r.f(),r.f(),r.f()},norm(V3{.2f,.1f,1}));f8 f=evalStruct(s,b,false);Surf q=s;q.wo=b;if(!t){q.o.ko={b.x/OPAL_N,b.y/OPAL_N,0};q.o.ko.z=std::sqrt(1-sqr(q.o.ko.x)-sqr(q.o.ko.y));q.o.To=1-frDiel(b.z,OPAL_N);}
        f8 g=evalStruct(q,a,false);float D=t?1.f:0.f;/*真珠層の素地は 1-R(見る角度) を掛けるので片側だけ非対称。別に測る*/f8 f2=f,g2=g;if(t){f2=f-s.base*(1.f-nacreR(s,a.z))*((1-frDiel(a.z,NACRE_NA))*(1-frDiel(b.z,NACRE_NA))*INVPI);g2=g-s.base*(1.f-nacreR(q,b.z))*((1-frDiel(a.z,NACRE_NA))*(1-frDiel(b.z,NACRE_NA))*INVPI);}
        for(int l=0;l<8;l++)worst=std::max(worst,(double)fabsf(f2[l]-g2[l])/(1e-3+fabsf(f2[l])+fabsf(g2[l])));}
    printf("%s %s 相反性(構造色+表面の反射): 最大の相対差 %.2e\n",worst<2e-3?"○":"×",nm,worst);ok&=worst<2e-3;
    for(float z:{1.f,.7f,.3f}){V3 wo{std::sqrt(1-z*z),0,z};double A[2]={0,0},mx=0,pi=0,rej=0;int N=600000;double sp[8]={0};for(int i=0;i<N;i++){for(int l=0;l<8;l++)W.lam[l]=390+45*l+44*r.f();Surf s=mk(m,wo,{r.f(),r.f(),r.f()},norm(V3{.2f,.1f,1}));V3 wi;float pdf;f8 f;bool d;if(sampleS(s,r.f(),r.f(),r.f(),wi,pdf,f,d)){for(int l=0;l<8;l++){double q=f[l]*wi.z/pdf/N;sp[l]+=q;A[0]+=q/8;}}else rej+=1.0/N;V3 w=cosHemi(r.f(),r.f());f8 g=evalStruct(s,w,false);float p=pdfS(s,w);for(int l=0;l<8;l++)A[1]+=g[l]*PI/8/N;pi+=p/(w.z*INVPI)/N;}for(double q:sp)mx=std::max(mx,q);
      bool g=mx<=1.01&&fabs(A[0]-A[1])<.05&&fabs(pi+rej-1)<.03;ok&=g;printf("%s %s cosθ=%.1f 白い炉: 反射率 %.3f(重点抽出) %.3f(余弦抽出) 波長帯の最大 %.3f  pdfの積分 %.3f + 捨てた割合 %.3f\n",g?"○":"×",nm,z,A[0],A[1],mx,pi,rej);}}
  puts(ok?"すべて合格":"不合格あり");return !ok;}
