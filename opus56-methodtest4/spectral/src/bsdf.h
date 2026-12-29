// BSDF 群: 拡散+異方性GGX+起毛、導体、髪(Chiang 2016)。すべて8波長同時評価
#pragma once
#include "scene.h"
struct Surf{ const Mat*m; V3 p,ng; Frame fr; V3 wo; f8 base,spec,trans,sheen; float ax=0.5f,ay=0.5f,F0=0.04f; MT type; float h=0; f8 hs; bool glossy()const{return std::max(ax,ay)<0.35f;} };
static inline float D_ggx(V3 h,float ax,float ay){if(h.z<=0)return 0;float e=sqr(h.x/ax)+sqr(h.y/ay)+h.z*h.z;return 1/(PI*ax*ay*e*e);}
static inline float Lam(V3 w,float ax,float ay){float c2=w.z*w.z;if(c2<1e-9f)return 1e6f;return 0.5f*(std::sqrt(1+(sqr(ax*w.x)+sqr(ay*w.y))/c2)-1);}
static inline V3 vndf(V3 wo,float ax,float ay,float u,float v){V3 Vh=norm({ax*wo.x,ay*wo.y,wo.z});float l=Vh.x*Vh.x+Vh.y*Vh.y;V3 T1=l>0?V3{-Vh.y,Vh.x,0}*(1/std::sqrt(l)):V3{1,0,0},T2=cross(Vh,T1);float r=std::sqrt(u),ph=2*PI*v,t1=r*std::cos(ph),t2=r*std::sin(ph),s=0.5f*(1+Vh.z);t2=(1-s)*std::sqrt(std::max(0.f,1-t1*t1))+s*t2;V3 N=T1*t1+T2*t2+Vh*std::sqrt(std::max(0.f,1-t1*t1-t2*t2));return norm({ax*N.x,ay*N.y,std::max(1e-6f,N.z)});}
static inline float ggxPdf(V3 wo,V3 h,float ax,float ay){return D_ggx(h,ax,ay)/(1+Lam(wo,ax,ay))/(4*std::max(1e-6f,wo.z));}
static inline float schlick(float c){float m=clampf(1-c,0,1),m2=m*m;return m2*m2*m;}
static inline float sheenD(float cz,float r){float ir=1/r,s2=std::max(1e-5f,1-cz*cz);return (2+ir)*std::pow(s2,ir*0.5f)*(0.5f*INVPI);}
// wo,wi ローカル(wo.z>0)。戻り値 f(cos無し)
static inline f8 evalF(const Surf&s,V3 wi,bool diffuseOnly=false){ V3 wo=s.wo; const Mat&m=*s.m;
  if(s.type==M_COND){if(diffuseOnly&&s.glossy())return F8(0);if(wi.z<=0)return F8(0);V3 h=norm(wo+wi);float D=D_ggx(h,s.ax,s.ay),G=1/(1+Lam(wo,s.ax,s.ay)+Lam(wi,s.ax,s.ay));return frCond(std::max(0.f,dot(wo,h)),m.cN,m.cK)*s.spec*(D*G/(4*std::max(1e-5f,wo.z*wi.z)));}
  f8 f=F8(0); if(wi.z<=0){ if(m.trans>0)return s.trans*(m.trans*INVPI); return f; }
  float Fo=s.F0+(1-s.F0)*schlick(wo.z); f=s.base*((1-m.trans)*(1-Fo)*INVPI);
  if(m.sheen>0){float hz=norm(wo+wi).z;f+=s.sheen*(m.sheen*sheenD(hz,m.sheenR)/(4*(wo.z+wi.z-wo.z*wi.z)+1e-4f));}
  if(!(diffuseOnly&&s.glossy())&&s.F0>0){V3 h=norm(wo+wi);float D=D_ggx(h,s.ax,s.ay),G=1/(1+Lam(wo,s.ax,s.ay)+Lam(wi,s.ax,s.ay));float F=s.F0+(1-s.F0)*schlick(dot(wo,h));f+=s.spec*(F*D*G/(4*std::max(1e-5f,wo.z*wi.z)));}
  return f;}
static inline void lobeP(const Surf&s,float&pd,float&ps,float&pt){ if(s.type==M_COND){pd=pt=0;ps=1;return;} float Fo=s.F0>0?s.F0+(1-s.F0)*schlick(s.wo.z):0;float a=havg(s.base)*(8.f/W.n);pd=(a+0.3f*s.m->sheen+0.02f)*(1-s.m->trans)*(1-Fo);ps=Fo;pt=s.m->trans*havg(s.trans)*(8.f/W.n);if(ps>0)ps=std::max(ps,0.12f*(pd+pt));float t=pd+ps+pt;pd/=t;ps/=t;pt/=t;}
static inline float pdfF(const Surf&s,V3 wi){float pd,ps,pt;lobeP(s,pd,ps,pt);if(wi.z<=0)return pt*(-wi.z)*INVPI;V3 h=norm(s.wo+wi);return pd*wi.z*INVPI+(ps>0?ps*ggxPdf(s.wo,h,s.ax,s.ay):0);}
static inline bool sampleF(const Surf&s,float ul,float u,float v,V3&wi,float&pdf,f8&f,bool&diff){float pd,ps,pt;lobeP(s,pd,ps,pt);if(ul<ps){V3 h=vndf(s.wo,s.ax,s.ay,u,v);wi=h*(2*dot(s.wo,h))-s.wo;if(wi.z<=0)return false;diff=!s.glossy();}else if(ul<ps+pd){wi=cosHemi(u,v);diff=true;}else{wi=cosHemi(u,v);wi.z=-wi.z;diff=true;}
  if(fabsf(wi.z)<1e-5f)return false;pdf=pdfF(s,wi);f=evalF(s,wi);return pdf>1e-9f;}
