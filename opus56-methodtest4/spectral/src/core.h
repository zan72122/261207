// 基本型・乱数・8波長SIMD
#pragma once
#include <immintrin.h>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <algorithm>
#include <atomic>
#include <functional>
#include <map>
#include <string>
#include <thread>
#include <vector>
typedef float f8 __attribute__((vector_size(32)));
#define NL 8
constexpr float PI=3.14159265358979f, INVPI=0.318309886f;
static inline f8 F8(float x){return f8{x,x,x,x,x,x,x,x};}
static inline float hsum(f8 a){float s=0;for(int i=0;i<8;i++)s+=a[i];return s;}
static inline float havg(f8 a){return hsum(a)*0.125f;}
static inline float hmaxv(f8 a){float s=a[0];for(int i=1;i<8;i++)s=std::max(s,a[i]);return s;}
static inline f8 vmax(f8 a,f8 b){return (f8)_mm256_max_ps((__m256)a,(__m256)b);}
static inline f8 vmin(f8 a,f8 b){return (f8)_mm256_min_ps((__m256)a,(__m256)b);}
static inline f8 vsqrt(f8 a){return (f8)_mm256_sqrt_ps((__m256)a);}
static inline f8 exp8(f8 xx){ // Cephes 型の指数関数
  __m256 x=_mm256_min_ps(_mm256_max_ps((__m256)xx,_mm256_set1_ps(-87.f)),_mm256_set1_ps(87.f));
  __m256 fx=_mm256_round_ps(_mm256_mul_ps(x,_mm256_set1_ps(1.44269504088896341f)),_MM_FROUND_TO_NEAREST_INT|_MM_FROUND_NO_EXC);
  x=_mm256_fnmadd_ps(fx,_mm256_set1_ps(0.693359375f),x); x=_mm256_fnmadd_ps(fx,_mm256_set1_ps(-2.12194440e-4f),x);
  __m256 y=_mm256_set1_ps(1.9875691500E-4f);
  for(float c:{1.3981999507E-3f,8.3334519073E-3f,4.1665795894E-2f,1.6666665459E-1f,5.0000001201E-1f,1.f,1.f}) y=_mm256_fmadd_ps(y,x,_mm256_set1_ps(c));
  __m256i n=_mm256_slli_epi32(_mm256_add_epi32(_mm256_cvtps_epi32(fx),_mm256_set1_epi32(127)),23);
  return (f8)_mm256_mul_ps(y,_mm256_castsi256_ps(n));
}
static inline float sqr(float x){return x*x;}
static inline float clampf(float x,float a,float b){return x<a?a:(x>b?b:x);}
static inline float lerpf(float a,float b,float t){return a+(b-a)*t;}
static inline float smooth(float a,float b,float x){float t=clampf((x-a)/(b-a),0,1);return t*t*(3-2*t);}
struct V3{float x=0,y=0,z=0; float&operator[](int i){return (&x)[i];} float operator[](int i)const{return (&x)[i];}};
static inline V3 operator+(V3 a,V3 b){return{a.x+b.x,a.y+b.y,a.z+b.z};}
static inline V3 operator-(V3 a,V3 b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
static inline V3 operator-(V3 a){return{-a.x,-a.y,-a.z};}
static inline V3 operator*(V3 a,float s){return{a.x*s,a.y*s,a.z*s};}
static inline V3 operator*(float s,V3 a){return a*s;}
static inline V3 operator*(V3 a,V3 b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
static inline float dot(V3 a,V3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V3 cross(V3 a,V3 b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static inline float len(V3 a){return std::sqrt(dot(a,a));}
static inline V3 norm(V3 a){float l=len(a);return l>1e-20f?a*(1/l):V3{0,1,0};}
struct Frame{V3 s,t,n; Frame(){} explicit Frame(V3 n_):n(n_){float sg=std::copysign(1.f,n.z),a=-1/(sg+n.z),b=n.x*n.y*a; s={1+sg*n.x*n.x*a,sg*b,-sg*n.x}; t={b,sg+n.y*n.y*a,-n.y};}
  Frame(V3 n_,V3 tan):n(n_){s=tan-n*dot(n,tan); if(dot(s,s)<1e-12f){*this=Frame(n_);return;} s=norm(s); t=cross(n,s);}
  V3 to(V3 v)const{return{dot(v,s),dot(v,t),dot(v,n)};} V3 from(V3 v)const{return s*v.x+t*v.y+n*v.z;}};
static inline uint32_t hash32(uint32_t x){x^=x>>16;x*=0x7feb352dU;x^=x>>15;x*=0x846ca68bU;x^=x>>16;return x;}
static inline uint32_t hcomb(uint32_t a,uint32_t b){return hash32(a^(b+0x9e3779b9u+(a<<6)+(a>>2)));}
struct Rng{uint64_t s=1; void seed(uint64_t a){s=a*0x9E3779B97F4A7C15ull+0x1234567;next();next();}
  uint32_t next(){uint64_t o=s;s=o*6364136223846793005ull+1442695040888963407ull;uint32_t x=(uint32_t)(((o>>18)^o)>>27),r=(uint32_t)(o>>59);return (x>>r)|(x<<((-r)&31));}
  float f(){return (next()>>8)*(1.f/16777216.f);}};
static inline uint32_t rev32(uint32_t x){x=__builtin_bswap32(x);x=((x&0x0f0f0f0f)<<4)|((x>>4)&0x0f0f0f0f);x=((x&0x33333333)<<2)|((x>>2)&0x33333333);x=((x&0x55555555)<<1)|((x>>1)&0x55555555);return x;}
static inline uint32_t lkh(uint32_t x,uint32_t s){x+=s;x^=x*0x6c50b47cu;x^=x*0xb82f1e52u;x^=x*0xc7afe638u;x^=x*0x8d22f6e6u;return x;}
struct Sampler{ // Owen スクランブル付き (0,2) 列を次元ごとに詰めたもの
  uint32_t px,idx,dim=0; Rng rng;
  Sampler(uint32_t p,uint32_t i):px(p),idx(i){rng.seed(((uint64_t)hash32(p)<<32)^hash32(i*2654435761u+17));}
  void get2(float&a,float&b){ if(dim>40){a=rng.f();b=rng.f();return;} uint32_t h=hcomb(hash32(px),dim++); uint32_t i=rev32(lkh(rev32(idx),h)); uint32_t x=rev32(i),y=0; for(uint32_t c=1u<<31,k=i;k;k>>=1,c^=c>>1) if(k&1) y^=c;
    x=rev32(lkh(rev32(x),hash32(h^0x5bd1e995))); y=rev32(lkh(rev32(y),hash32(h^0x1b873593))); a=(x>>8)*(1.f/16777216.f); b=(y>>8)*(1.f/16777216.f);}
  float get1(){float a,b;get2(a,b);return a;}};
static inline V3 cosHemi(float u,float v){float r=std::sqrt(u),p=2*PI*v;return{r*std::cos(p),r*std::sin(p),std::sqrt(std::max(0.f,1-u))};}
static inline V3 uniSphere(float u,float v){float z=1-2*u,r=std::sqrt(std::max(0.f,1-z*z)),p=2*PI*v;return{r*std::cos(p),r*std::sin(p),z};}
extern int gThreads;
static inline void parFor(int n,int chunk,const std::function<void(int,int,int)>&f){std::atomic<int> c{0};std::vector<std::thread> th;auto w=[&](int t){for(;;){int a=c.fetch_add(chunk);if(a>=n)break;f(a,std::min(n,a+chunk),t);}};for(int t=1;t<gThreads;t++)th.emplace_back(w,t);w(0);for(auto&t:th)t.join();}
