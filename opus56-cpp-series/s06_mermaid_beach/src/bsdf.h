// bsdf.h — GGX, sheen, Fresnel, hair (Chiang et al. 2016)
#pragma once
#include "core.h"
inline float schlick(float c){float m=sat(1-c);float m2=m*m;return m2*m2*m;}
inline float frDiel(float ci,float eta /*nt/ni*/){ci=clampf(ci,0,1);float s2=(1-ci*ci)/(eta*eta);if(s2>=1)return 1;float ct=std::sqrt(1-s2);float a=(eta*ci-ct)/(eta*ci+ct),b=(ci-eta*ct)/(ci+eta*ct);return .5f*(a*a+b*b);}
inline float ggxD(vec3 h,float ax,float ay){float x=h.x/ax,y=h.y/ay;float d=x*x+y*y+h.z*h.z;return 1/(PI*ax*ay*d*d);}
inline float ggxLam(vec3 w,float ax,float ay){float z2=w.z*w.z;if(z2<1e-9f)return 1e9f;return .5f*(-1+std::sqrt(1+(sqr(ax*w.x)+sqr(ay*w.y))/z2));}
inline float ggxG1(vec3 w,float ax,float ay){return 1/(1+ggxLam(w,ax,ay));}
inline float ggxG2(vec3 a,vec3 b,float ax,float ay){return 1/(1+ggxLam(a,ax,ay)+ggxLam(b,ax,ay));}
inline vec3 ggxVNDF(vec3 wo,float ax,float ay,vec2 u){vec3 vh=normalize(vec3(ax*wo.x,ay*wo.y,wo.z));float l=vh.x*vh.x+vh.y*vh.y;vec3 T1=l>1e-12f?vec3(-vh.y,vh.x,0)/std::sqrt(l):vec3(1,0,0),T2=cross(vh,T1);
  float r=std::sqrt(u.x),ph=2*PI*u.y,t1=r*std::cos(ph),t2=r*std::sin(ph),s=.5f*(1+vh.z);t2=(1-s)*std::sqrt(std::max(0.f,1-t1*t1))+s*t2;vec3 n=T1*t1+T2*t2+vh*std::sqrt(std::max(0.f,1-t1*t1-t2*t2));return normalize(vec3(ax*n.x,ay*n.y,std::max(1e-6f,n.z)));}
