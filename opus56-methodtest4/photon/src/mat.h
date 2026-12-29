// 物質：不透明(拡散＋艶＋起毛＋透け)・誘電体・肌・髪・金属
#pragma once
#include "base.h"
enum MT{M_DIFF,M_GLASS,M_SKIN,M_HAIR,M_METAL};
struct Mat{ string name; int type=M_DIFF; V3 col=V3(.5f); float rough=.6f,ior=1.5f,spec=1; float disp=0; V3 sig=V3(0); int prio=1; V3 trans=V3(0); float opac=1; V3 sheen=V3(0); float sheenR=.35f; V3 sss=V3(.0032f,.0013f,.0007f); int tex=0; float ts=1; bool vcol=false; float bump=0,bumpS=1000; float aniso=0; float var=0; float coat=0,glint=0; bool flat=false; bool twoside=true; };
inline float fresnelD(float c,float eta){ // eta = n_t/n_i, c=cosθi>0
  float s2=(1-c*c)/(eta*eta); if(s2>=1)return 1; float t=sqrtf(1-s2); float a=(eta*c-t)/(eta*c+t),b=(c-eta*t)/(c+eta*t); return .5f*(a*a+b*b); }
inline float schlickW(float c){float m=clamp(1-c);float m2=m*m;return m2*m2*m;}
// GGX（VNDF）
inline float ggxLambda(V3 w,float ax,float ay){float t=(sqr(w.x*ax)+sqr(w.y*ay))/max(1e-9f,w.z*w.z);return(-1+sqrtf(1+t))*.5f;}
inline float ggxD(V3 h,float ax,float ay){float k=sqr(h.x/ax)+sqr(h.y/ay)+h.z*h.z;return 1/(PI*ax*ay*k*k);}
inline V3 ggxVNDF(V3 wo,float ax,float ay,float u,float v){V3 V=norm({wo.x*ax,wo.y*ay,wo.z});float l=V.x*V.x+V.y*V.y;V3 T1=l>1e-9f?V3(-V.y,V.x,0)/sqrtf(l):V3(1,0,0),T2=cross(V,T1);float r=sqrtf(u),p=2*PI*v,t1=r*cosf(p),t2=r*sinf(p),s=.5f*(1+V.z);t2=(1-s)*sqrtf(max(0.f,1-t1*t1))+s*t2;V3 N=T1*t1+T2*t2+V*sqrtf(max(0.f,1-t1*t1-t2*t2));return norm({ax*N.x,ay*N.y,max(1e-6f,N.z)});}
struct Surf{ V3 n,ng,t; V3 col,trans,sheen,F0; float ax,ay,sheenR; float spec; float coat; bool metal=false; }; // 評価用の表面
inline float charlieD(float ch,float a){float ia=1/a,s2=max(1-ch*ch,1e-4f);return(2+ia)*powf(s2,ia*.5f)*.5f*INV_PI;}
struct Bsdf{ Surf s; Frame f; V3 wo; float pS,pD,pT; V3 Fo;
  Bsdf(const Surf&S,V3 woW):s(S),f(S.n){ if(len2(S.t)>.5f){V3 t=norm(S.t-S.n*dot(S.t,S.n));f.t=t;f.b=cross(S.n,t);} wo=f.local(woW); if(wo.z<1e-4f){wo.z=1e-4f;wo=norm(wo);} 
    float w=schlickW(wo.z)*clamp(1-max(s.ax,s.ay)*.9f,.1f,1); Fo=s.F0+(V3(1)-s.F0)*w; if(!s.metal)Fo*=s.spec; float a=maxc(Fo),d=s.metal?0:maxc(s.col)+maxc(s.sheen)*.5f,t=s.metal?0:maxc(s.trans); if(!s.metal)a=max(a,.04f*min(1.f,s.spec)); float S0=a+d+t+1e-9f; pS=a/S0; pD=d/S0; pT=t/S0; }
  // f*|cos| と pdf
  V3 eval(V3 wiW,float&pdf)const{ V3 wi=f.local(wiW); pdf=0; float gz=dot(wiW,s.ng);
    if(wi.z>0){ if(gz<=0)return V3(0); V3 r(0); V3 h=norm(wi+wo); float D=ggxD(h,s.ax,s.ay),lo=ggxLambda(wo,s.ax,s.ay),li=ggxLambda(wi,s.ax,s.ay); float ch=max(0.f,dot(wi,h)); V3 F=s.F0+(V3(1)-s.F0)*schlickW(ch); if(!s.metal)F*=s.spec;
      r+=F*(D/((1+lo+li)*4*wo.z)); pdf+=pS*D/((1+lo)*4*wo.z);
      if(!s.metal){ r+=s.col*(V3(1)-Fo)*(INV_PI*wi.z); if(maxc(s.sheen)>0){float d=charlieD(h.z,s.sheenR);r+=s.sheen*(d*wi.z/(4*(wi.z+wo.z-wi.z*wo.z)));} pdf+=pD*INV_PI*wi.z; }
      return r; }
    if(wi.z<0&&pT>0){ if(gz>=0)return V3(0); pdf=pT*INV_PI*-wi.z; return s.trans*(V3(1)-Fo)*(INV_PI*-wi.z); } return V3(0); }
  bool sample(Rng&r,V3&wiW,V3&w,float&pdf)const{ float u=r.f(),a=r.f(),b=r.f(); V3 wi; if(u<pS){V3 h=ggxVNDF(wo,s.ax,s.ay,a,b);wi=h*(2*dot(wo,h))-wo;if(wi.z<=0)return false;}else if(u<pS+pD)wi=cosHemi(a,b);else{wi=cosHemi(a,b);wi.z=-wi.z;} wiW=norm(f.world(wi)); V3 v=eval(wiW,pdf); if(pdf<1e-9f)return false; w=v/pdf; return true; }
};
// ---- 髪（Chiang ほか 2016 の近接場モデル）
namespace hair{
inline float I0(float x){float v=0,t=1;for(int i=0;i<10;i++){if(i)t*=x*x/(4.f*i*i);v+=t;}return v;}
inline float logI0(float x){return x>12?x+.5f*(-logf(2*PI)+logf(1/x)+1/(8*x)):logf(I0(x));}
inline float Mp(float ci,float co,float si,float so,float v){float a=ci*co/v,b=si*so/v;return v<=.1f?expf(logI0(a)-b-1/v+.6931f+logf(1/(2*v))):expf(-b)*I0(a)/(sinhf(1/v)*2*v);}
inline float Lg(float x,float s){x=fabsf(x);float e=expf(-x/s);return e/(s*sqr(1+e));} inline float LgC(float x,float s){return 1/(1+expf(-x/s));}
inline float TL(float x,float s,float a,float b){return Lg(x,s)/(LgC(b,s)-LgC(a,s));}
inline float sTL(float u,float s,float a,float b){float k=LgC(b,s)-LgC(a,s);float x=-s*logf(1/(u*k+LgC(a,s))-1);return clamp(x,a,b);}
inline float Phi(int p,float go,float gt){return 2*p*gt-2*go+p*PI;}
inline float Np(float phi,int p,float s,float go,float gt){float d=phi-Phi(p,go,gt);while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;return TL(d,s,-PI,PI);}
struct Bsdf{ float h,go,s,v[4]; V3 siga; float s2k[3],c2k[3]; Frame f; V3 wo; float so,co,phio; V3 ap[4]; float apPdf[4]; float gt;
  static V3 sigFromColor(V3 c,float bn){V3 l=vlog(vmax(c,V3(.002f)));float d=5.969f-.215f*bn+2.532f*bn*bn-10.73f*powf(bn,3)+5.574f*powf(bn,4)+.245f*powf(bn,5);l=l/d;return l*l;}
  Bsdf(V3 tang,V3 nn,float H,V3 col,float bm,float bn,float alpha,V3 woW):f(nn){ h=clamp(H,-.999f,.999f); f.t=norm(tang); f.n=norm(nn-f.t*dot(nn,f.t)); f.b=cross(f.n,f.t); siga=sigFromColor(col,bn); go=asinf(h);
    v[0]=sqr(.726f*bm+.812f*bm*bm+3.7f*powf(bm,20)); v[1]=.25f*v[0]; v[2]=4*v[0]; v[3]=v[2]; s=.626657069f*(.265f*bn+1.194f*bn*bn+5.372f*powf(bn,22));
    s2k[0]=sinf(alpha*PI/180); c2k[0]=sqrtf(1-sqr(s2k[0])); for(int i=1;i<3;i++){s2k[i]=2*c2k[i-1]*s2k[i-1];c2k[i]=sqr(c2k[i-1])-sqr(s2k[i-1]);}
    wo=f.local(woW); { float X=dot(woW,f.t),Y=dot(woW,f.b),Z=dot(woW,f.n); wo={X,Y,Z}; } so=clamp(wo.x,-1,1); co=sqrtf(max(0.f,1-so*so)); phio=atan2f(wo.z,wo.y);
    float eta=1.55f,st=so/eta,ct=sqrtf(1-st*st),etap=sqrtf(eta*eta-so*so)/max(1e-4f,co),sgt=h/etap,cgt=sqrtf(max(0.f,1-sgt*sgt)); gt=asinf(clamp(sgt,-1,1)); V3 T=vexp(siga*(-2*cgt/ct));
    float cgo=sqrtf(max(0.f,1-h*h)),F=fresnelD(max(1e-4f,co*cgo),eta); ap[0]=V3(F); ap[1]=T*sqr(1-F); ap[2]=ap[1]*T*F; ap[3]=ap[2]*F*T/vmax(V3(1)-T*F,V3(1e-4f)); float sm=0;for(int i=0;i<4;i++){apPdf[i]=lum(ap[i]);sm+=apPdf[i];}for(int i=0;i<4;i++)apPdf[i]/=sm; }
  void tilt(int p,float&sop,float&cop)const{ if(p==0){sop=so*c2k[1]-co*s2k[1];cop=co*c2k[1]+so*s2k[1];}else if(p==1){sop=so*c2k[0]+co*s2k[0];cop=co*c2k[0]-so*s2k[0];}else if(p==2){sop=so*c2k[2]+co*s2k[2];cop=co*c2k[2]-so*s2k[2];}else{sop=so;cop=co;} cop=fabsf(cop); }
  V3 eval(V3 wiW,float&pdf)const{ float si=clamp(dot(wiW,f.t),-1,1),ci=sqrtf(max(0.f,1-si*si)),phii=atan2f(dot(wiW,f.n),dot(wiW,f.b)),phi=phii-phio; V3 r(0);pdf=0; for(int p=0;p<3;p++){float a,b;tilt(p,a,b);float m=Mp(ci,b,si,a,v[p]),n=Np(phi,p,s,go,gt);r+=ap[p]*(m*n);pdf+=apPdf[p]*m*n;} float m=Mp(ci,co,si,so,v[3])/(2*PI); r+=ap[3]*m;pdf+=apPdf[3]*m; return r; }
  bool sample(Rng&R,V3&wiW,V3&w,float&pdf)const{ float u=R.f(); int p=0; for(;p<3;p++){if(u<apPdf[p])break;u-=apPdf[p];} float a,b;tilt(p,a,b); float u1=max(R.f(),1e-5f),u2=R.f(); float c=1+v[p]*logf(u1+(1-u1)*expf(-2/v[p])),sn=sqrtf(max(0.f,1-c*c)),cp=cosf(2*PI*u2); float si=clamp(-c*a+sn*cp*b,-1,1),ci=sqrtf(max(0.f,1-si*si)); float u3=clamp(R.f(),1e-5f,.99999f); float d=p<3?Phi(p,go,gt)+sTL(u3,s,-PI,PI):2*PI*u3; float ph=phio+d; wiW=norm(f.t*si+f.b*(ci*cosf(ph))+f.n*(ci*sinf(ph))); V3 v0=eval(wiW,pdf); if(!(pdf>1e-9f))return false; w=v0/pdf; return finite3(w); }
};}
