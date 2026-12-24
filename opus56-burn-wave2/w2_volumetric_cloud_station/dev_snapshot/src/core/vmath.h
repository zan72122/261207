#pragma once
inline int clampi(int x,int a,int b){return x<a?a:(x>b?b:x);}
// 基本数学: ベクトル・行列・乱数・ハッシュ
#include <cmath>
#include <cstdint>
#include <algorithm>
#include <vector>
#include <string>
#include <functional>
#include <thread>
#include <atomic>
constexpr float PI=3.14159265358979f, TAU=6.28318530717959f;
struct V2{float x=0,y=0; V2()=default; V2(float a,float b):x(a),y(b){} 
  V2 operator+(V2 o)const{return{x+o.x,y+o.y};} V2 operator-(V2 o)const{return{x-o.x,y-o.y};} V2 operator*(float s)const{return{x*s,y*s};}};
struct V3{float x=0,y=0,z=0; V3()=default; V3(float a,float b,float c):x(a),y(b),z(c){} explicit V3(float a):x(a),y(a),z(a){}
  V3 operator+(V3 o)const{return{x+o.x,y+o.y,z+o.z};} V3 operator-(V3 o)const{return{x-o.x,y-o.y,z-o.z};}
  V3 operator*(V3 o)const{return{x*o.x,y*o.y,z*o.z};} V3 operator*(float s)const{return{x*s,y*s,z*s};} V3 operator/(float s)const{float i=1/s;return{x*i,y*i,z*i};}
  V3 operator/(V3 o)const{return{x/o.x,y/o.y,z/o.z};}
  V3 operator-()const{return{-x,-y,-z};} V3& operator+=(V3 o){x+=o.x;y+=o.y;z+=o.z;return*this;} V3& operator-=(V3 o){x-=o.x;y-=o.y;z-=o.z;return*this;} V3& operator*=(V3 o){x*=o.x;y*=o.y;z*=o.z;return*this;} V3& operator*=(float s){x*=s;y*=s;z*=s;return*this;}
  float& operator[](int i){return (&x)[i];} float operator[](int i)const{return (&x)[i];}};
