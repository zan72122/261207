// 数学・乱数・色の基礎
#pragma once
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <vector>
#include <string>
#include <map>
#include <algorithm>
#include <functional>
#include <thread>
#include <atomic>
#include <chrono>
using std::max; using std::min; using std::vector; using std::string;
constexpr float PI=3.14159265358979f, INV_PI=0.31830988618379f, INF=1e30f;
struct V3{ float x,y,z; V3(float a=0):x(a),y(a),z(a){} V3(float a,float b,float c):x(a),y(b),z(c){}
  float operator[](int i)const{return (&x)[i];} float& operator[](int i){return (&x)[i];}
  V3 operator+(V3 b)const{return{x+b.x,y+b.y,z+b.z};} V3 operator-(V3 b)const{return{x-b.x,y-b.y,z-b.z};} V3 operator-()const{return{-x,-y,-z};}
  V3 operator*(V3 b)const{return{x*b.x,y*b.y,z*b.z};} V3 operator*(float s)const{return{x*s,y*s,z*s};} V3 operator/(float s)const{float i=1/s;return{x*i,y*i,z*i};} V3 operator/(V3 b)const{return{x/b.x,y/b.y,z/b.z};}
  V3& operator+=(V3 b){x+=b.x;y+=b.y;z+=b.z;return*this;} V3& operator*=(V3 b){x*=b.x;y*=b.y;z*=b.z;return*this;} V3& operator*=(float s){x*=s;y*=s;z*=s;return*this;} };
