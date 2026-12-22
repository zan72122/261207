// core.h — vectors, transforms, RNG/QMC, noise, OKLCH colour
#pragma once
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <algorithm>
#include <array>
#include <functional>
#include <memory>
#include <string>
#include <vector>
#include <tbb/parallel_for.h>
#include <tbb/blocked_range.h>

constexpr float PI = 3.14159265358979f, INVPI = 0.31830988618379f, INF = 1e30f;
struct vec2 { float x=0,y=0; vec2(){} vec2(float a,float b):x(a),y(b){} };
struct vec3 {
  float x=0,y=0,z=0;
  vec3(){} explicit vec3(float a):x(a),y(a),z(a){} vec3(float a,float b,float c):x(a),y(b),z(c){}
  float& operator[](int i){return (&x)[i];} float operator[](int i)const{return (&x)[i];}
};
struct vec4 { float x=0,y=0,z=0,w=0; vec4(){} vec4(float a,float b,float c,float d):x(a),y(b),z(c),w(d){} vec4(vec3 v,float d):x(v.x),y(v.y),z(v.z),w(d){} vec3 xyz()const{return {x,y,z};} };
#define OP3(o) inline vec3 operator o(vec3 a,vec3 b){return {a.x o b.x,a.y o b.y,a.z o b.z};} \
 inline vec3 operator o(vec3 a,float b){return {a.x o b,a.y o b,a.z o b};} inline vec3 operator o(float a,vec3 b){return {a o b.x,a o b.y,a o b.z};} \
 inline vec3& operator o##=(vec3&a,vec3 b){a=a o b;return a;} inline vec3& operator o##=(vec3&a,float b){a=a o b;return a;}