inline V3 operator*(float s,V3 a){return a*s;}
inline float dot(V3 a,V3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}
inline V3 cross(V3 a,V3 b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
inline float len(V3 a){return std::sqrt(dot(a,a));} inline float len2(V3 a){return dot(a,a);} 
inline V3 norm(V3 a){float l=len(a);return l>1e-20f?a/l:V3(0,1,0);} 
inline float len(V2 a){return std::sqrt(a.x*a.x+a.y*a.y);} 
inline V3 vmin(V3 a,V3 b){return{std::min(a.x,b.x),std::min(a.y,b.y),std::min(a.z,b.z)};}
inline V3 vmax(V3 a,V3 b){return{std::max(a.x,b.x),std::max(a.y,b.y),std::max(a.z,b.z)};}
inline V3 vabs(V3 a){return{std::fabs(a.x),std::fabs(a.y),std::fabs(a.z)};}
inline V3 vexp(V3 a){return{std::exp(a.x),std::exp(a.y),std::exp(a.z)};}
inline float maxc(V3 a){return std::max(a.x,std::max(a.y,a.z));} inline float avg(V3 a){return(a.x+a.y+a.z)/3;} 
inline float lum(V3 c){return .2126f*c.x+.7152f*c.y+.0722f*c.z;}
template<class T> inline T lerp(T a,T b,float t){return a*(1-t)+b*t;}
inline float clampf(float x,float a,float b){return x<a?a:(x>b?b:x);} inline float sat(float x){return clampf(x,0,1);} 
inline float smooth(float a,float b,float x){float t=sat((x-a)/(b-a));return t*t*(3-2*t);} 
inline float remap(float x,float a,float b,float c,float d){return c+(x-a)/(b-a)*(d-c);} 
inline float sqr(float x){return x*x;} inline float fract(float x){return x-std::floor(x);} 
inline float smin(float a,float b,float k){float h=std::max(k-std::fabs(a-b),0.f)/k;return std::min(a,b)-h*h*k*.25f;} 
inline float smax(float a,float b,float k){return -smin(-a,-b,k);} 
inline float radians(float d){return d*PI/180;}
struct M34{V3 a{1,0,0},b{0,1,0},c{0,0,1},t{0,0,0};
  V3 pt(V3 p)const{return a*p.x+b*p.y+c*p.z+t;} V3 dir(V3 p)const{return a*p.x+b*p.y+c*p.z;}
  M34 operator*(const M34&o)const{M34 r;r.a=dir(o.a);r.b=dir(o.b);r.c=dir(o.c);r.t=pt(o.t);return r;}
  float det()const{return dot(a,cross(b,c));}
  M34 inv()const{float d=1/det();V3 r0=cross(b,c)*d,r1=cross(c,a)*d,r2=cross(a,b)*d;M34 r;r.a={r0.x,r1.x,r2.x};r.b={r0.y,r1.y,r2.y};r.c={r0.z,r1.z,r2.z};r.t=r.dir(t)*-1.f;return r;}
  V3 nrm(V3 n)const{V3 r=cross(b,c)*n.x+cross(c,a)*n.y+cross(a,b)*n.z; float d=det(); return norm(d<0?-r:r);} };
inline M34 T(V3 t){M34 m;m.t=t;return m;} inline M34 T(float x,float y,float z){return T(V3(x,y,z));}
inline M34 Sc(V3 s){M34 m;m.a={s.x,0,0};m.b={0,s.y,0};m.c={0,0,s.z};return m;} inline M34 Sc(float s){return Sc(V3(s,s,s));}
inline M34 Ry(float a){float c=cosf(a),s=sinf(a);M34 m;m.a={c,0,-s};m.c={s,0,c};return m;} // +Zが+Xへ回る向き
inline M34 Rx(float a){float c=cosf(a),s=sinf(a);M34 m;m.b={0,c,s};m.c={0,-s,c};return m;}
inline M34 Rz(float a){float c=cosf(a),s=sinf(a);M34 m;m.a={c,s,0};m.b={-s,c,0};return m;}
inline M34 frameY(V3 o,V3 up,V3 fwd){ // +Y=up, +Z≈fwd
  M34 m; m.b=norm(up); V3 x=cross(m.b,fwd); if(len2(x)<1e-10f)x=cross(m.b,std::fabs(m.b.x)<.9f?V3(1,0,0):V3(0,0,1)); m.a=norm(x); m.c=cross(m.a,m.b); m.t=o; return m;}
inline void onb(V3 n,V3&t,V3&b){float s=n.z>=0?1.f:-1.f,a=-1/(s+n.z),c=n.x*n.y*a;t={1+s*n.x*n.x*a,s*c,-s*n.x};b={c,s+n.y*n.y*a,-n.y};}
struct Box3{V3 lo{1e30f,1e30f,1e30f},hi{-1e30f,-1e30f,-1e30f}; void add(V3 p){lo=vmin(lo,p);hi=vmax(hi,p);} void add(const Box3&b){if(b.lo.x<=b.hi.x){lo=vmin(lo,b.lo);hi=vmax(hi,b.hi);}} V3 c()const{return(lo+hi)*.5f;} V3 size()const{return hi-lo;} bool ok()const{return lo.x<=hi.x;}
  Box3 xf(const M34&m)const{Box3 r;for(int i=0;i<8;i++)r.add(m.pt({i&1?hi.x:lo.x,i&2?hi.y:lo.y,i&4?hi.z:lo.z}));return r;}
  bool hit(V3 o,V3 id,float&t0,float&t1)const{for(int k=0;k<3;k++){float a=(lo[k]-o[k])*id[k],b=(hi[k]-o[k])*id[k];if(a>b)std::swap(a,b);t0=std::max(t0,a);t1=std::min(t1,b);}return t0<t1;}};
// ---- ハッシュ・乱数 ----
inline uint32_t hash32(uint32_t x){x^=x>>16;x*=0x7feb352dU;x^=x>>15;x*=0x846ca68bU;x^=x>>16;return x;}
inline uint32_t hash2(uint32_t a,uint32_t b){return hash32(a*0x9E3779B1u^hash32(b+0x85ebca6bU));}
inline uint32_t hash3(int a,int b,int c){return hash2((uint32_t)a,hash2((uint32_t)b,(uint32_t)c));}
inline float h2f(uint32_t h){return (h>>8)*(1.f/16777216.f);}
struct Rng{uint64_t s; explicit Rng(uint64_t seed=1){s=seed*0x9E3779B97F4A7C15ull+0x1234567ull;next();next();}
  uint32_t next(){s=s*6364136223846793005ull+1442695040888963407ull;uint32_t x=(uint32_t)(((s>>18)^s)>>27),r=(uint32_t)(s>>59);return(x>>r)|(x<<((32-r)&31));}
  float u(){return h2f(next());} float r(float a,float b){return a+(b-a)*u();} int i(int n){return n>0?(int)(next()%(uint32_t)n):0;} bool p(float pr){return u()<pr;}
  float g(){float a=std::max(u(),1e-7f),b=u();return sqrtf(-2*logf(a))*cosf(TAU*b);} 
  V3 sph(){float z=r(-1,1),a=u()*TAU,q=sqrtf(std::max(0.f,1-z*z));return{q*cosf(a),z,q*sinf(a)};} 
  Rng fork(uint32_t k){return Rng(((uint64_t)hash2(next(),k)<<32)|hash2(k,next()));}
  template<class T> const T& pick(const std::vector<T>&v){return v[i((int)v.size())];}};
// ---- 並列 ----
extern int g_threads;
template<class F> void parFor(int n,F f,int grain=1){ int nt=std::max(1,g_threads); if(nt==1||n<=grain){for(int i=0;i<n;i++)f(i);return;} std::atomic<int> at{0}; std::vector<std::thread> th; auto w=[&]{for(;;){int i=at.fetch_add(grain);if(i>=n)return;int e=std::min(n,i+grain);for(;i<e;i++)f(i);}}; for(int t=1;t<nt;t++)th.emplace_back(w); w(); for(auto&t:th)t.join(); }