inline V3 operator*(float s,V3 a){return a*s;}
inline float dot(V3 a,V3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}
inline V3 cross(V3 a,V3 b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
inline float len2(V3 a){return dot(a,a);} inline float len(V3 a){return sqrtf(dot(a,a));}
inline V3 norm(V3 a){float l=len(a);return l>0?a/l:V3(0,1,0);}
inline V3 vexp(V3 a){return{expf(a.x),expf(a.y),expf(a.z)};} inline V3 vlog(V3 a){return{logf(a.x),logf(a.y),logf(a.z)};}
inline V3 vmax(V3 a,V3 b){return{max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)};} inline V3 vmin(V3 a,V3 b){return{min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}
inline float maxc(V3 a){return max(a.x,max(a.y,a.z));} inline float avg(V3 a){return (a.x+a.y+a.z)/3;}
inline float lum(V3 a){return .2126f*a.x+.7152f*a.y+.0722f*a.z;}
template<class T> inline T mix(T a,T b,float t){return a*(1-t)+b*t;}
inline float clamp(float x,float a=0,float b=1){return x<a?a:x>b?b:x;}
inline float smooth(float a,float b,float x){x=clamp((x-a)/(b-a));return x*x*(3-2*x);}
inline float sqr(float x){return x*x;}
inline bool finite3(V3 a){return std::isfinite(a.x)&&std::isfinite(a.y)&&std::isfinite(a.z);}
struct Frame{ V3 t,b,n; Frame(V3 N):n(N){ float s=copysignf(1.f,n.z),a=-1/(s+n.z),c=n.x*n.y*a; t={1+s*n.x*n.x*a,s*c,-s*n.x}; b={c,s+n.y*n.y*a,-n.y}; }
  V3 world(V3 v)const{return t*v.x+b*v.y+n*v.z;} V3 local(V3 v)const{return{dot(v,t),dot(v,b),dot(v,n)};} };
struct Rng{ uint64_t s,inc; static uint64_t sm(uint64_t z){z+=0x9E3779B97F4A7C15ull;z=(z^(z>>30))*0xBF58476D1CE4E5B9ull;z=(z^(z>>27))*0x94D049BB133111EBull;return z^(z>>31);} Rng(uint64_t seed=1,uint64_t seq=1){s=sm(sm(seed)+seq);inc=(sm(seq^0x51ED27ull)<<1)|1;u32();}
  uint32_t u32(){uint64_t o=s;s=o*6364136223846793005ull+inc;uint32_t x=((o>>18)^o)>>27,r=o>>59;return(x>>r)|(x<<((-r)&31));}
  float f(){return (u32()>>8)*0x1p-24f;} };
inline uint32_t hash32(uint32_t x){x^=x>>16;x*=0x7feb352d;x^=x>>15;x*=0x846ca68b;x^=x>>16;return x;}
inline float hashf(uint32_t x){return (hash32(x)>>8)*0x1p-24f;}
inline V3 cosHemi(float u,float v){float r=sqrtf(u),p=2*PI*v;return{r*cosf(p),r*sinf(p),sqrtf(max(0.f,1-u))};}
inline V3 uniSphere(float u,float v){float z=1-2*u,r=sqrtf(max(0.f,1-z*z)),p=2*PI*v;return{r*cosf(p),r*sinf(p),z};}
// ---- 色：全ての色は OKLCH で与える
inline V3 oklab2rgb(V3 c){float l=c.x+.3963377774f*c.y+.2158037573f*c.z,m=c.x-.1055613458f*c.y-.0638541728f*c.z,s=c.x-.0894841775f*c.y-1.2914855480f*c.z;l=l*l*l;m=m*m*m;s=s*s*s;
  return{4.0767416621f*l-3.3077115913f*m+.2309699292f*s,-1.2684380046f*l+2.6097574011f*m-.3413193965f*s,-.0041960863f*l-.7034186147f*m+1.7076147010f*s};}
inline V3 oklch(float L,float C,float h){if(C<=0||L<=0||L>=1){fprintf(stderr,"純白・純黒・無彩色は使えません: %g %g %g\n",L,C,h);exit(1);}h*=PI/180;return vmax(oklab2rgb({L,C*cosf(h),C*sinf(h)}),V3(0.0005f));}
// ---- 並列
inline int nthreads(){static int n=getenv("NT")?atoi(getenv("NT")):(int)std::thread::hardware_concurrency();return n;}
template<class F> void parallel(int64_t n,int64_t grain,F f){ std::atomic<int64_t> c{0}; vector<std::thread> t; for(int k=0;k<nthreads();k++)t.emplace_back([&,k]{for(;;){int64_t i=c.fetch_add(grain);if(i>=n)break;f(i,min(n,i+grain),k);}}); for(auto&x:t)x.join(); }
inline double now(){return std::chrono::duration<double>(std::chrono::steady_clock::now().time_since_epoch()).count();}
// ---- 雑音
inline float vnoise(V3 p,uint32_t seed=0){ int ix=floorf(p.x),iy=floorf(p.y),iz=floorf(p.z); float fx=p.x-ix,fy=p.y-iy,fz=p.z-iz; auto q=[](float t){return t*t*t*(t*(t*6-15)+10);}; float u=q(fx),v=q(fy),w=q(fz);
  auto g=[&](int a,int b,int c){uint32_t h=hash32((ix+a)*73856093u^(iy+b)*19349663u^(iz+c)*83492791u^seed*2654435761u);float X=fx-a,Y=fy-b,Z=fz-c;switch(h&15){case 0:return X+Y;case 1:return -X+Y;case 2:return X-Y;case 3:return -X-Y;case 4:return X+Z;case 5:return -X+Z;case 6:return X-Z;case 7:return -X-Z;case 8:return Y+Z;case 9:return -Y+Z;case 10:return Y-Z;case 11:return -Y-Z;case 12:return X+Y;case 13:return -Y+Z;case 14:return -X+Y;default:return -Y-Z;}};
  auto L=[](float a,float b,float t){return a+(b-a)*t;};
  return L(L(L(g(0,0,0),g(1,0,0),u),L(g(0,1,0),g(1,1,0),u),v),L(L(g(0,0,1),g(1,0,1),u),L(g(0,1,1),g(1,1,1),u),v),w); }
inline float fbm(V3 p,int o,uint32_t seed=0,float gain=.5f){float s=0,a=1,n=0;for(int i=0;i<o;i++){s+=a*vnoise(p,seed+i);n+=a;a*=gain;p=p*2.03f+V3(17.1f,3.7f,9.2f);}return s/n;}
// 細胞雑音：最近点との距離 F1,F2 と細胞番号
inline void cell(V3 p,float&F1,float&F2,uint32_t&id,float jit=1){int ix=floorf(p.x),iy=floorf(p.y),iz=floorf(p.z);F1=F2=9;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){uint32_t h=hash32((ix+a)*73856093u^(iy+b)*19349663u^(iz+c)*83492791u);V3 q(ix+a+.5f+jit*(hashf(h)-.5f),iy+b+.5f+jit*(hashf(h+1)-.5f),iz+c+.5f+jit*(hashf(h+2)-.5f));float d=len(q-p);if(d<F1){F2=F1;F1=d;id=h;}else if(d<F2)F2=d;}}
// ---- 波長：380..730nm を一様に引き、白で (1,1,1) になる RGB 重み
struct Spectral{ static constexpr int N=256; V3 w[N]; 
  static V3 xyz(float l){auto g=[](float x,float m,float a,float b){float t=(x-m)*(x<m?a:b);return expf(-.5f*t*t);};
    return{.362f*g(l,442,.0624f,.0374f)+1.056f*g(l,599.8f,.0264f,.0323f)-.065f*g(l,501.1f,.0490f,.0382f),.821f*g(l,568.8f,.0213f,.0247f)+.286f*g(l,530.9f,.0613f,.0322f),1.217f*g(l,437,.0845f,.0278f)+.681f*g(l,459,.0385f,.0725f)};}
  Spectral(){V3 s(0);for(int i=0;i<N;i++){V3 c=xyz(lam((i+.5f)/N));w[i]={3.2406f*c.x-1.5372f*c.y-.4986f*c.z,-.9689f*c.x+1.8758f*c.y+.0415f*c.z,.0557f*c.x-.2040f*c.y+1.0570f*c.z};s+=w[i];}s=s/N;for(auto&c:w)c=c/s;}
  static float lam(float u){return 390+310*u;} V3 rgb(float u)const{return w[min(N-1,int(u*N))];} };
inline Spectral SPEC;
// Cauchy: n(λ)=n_d+B(1/λ²-1/λd²)  (λ: µm)
inline float iorAt(float nd,float B,float u){float l=Spectral::lam(u)*1e-3f;return nd+B*(1/(l*l)-1/(.5876f*.5876f));}