OP3(+) OP3(-) OP3(*) OP3(/)
inline vec3 operator-(vec3 a){return {-a.x,-a.y,-a.z};}
inline vec2 operator+(vec2 a,vec2 b){return {a.x+b.x,a.y+b.y};} inline vec2 operator-(vec2 a,vec2 b){return {a.x-b.x,a.y-b.y};} inline vec2 operator*(vec2 a,float b){return {a.x*b,a.y*b};}
inline float dot(vec3 a,vec3 b){return a.x*b.x+a.y*b.y+a.z*b.z;} inline float dot(vec2 a,vec2 b){return a.x*b.x+a.y*b.y;}
inline float absdot(vec3 a,vec3 b){return std::fabs(dot(a,b));}
inline vec3 cross(vec3 a,vec3 b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
inline float length2(vec3 a){return dot(a,a);} inline float length(vec3 a){return std::sqrt(dot(a,a));} inline float length(vec2 a){return std::sqrt(dot(a,a));}
inline vec3 normalize(vec3 a){float l=length(a);return l>1e-20f?a/l:vec3(0,1,0);}
inline vec3 vexp(vec3 a){return {std::exp(a.x),std::exp(a.y),std::exp(a.z)};}
inline vec3 vmin(vec3 a,vec3 b){return {std::min(a.x,b.x),std::min(a.y,b.y),std::min(a.z,b.z)};}
inline vec3 vmax(vec3 a,vec3 b){return {std::max(a.x,b.x),std::max(a.y,b.y),std::max(a.z,b.z)};}
inline vec3 vabs(vec3 a){return {std::fabs(a.x),std::fabs(a.y),std::fabs(a.z)};}
inline float maxc(vec3 a){return std::max(a.x,std::max(a.y,a.z));} inline float minc(vec3 a){return std::min(a.x,std::min(a.y,a.z));}
inline float lum(vec3 c){return .2126f*c.x+.7152f*c.y+.0722f*c.z;} inline float avg(vec3 c){return (c.x+c.y+c.z)/3;}
inline float clampf(float x,float a,float b){return x<a?a:(x>b?b:x);} inline float sat(float x){return clampf(x,0,1);}
inline float mix(float a,float b,float t){return a+(b-a)*t;} inline vec3 mix(vec3 a,vec3 b,float t){return a+(b-a)*t;} inline vec2 mix(vec2 a,vec2 b,float t){return a+(b-a)*t;}
inline float smooth(float a,float b,float x){float t=sat((x-a)/(b-a));return t*t*(3-2*t);}
inline float sqr(float x){return x*x;} inline float fract(float x){return x-std::floor(x);}
inline vec3 reflect(vec3 d,vec3 n){return d-n*(2*dot(d,n));}
inline float gauss(float x,float s){return std::exp(-.5f*sqr(x/s));}
struct Frame { vec3 t,b,n; Frame(){} explicit Frame(vec3 N):n(N){ float s=std::copysign(1.f,n.z),a=-1/(s+n.z),c=n.x*n.y*a; t={1+s*n.x*n.x*a,s*c,-s*n.x}; b={c,s+n.y*n.y*a,-n.y}; }
  Frame(vec3 N,vec3 T):n(N){ vec3 q=T-N*dot(T,N); if(length2(q)<1e-12f){*this=Frame(N);return;} t=normalize(q); b=cross(n,t);} 
  vec3 toWorld(vec3 v)const{return t*v.x+b*v.y+n*v.z;} vec3 toLocal(vec3 v)const{return {dot(v,t),dot(v,b),dot(v,n)};} };
// 3x4 affine
struct Xf { vec3 c0{1,0,0},c1{0,1,0},c2{0,0,1},t{0,0,0};
  vec3 vec(vec3 v)const{return c0*v.x+c1*v.y+c2*v.z;} vec3 pt(vec3 v)const{return vec(v)+t;}
  vec3 nrm(vec3 v)const{ vec3 a=cross(c1,c2),b=cross(c2,c0),c=cross(c0,c1); float d=dot(c0,a); return (a*v.x+b*v.y+c*v.z)*(d<0?-1.f:1.f);} };
inline Xf operator*(const Xf&a,const Xf&b){Xf r;r.c0=a.vec(b.c0);r.c1=a.vec(b.c1);r.c2=a.vec(b.c2);r.t=a.pt(b.t);return r;}
inline Xf xfT(vec3 t){Xf r;r.t=t;return r;} inline Xf xfS(vec3 s){Xf r;r.c0={s.x,0,0};r.c1={0,s.y,0};r.c2={0,0,s.z};return r;} inline Xf xfS(float s){return xfS(vec3(s));}
inline Xf xfR(vec3 ax,float a){ax=normalize(ax);float c=std::cos(a),s=std::sin(a);auto R=[&](vec3 v){return v*c+cross(ax,v)*s+ax*(dot(ax,v)*(1-c));};Xf r;r.c0=R({1,0,0});r.c1=R({0,1,0});r.c2=R({0,0,1});return r;}
inline Xf xfInv(const Xf&m){ vec3 a=cross(m.c1,m.c2),b=cross(m.c2,m.c0),c=cross(m.c0,m.c1); float d=1/dot(m.c0,a); a*=d;b*=d;c*=d; Xf r; r.c0={a.x,b.x,c.x}; r.c1={a.y,b.y,c.y}; r.c2={a.z,b.z,c.z}; r.t=-r.vec(m.t); return r;}
inline Xf xfBasis(vec3 x,vec3 y,vec3 z,vec3 t){Xf r;r.c0=x;r.c1=y;r.c2=z;r.t=t;return r;}
inline Xf xfAlign(vec3 pos,vec3 up,float scale,float spin){Frame f(normalize(up));vec3 x=f.t*std::cos(spin)+f.b*std::sin(spin);vec3 z=cross(x,f.n);return xfBasis(x*scale,f.n*scale,z*scale,pos);} // local +Y -> up

// ---- hashing / RNG ----
inline uint32_t hash32(uint32_t x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}
inline uint32_t hashc(uint32_t a,uint32_t b){return hash32(a^(b+0x9e3779b9u+(a<<6)+(a>>2)));}
inline float u2f(uint32_t x){return (x>>8)*(1.f/16777216.f);}
struct Rng { uint64_t s; explicit Rng(uint64_t seed=1){s=seed*0x9E3779B97F4A7C15ull+0xD1B54A32D192ED03ull;next();next();}
  uint32_t next(){uint64_t o=s;s=o*6364136223846793005ull+1442695040888963407ull;uint32_t x=uint32_t(((o>>18)^o)>>27),r=uint32_t(o>>59);return (x>>r)|(x<<((-r)&31));}
  float f(){return u2f(next());} float f(float a,float b){return a+(b-a)*f();} float n(){float u=std::max(f(),1e-7f),v=f();return std::sqrt(-2*std::log(u))*std::cos(2*PI*v);} 
  int i(int n){return int(uint64_t(next())*n>>32);} };
// Owen-scrambled Sobol (0,2) pairs, padded
inline uint32_t revbits(uint32_t x){x=(x<<16)|(x>>16);x=((x&0x00ff00ffu)<<8)|((x&0xff00ff00u)>>8);x=((x&0x0f0f0f0fu)<<4)|((x&0xf0f0f0f0u)>>4);x=((x&0x33333333u)<<2)|((x&0xccccccccu)>>2);x=((x&0x55555555u)<<1)|((x&0xaaaaaaaau)>>1);return x;}
inline uint32_t lkperm(uint32_t x,uint32_t s){x+=s;x^=x*0x6c50b47cu;x^=x*0xb82f1e52u;x^=x*0xc7afe638u;x^=x*0x8d22f6e6u;return x;}
inline uint32_t owen(uint32_t x,uint32_t s){return revbits(lkperm(revbits(x),s));}
inline uint32_t sobol1(uint32_t i){uint32_t r=0;for(uint32_t v=1u<<31;i;i>>=1,v^=v>>1)if(i&1)r^=v;return r;}
struct Sampler { uint32_t idx,seed; int dim=0; Rng rng; Sampler(uint32_t px,uint32_t py,uint32_t s,uint32_t frame):idx(s),seed(hashc(hashc(px,py),frame)),rng(((uint64_t)hashc(px*7919u+13,py)<<32)^(uint64_t)hashc(s,frame*31u+7)){}
  vec2 d2(){ if(dim>=40) return {rng.f(),rng.f()}; uint32_t h=hashc(seed,dim); dim+=2; uint32_t i=owen(idx,h); return {u2f(owen(revbits(i),hash32(h^0x1234567u))),u2f(owen(sobol1(i),hash32(h^0x89abcdeu)))}; }
  float d1(){return d2().x;} float r(){return rng.f();} };

// ---- noise ----
inline float hgrad(int x,int y,int z,float fx,float fy,float fz){uint32_t h=hash32((uint32_t)x*73856093u^(uint32_t)y*19349663u^(uint32_t)z*83492791u);
  static const float g[16][3]={{1,1,0},{-1,1,0},{1,-1,0},{-1,-1,0},{1,0,1},{-1,0,1},{1,0,-1},{-1,0,-1},{0,1,1},{0,-1,1},{0,1,-1},{0,-1,-1},{1,1,0},{-1,1,0},{0,-1,1},{0,-1,-1}}; const float*q=g[h&15];return q[0]*fx+q[1]*fy+q[2]*fz;}
#ifdef __AVX512VL__
#include <immintrin.h>
inline float noise(vec3 p){ // same lattice noise as the scalar version below, 8 corners at once
  int x=(int)std::floor(p.x),y=(int)std::floor(p.y),z=(int)std::floor(p.z);float fx=p.x-x,fy=p.y-y,fz=p.z-z;auto q=[](float t){return t*t*t*(t*(t*6-15)+10);};float u=q(fx),v=q(fy),w=q(fz);
  const __m256i ox=_mm256_setr_epi32(0,1,0,1,0,1,0,1),oy=_mm256_setr_epi32(0,0,1,1,0,0,1,1),oz=_mm256_setr_epi32(0,0,0,0,1,1,1,1);
  __m256i h=_mm256_xor_si256(_mm256_xor_si256(_mm256_mullo_epi32(_mm256_add_epi32(_mm256_set1_epi32(x),ox),_mm256_set1_epi32(73856093)),_mm256_mullo_epi32(_mm256_add_epi32(_mm256_set1_epi32(y),oy),_mm256_set1_epi32(19349663))),_mm256_mullo_epi32(_mm256_add_epi32(_mm256_set1_epi32(z),oz),_mm256_set1_epi32(83492791)));
  h=_mm256_xor_si256(h,_mm256_srli_epi32(h,16));h=_mm256_mullo_epi32(h,_mm256_set1_epi32(0x7feb352d));h=_mm256_xor_si256(h,_mm256_srli_epi32(h,15));h=_mm256_mullo_epi32(h,_mm256_set1_epi32((int)0x846ca68bu));h=_mm256_xor_si256(h,_mm256_srli_epi32(h,16));
  const __m256 gx0=_mm256_setr_ps(1,-1,1,-1,1,-1,1,-1),gx1=_mm256_setr_ps(0,0,0,0,1,-1,0,0),gy0=_mm256_setr_ps(1,1,-1,-1,0,0,0,0),gy1=_mm256_setr_ps(1,-1,1,-1,1,1,-1,-1),gz0=_mm256_setr_ps(0,0,0,0,1,1,-1,-1),gz1=_mm256_setr_ps(1,1,-1,-1,0,0,1,-1);
  __m256 dx=_mm256_sub_ps(_mm256_set1_ps(fx),_mm256_cvtepi32_ps(ox)),dy=_mm256_sub_ps(_mm256_set1_ps(fy),_mm256_cvtepi32_ps(oy)),dz=_mm256_sub_ps(_mm256_set1_ps(fz),_mm256_cvtepi32_ps(oz));
  __m256 g=_mm256_mul_ps(_mm256_permutex2var_ps(gx0,h,gx1),dx);g=_mm256_fmadd_ps(_mm256_permutex2var_ps(gy0,h,gy1),dy,g);g=_mm256_fmadd_ps(_mm256_permutex2var_ps(gz0,h,gz1),dz,g);
  __m128 lo=_mm256_castps256_ps128(g),hi=_mm256_extractf128_ps(g,1);__m128 a=_mm_add_ps(lo,_mm_mul_ps(_mm_sub_ps(hi,lo),_mm_set1_ps(w)));__m128 c=_mm_movehl_ps(a,a);a=_mm_add_ps(a,_mm_mul_ps(_mm_sub_ps(c,a),_mm_set1_ps(v)));float r0=_mm_cvtss_f32(a),r1=_mm_cvtss_f32(_mm_shuffle_ps(a,a,1));return r0+(r1-r0)*u;}
#else
inline float noise(vec3 p){ int x=(int)std::floor(p.x),y=(int)std::floor(p.y),z=(int)std::floor(p.z);float fx=p.x-x,fy=p.y-y,fz=p.z-z;auto q=[](float t){return t*t*t*(t*(t*6-15)+10);};float u=q(fx),v=q(fy),w=q(fz);
  auto G=[&](int i,int j,int k){return hgrad(x+i,y+j,z+k,fx-i,fy-j,fz-k);};
  return mix(mix(mix(G(0,0,0),G(1,0,0),u),mix(G(0,1,0),G(1,1,0),u),v),mix(mix(G(0,0,1),G(1,0,1),u),mix(G(0,1,1),G(1,1,1),u),v),w);} // ~[-1,1]
#endif
inline float fbm(vec3 p,int o=4,float g=.5f){float a=1,s=0;for(int i=0;i<o;i++){s+=a*noise(p);p=p*2.03f+vec3(17.1f,3.7f,9.2f);a*=g;}return s;}
inline float ridged(vec3 p,int o=4){float a=.5f,s=0;for(int i=0;i<o;i++){s+=a*(1-std::fabs(noise(p))*2);p=p*2.07f+vec3(5.3f,1.7f,8.8f);a*=.5f;}return s;}
inline vec3 hash3(int x,int y,int z){uint32_t h=hash32((uint32_t)x*73856093u^(uint32_t)y*19349663u^(uint32_t)z*83492791u);uint32_t a=hash32(h+1),b=hash32(h+2);return {u2f(h),u2f(a),u2f(b)};}
struct Vor{float f1,f2;vec3 id;vec3 c;}; // cellular
inline Vor worley(vec3 p,float jitter=1){int x=(int)std::floor(p.x),y=(int)std::floor(p.y),z=(int)std::floor(p.z);Vor r{9,9,{},{}};for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 h=hash3(x+i,y+j,z+k);vec3 c=vec3(x+i+.5f,y+j+.5f,z+k+.5f)+(h-.5f)*jitter;float d=length(c-p);if(d<r.f1){r.f2=r.f1;r.f1=d;r.id=h;r.c=c;}else if(d<r.f2)r.f2=d;}return r;}
inline vec3 gradNoise(const std::function<float(vec3)>&f,vec3 p,float e){return vec3(f(p+vec3(e,0,0))-f(p-vec3(e,0,0)),f(p+vec3(0,e,0))-f(p-vec3(0,e,0)),f(p+vec3(0,0,e))-f(p-vec3(0,0,e)))/(2*e);}
template<class F> inline vec3 bump(vec3 n,vec3 p,float e,F f){ // f: height in metres; returns perturbed normal
  Frame fr(n); float h0=f(p),hu=f(p+fr.t*e),hv=f(p+fr.b*e); return normalize(n-fr.t*((hu-h0)/e)-fr.b*((hv-h0)/e)); }

