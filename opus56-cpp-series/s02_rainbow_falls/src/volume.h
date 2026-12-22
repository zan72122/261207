// volume.h — participating media on dense grids (cloud pool, aerated waterfall, distant cumulus):
// macro-cell majorants for delta / ratio tracking, a cached optical depth towards the sun, and per-voxel OKLCH tint
#pragma once
#include "core.h"
#include <array>
struct VolGrid { std::string name; vec3 lo; float h=.02f; int nx=0,ny=0,nz=0; std::vector<uint8_t> d,hue,amt; // density, rainbow coordinate, tint strength
  float smax=30,g=.8f; static constexpr int M=8; int mx=0,my=0,mz=0; std::vector<uint8_t> mj; int sx=0,sy=0,sz=0; float sh=0; std::vector<float> tau; vec3 white{.997f,.9975f,.998f}; int pal=0;/* 0 spectrum, 1 cloud pastels */ std::array<vec3,256> lut{},lutR{};
  size_t id(int i,int j,int k)const{return ((size_t)k*ny+j)*nx+i;}
  vec3 hi()const{return lo+vec3(nx-1,ny-1,nz-1)*h;} vec3 at(int i,int j,int k)const{return lo+vec3(i,j,k)*h;}
  void alloc(const std::string&n,vec3 l,vec3 u,float H){name=n;lo=l;h=H;nx=int((u.x-l.x)/H)+2;ny=int((u.y-l.y)/H)+2;nz=int((u.z-l.z)/H)+2;d.assign((size_t)nx*ny*nz,0);}
  float dens(vec3 p)const{vec3 q=(p-lo)/h;if(!(q.x>=0&&q.y>=0&&q.z>=0&&q.x<nx-1&&q.y<ny-1&&q.z<nz-1))return 0;int i=q.x,j=q.y,k=q.z;float a=q.x-i,b=q.y-j,c=q.z-k;const uint8_t*D=&d[id(i,j,k)];size_t Y=nx,Z=(size_t)nx*ny;
    float x0=D[0]+(D[1]-D[0])*a,x1=D[Y]+(D[Y+1]-D[Y])*a,x2=D[Z]+(D[Z+1]-D[Z])*a,x3=D[Z+Y]+(D[Z+Y+1]-D[Z+Y])*a;float y0=x0+(x1-x0)*b,y1=x2+(x3-x2)*b;return (y0+(y1-y0)*c)*(1/255.f);}
  vec3 grad(vec3 p,float e)const{return vec3(dens(p+vec3(e,0,0))-dens(p-vec3(e,0,0)),dens(p+vec3(0,e,0))-dens(p-vec3(0,e,0)),dens(p+vec3(0,0,e))-dens(p-vec3(0,0,e)));}
  bool clip(vec3 o,vec3 dir,float&t0,float&t1)const{vec3 H=hi();for(int k=0;k<3;k++){float iv=1/(std::fabs(dir[k])<1e-9f?std::copysign(1e-9f,dir[k]):dir[k]);float a=(lo[k]-o[k])*iv,b=(H[k]-o[k])*iv;if(a>b)std::swap(a,b);t0=std::max(t0,a);t1=std::min(t1,b);}return t0<t1;}
  // walk the macro cells: f(tEnter,tExit,majorant 0..255) -> true to stop
  template<class F> void dda(vec3 o,vec3 dir,float t0,float t1,F f)const{if(!clip(o,dir,t0,t1))return;float cs=M*h;vec3 p=(o+dir*(t0+1e-5f)-lo)/cs;int c[3]={std::clamp((int)p.x,0,mx-1),std::clamp((int)p.y,0,my-1),std::clamp((int)p.z,0,mz-1)},st[3],n[3]={mx,my,mz};float tn[3],dt[3];
    for(int k=0;k<3;k++){float dk=dir[k];st[k]=dk>=0?1:-1;float iv=1/(std::fabs(dk)<1e-9f?1e-9f:std::fabs(dk));dt[k]=cs*iv;float b=(c[k]+(dk>=0?1:0))*cs+lo[k];tn[k]=std::fabs(b-o[k])*((b-o[k])*st[k]>=0?1.f:-1.f)*iv;}
    float t=t0;while(true){int a=tn[0]<tn[1]?(tn[0]<tn[2]?0:2):(tn[1]<tn[2]?1:2);float te=std::min(tn[a],t1);int m=mj[((size_t)c[2]*my+c[1])*mx+c[0]];if(te>t){if(f(t,te,m))return;t=te;}if(te>=t1)return;c[a]+=st[a];if(c[a]<0||c[a]>=n[a])return;tn[a]+=dt[a];}}
  template<class R> bool sample(vec3 o,vec3 dir,float tmax,float k,R&rng,float&tHit)const{bool hit=false;dda(o,dir,0,tmax,[&](float a,float b,int m){if(!m)return false;float mu=smax*k*m*(1/255.f);float t=a;while(true){t-=std::log(std::max(1e-7f,1-rng()))/mu;if(t>=b)return false;if(rng()*m<dens(o+dir*t)*255.f){tHit=t;hit=true;return true;}}});return hit;}
  template<class R> float transmit(vec3 o,vec3 dir,float tmax,float k,R&rng)const{float T=1;dda(o,dir,0,tmax,[&](float a,float b,int m){if(!m)return false;float mu=smax*k*m*(1/255.f);float t=a;while(true){t-=std::log(std::max(1e-7f,1-rng()))/mu;if(t>=b)return false;T*=1-std::min(1.f,dens(o+dir*t)*255.f/m);if(T<.1f){if(rng()>.5f){T=0;return true;}T*=2;}}});return T;}
  float sunTau(vec3 p,vec3 sun)const{float t0=0,t1=1e9f;if(!clip(p,sun,t0,t1))return 0;p=p+sun*(t0+1e-4f);vec3 q=(p-lo)/sh;int i=std::clamp((int)q.x,0,sx-2),j=std::clamp((int)q.y,0,sy-2),k=std::clamp((int)q.z,0,sz-2);float a=sat(q.x-i),b=sat(q.y-j),c=sat(q.z-k);auto G=[&](int x,int y,int z){return tau[((size_t)z*sy+y)*sx+x];};
    return mix(mix(mix(G(i,j,k),G(i+1,j,k),a),mix(G(i,j+1,k),G(i+1,j+1,k),a),b),mix(mix(G(i,j,k+1),G(i+1,j,k+1),a),mix(G(i,j+1,k+1),G(i+1,j+1,k+1),a),b),c);}
  vec3 albedo(vec3 p)const{if(amt.empty())return white;vec3 q=(p-lo)/h;int i=std::clamp((int)(q.x+.5f),0,nx-1),j=std::clamp((int)(q.y+.5f),0,ny-1),k=std::clamp((int)(q.z+.5f),0,nz-1);size_t w=id(i,j,k);float a=amt[w]*(1/255.f);if(a<=0)return white;return mix(white,lut[hue[w]],a);}
  vec3 reflect(vec3 p)const{vec3 w0(.93f,.94f,.95f);if(amt.empty())return w0;vec3 q=(p-lo)/h;int i=std::clamp((int)(q.x+.5f),0,nx-1),j=std::clamp((int)(q.y+.5f),0,ny-1),k=std::clamp((int)(q.z+.5f),0,nz-1);size_t w=id(i,j,k);return mix(w0,lutR[hue[w]],amt[w]*(1/255.f));}
  void finish(vec3 sun);
};
vec3 rainbowReflect(float u); // u 0 red .. 1 violet, authored in OKLCH
vec3 cloudReflect(float u); // the same order in milky pastels: stays clean in shade
vec3 albedoFromReflect(vec3 A); // single-scattering albedo that gives diffuse reflectance A
bool loadVol(const std::string&k,VolGrid&v); void saveVol(const std::string&k,const VolGrid&v);