// ---- 髪 ----
static inline float I0(float x){float v=0,x2=1;float f=1;int i4=1;for(int i=0;i<10;i++){if(i>1)f*=i;v+=x2/(i4*f*f);x2*=x*x;i4*=4;}return v;}
static inline float logI0(float x){return x>12?x+0.5f*(-std::log(2*PI)+std::log(1/x)+1/(8*x)):std::log(I0(x));}
static inline float Mp(float ci,float co,float si,float so,float v){float a=ci*co/v,b=si*so/v;return v<=.1f?std::exp(logI0(a)-b-1/v+0.6931f+std::log(1/(2*v))):(std::exp(-b)*I0(a))/(std::sinh(1/v)*2*v);}
static inline float Lgs(float x,float s){x=fabsf(x);float e=std::exp(-x/s);return e/(s*sqr(1+e));}
static inline float LgsC(float x,float s){return 1/(1+std::exp(-x/s));}
static inline float TrL(float x,float s,float a,float b){return Lgs(x,s)/(LgsC(b,s)-LgsC(a,s));}
static inline float sTrL(float u,float s,float a,float b){float k=LgsC(b,s)-LgsC(a,s);float x=-s*std::log(1/(u*k+LgsC(a,s))-1);return clampf(x,a,b);}
struct HairE{ float so,co,phio,go,gt,h; float v[4],s; float s2k[3],c2k[3]; f8 ap[4]; float pp[4]; float eta=1.55f;
  void init(V3 wo,float h_,f8 sigA,float bm,float bn,float alphaDeg){h=clampf(h_,-0.999f,0.999f);so=clampf(wo.x,-1,1);co=std::sqrt(std::max(0.f,1-so*so));phio=std::atan2(wo.z,wo.y);go=std::asin(h);
    v[0]=sqr(0.726f*bm+0.812f*bm*bm+3.7f*powf(bm,20));v[1]=.25f*v[0];v[2]=4*v[0];v[3]=v[2];s=0.626657069f*(0.265f*bn+1.194f*bn*bn+5.372f*powf(bn,22));s2k[0]=std::sin(alphaDeg*PI/180);c2k[0]=std::sqrt(1-sqr(s2k[0]));for(int i=1;i<3;i++){s2k[i]=2*c2k[i-1]*s2k[i-1];c2k[i]=sqr(c2k[i-1])-sqr(s2k[i-1]);}
    float ct=std::sqrt(1-sqr(so/eta)),etap=std::sqrt(eta*eta-so*so)/std::max(1e-4f,co),sg=clampf(h/etap,-1,1),cg=std::sqrt(1-sg*sg);gt=std::asin(sg);f8 T=exp8(sigA*(-2*cg/ct));float cgo=std::sqrt(1-h*h),f=frDiel(co*cgo,eta);
    ap[0]=F8(f);ap[1]=T*sqr(1-f);ap[2]=ap[1]*T*f;ap[3]=ap[2]*f*T/(1.f-T*f);float sum=0;for(int p=0;p<4;p++){float a=0;for(int l=0;l<W.n;l++)a+=ap[p][l];pp[p]=a;sum+=a;}for(int p=0;p<4;p++)pp[p]/=sum;}
  void tilt(int p,float&sp,float&cp)const{if(p==0){sp=so*c2k[1]-co*s2k[1];cp=co*c2k[1]+so*s2k[1];}else if(p==1){sp=so*c2k[0]+co*s2k[0];cp=co*c2k[0]-so*s2k[0];}else if(p==2){sp=so*c2k[2]+co*s2k[2];cp=co*c2k[2]-so*s2k[2];}else{sp=so;cp=co;}cp=fabsf(cp);}
  float Np(float phi,int p)const{float d=phi-(2*p*gt-2*go+p*PI);while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;return TrL(d,s,-PI,PI);}
  f8 eval(V3 wi,float&pdf)const{float si=clampf(wi.x,-1,1),ci=std::sqrt(std::max(0.f,1-si*si)),phi=std::atan2(wi.z,wi.y)-phio;f8 f=F8(0);pdf=0;for(int p=0;p<3;p++){float sp,cp;tilt(p,sp,cp);float k=Mp(ci,cp,si,sp,v[p])*Np(phi,p);f+=ap[p]*k;pdf+=pp[p]*k;}float k=Mp(ci,co,si,so,v[3])*(0.5f*INVPI);f+=ap[3]*k;pdf+=pp[3]*k;return f;}
  V3 sample(float ul,float u0,float u1,float u2)const{int p=0;for(;p<3;p++){if(ul<pp[p])break;ul-=pp[p];}float sp,cp;tilt(p,sp,cp);float c=1+v[p]*std::log(std::max(u0,1e-5f)+(1-u0)*std::exp(-2/v[p])),sn=std::sqrt(std::max(0.f,1-c*c)),cph=std::cos(2*PI*u1);float si=-c*sp+sn*cph*cp,ci=std::sqrt(std::max(0.f,1-si*si));float d=p<3?(2*p*gt-2*go+p*PI)+sTrL(clampf(u2,1e-5f,1-1e-5f),s,-PI,PI):2*PI*u2;float ph=phio+d;return{si,ci*std::cos(ph),ci*std::sin(ph)};}
};