// ---- colour: every colour in the scene is authored in OKLCH ----
inline vec3 oklab2lin(vec3 c){float l=c.x+.3963377774f*c.y+.2158037573f*c.z,m=c.x-.1055613458f*c.y-.0638541728f*c.z,s=c.x-.0894841775f*c.y-1.2914855480f*c.z;l=l*l*l;m=m*m*m;s=s*s*s;
  return {4.0767416621f*l-3.3077115913f*m+.2309699292f*s,-1.2684380046f*l+2.6097574011f*m-.3413193965f*s,-.0041960863f*l-.7034186147f*m+1.7076147010f*s};}
inline vec3 lin2oklab(vec3 c){float l=std::cbrt(.4122214708f*c.x+.5363325363f*c.y+.0514459929f*c.z),m=std::cbrt(.2119034982f*c.x+.6806995451f*c.y+.1073969566f*c.z),s=std::cbrt(.0883024619f*c.x+.2817188376f*c.y+.6299787005f*c.z);
  return {.2104542553f*l+.7936177850f*m-.0040720468f*s,1.9779984951f*l-2.4285922050f*m+.4505937099f*s,.0259040371f*l+.7827717662f*m-.8086757660f*s};}
inline vec3 oklch(float L,float C,float hdeg){float h=hdeg*PI/180;vec3 r;for(int i=0;i<24;i++){r=oklab2lin({L,C*std::cos(h),C*std::sin(h)});if(minc(r)>=-1e-4f)break;C*=.95f;}return vmax(r,vec3(0.0002f));} // gamut-clip by chroma
inline vec3 lightcol(float C,float hdeg,float power){vec3 c=oklch(.8f,C,hdeg);return c*(power/lum(c));}
inline float lin2srgb(float x){x=sat(x);return x<=.0031308f?12.92f*x:1.055f*std::pow(x,1/2.4f)-.055f;}

template<class F> void pfor(size_t n,F f,size_t grain=1){tbb::parallel_for(tbb::blocked_range<size_t>(0,n,grain),[&](const tbb::blocked_range<size_t>&r){for(size_t i=r.begin();i<r.end();i++)f(i);});}
inline vec3 cosHemi(vec2 u){float r=std::sqrt(u.x),a=2*PI*u.y;return {r*std::cos(a),r*std::sin(a),std::sqrt(std::max(0.f,1-u.x))};}
inline vec3 uniSphere(vec2 u){float z=1-2*u.x,r=std::sqrt(std::max(0.f,1-z*z)),a=2*PI*u.y;return {r*std::cos(a),r*std::sin(a),z};}
inline vec2 uniDisk(vec2 u){float r=std::sqrt(u.x),a=2*PI*u.y;return {r*std::cos(a),r*std::sin(a)};}