inline float ggxVpdf(vec3 wo,vec3 h,float ax,float ay){return ggxG1(wo,ax,ay)*std::max(0.f,dot(wo,h))*ggxD(h,ax,ay)/std::max(1e-6f,wo.z);}
inline float sheenD(float ch,float r){float a=std::max(.05f,r),inv=1/a,s2=std::max(0.f,1-ch*ch);return (2+inv)*std::pow(s2,inv*.5f)/(2*PI);} // Charlie
// structural (guanine-platelet) colour: reflected peak wavelength -> OKLCH hue. The peak follows lam = lam0*sqrt(1-sin^2/n^2) (Bragg/thin-film blue shift)
inline vec3 filmColor(float lam){static const auto T=[]{std::array<vec3,512> t;static const float K[][2]={{340,320},{380,304},{420,292},{450,270},{480,236},{500,200},{520,172},{545,150},{570,118},{590,86},{610,62},{640,38},{680,14},{720,-8},{760,-32},{820,-60}};for(int i=0;i<512;i++){float l=340+480*i/511.f;int k=0;while(k<14&&K[k+1][0]<l)k++;float f=smooth(0,1,sat((l-K[k][0])/(K[k+1][0]-K[k][0])));float h0=K[k][1],h1=K[k+1][1];float h=mix(h0,h1,f);float g=std::exp(-sqr((l-575)/170.f));t[i]=oklch(.70f+.14f*g,.165f,h);}return t;}();float x=clampf((lam-340)/480,0,.9999f)*511;int i=(int)x;return mix(T[i],T[std::min(511,i+1)],x-i);}
// ---- hair ----
struct HairBSDF { static constexpr int PM=3; float h,gammaO,eta=1.55f,s,v[PM+1],s2k[3],c2k[3]; vec3 sig;
  static float I0(float x){float val=0,x2i=1;int64_t f=1;int i4=1;for(int i=0;i<10;i++){if(i>1)f*=i;val+=x2i/(i4*(float)f*(float)f);x2i*=x*x;i4*=4;}return val;}
  static float logI0(float x){return x>12?x+.5f*(-std::log(2*PI)+std::log(1/x)+1/(8*x)):std::log(I0(x));}
  static float Mp(float ci,float co,float si,float so,float v){float a=ci*co/v,b=si*so/v;return v<=.1f?std::exp(logI0(a)-b-1/v+.6931f+std::log(1/(2*v))):(std::exp(-b)*I0(a))/(std::sinh(1/v)*2*v);}
  static float logis(float x,float s){x=std::fabs(x);float e=std::exp(-x/s);return e/(s*sqr(1+e));} static float logisC(float x,float s){return 1/(1+std::exp(-x/s));}
  static float tl(float x,float s,float a,float b){return logis(x,s)/(logisC(b,s)-logisC(a,s));}
  static float Phi(int p,float go,float gt){return 2*p*gt-2*go+p*PI;}
  static float Np(float phi,int p,float s,float go,float gt){float d=phi-Phi(p,go,gt);while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;return tl(d,s,-PI,PI);}
  HairBSDF(float h_,vec3 sig_,float bm,float bn,float alphaDeg=2.f):h(clampf(h_,-.999f,.999f)),sig(sig_){gammaO=std::asin(h);v[0]=sqr(.726f*bm+.812f*bm*bm+3.7f*std::pow(bm,20.f));v[1]=.25f*v[0];v[2]=4*v[0];v[3]=v[2];
    s=.626657069f*(.265f*bn+1.194f*bn*bn+5.372f*std::pow(bn,22.f));s2k[0]=std::sin(alphaDeg*PI/180);c2k[0]=std::sqrt(1-sqr(s2k[0]));for(int i=1;i<3;i++){s2k[i]=2*c2k[i-1]*s2k[i-1];c2k[i]=sqr(c2k[i-1])-sqr(s2k[i-1]);}}
  void ap(float co,vec3 T,vec3*a)const{float cg=std::sqrt(1-h*h);float f=frDiel(co*cg,eta);a[0]=vec3(f);a[1]=T*sqr(1-f);a[2]=a[1]*T*f;a[3]=a[2]*T*f/(vec3(1)-T*f);}
  void prep(vec3 wo,float&so,float&co,float&po,float&gt,vec3*a)const{so=clampf(wo.x,-1,1);co=std::sqrt(std::max(0.f,1-so*so));po=std::atan2(wo.z,wo.y);float st=so/eta,ct=std::sqrt(1-st*st);float etap=std::sqrt(eta*eta-so*so)/std::max(1e-4f,co);float sg=clampf(h/etap,-1,1);float cg=std::sqrt(1-sg*sg);gt=std::asin(sg);vec3 T=vexp(-sig*(2*cg/ct));ap(co,T,a);}
  void tilt(int p,float so,float co,float&sp,float&cp)const{if(p==0){sp=so*c2k[1]-co*s2k[1];cp=co*c2k[1]+so*s2k[1];}else if(p==1){sp=so*c2k[0]+co*s2k[0];cp=co*c2k[0]-so*s2k[0];}else if(p==2){sp=so*c2k[2]+co*s2k[2];cp=co*c2k[2]-so*s2k[2];}else{sp=so;cp=co;}cp=std::fabs(cp);}
  vec3 eval(vec3 wo,vec3 wi,float&pdf)const{float so,co,po,gt;vec3 a[4];prep(wo,so,co,po,gt,a);float si=clampf(wi.x,-1,1),ci=std::sqrt(std::max(0.f,1-si*si)),phi=std::atan2(wi.z,wi.y)-po;float sum=0;for(auto&x:a)sum+=lum(x);vec3 f(0);pdf=0;
    for(int p=0;p<=PM;p++){float sp,cp;tilt(p,so,co,sp,cp);float m=Mp(ci,cp,si,sp,v[p])*(p<PM?Np(phi,p,s,gammaO,gt):1/(2*PI));f+=a[p]*m;pdf+=m*lum(a[p])/sum;}return f;} // includes cos
  vec3 sample(vec3 wo,vec2 u0,vec2 u1)const{float so,co,po,gt;vec3 a[4];prep(wo,so,co,po,gt,a);float sum=0;for(auto&x:a)sum+=lum(x);int p=0;float r=u0.x*sum;for(;p<PM;p++){if(r<lum(a[p]))break;r-=lum(a[p]);}r=clampf(r/std::max(1e-9f,lum(a[p])),0,.99999f);
    float sp,cp;tilt(p,so,co,sp,cp);float uu=std::max(u1.x,1e-5f);float ct=1+v[p]*std::log(uu+(1-uu)*std::exp(-2/v[p]));float st=std::sqrt(std::max(0.f,1-ct*ct));float cphi=std::cos(2*PI*u1.y);float si=clampf(-ct*sp+st*cphi*cp,-1,1),ci=std::sqrt(std::max(0.f,1-si*si));
    float dphi;if(p<PM){float k=logisC(PI,s)-logisC(-PI,s);float x=-s*std::log(1/(r*k+logisC(-PI,s))-1);dphi=Phi(p,gammaO,gt)+clampf(x,-PI,PI);}else dphi=2*PI*r;float phi=po+dphi;return {si,ci*std::cos(phi),ci*std::sin(phi)};}
};
inline vec3 hairSigmaFromColor(vec3 c,float bn=.3f){float d=5.969f-.215f*bn+2.532f*bn*bn-10.73f*std::pow(bn,3.f)+5.574f*std::pow(bn,4.f)+.245f*std::pow(bn,5.f);auto f=[&](float x){return sqr(std::log(clampf(x,1e-3f,.995f))/d);};return {f(c.x),f(c.y),f(c.z)};}
