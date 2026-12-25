#pragma once
// 雲海の体積密度場と光輸送格子
#include "../world.h"
#include "../kit.h"
#include "sky.h"
#include <immintrin.h>
struct NoiseTex{int n=128;std::vector<uint8_t> d;
  inline float at(V3 p)const{float x=p.x*n,y=p.y*n,z=p.z*n;int X=(int)floorf(x),Y=(int)floorf(y),Z=(int)floorf(z);float u=x-X,v=y-Y,w=z-Z;int m=n-1;int x0=X&m,x1=(X+1)&m;int sh=__builtin_ctz(n);size_t y0=(size_t)(Y&m)<<sh,y1=(size_t)((Y+1)&m)<<sh,z0=(size_t)(Z&m)<<(2*sh),z1=(size_t)((Z+1)&m)<<(2*sh);const uint8_t*q=d.data();
    float a=q[z0+y0+x0]*(1-u)+q[z0+y0+x1]*u,b=q[z0+y1+x0]*(1-u)+q[z0+y1+x1]*u,c=q[z1+y0+x0]*(1-u)+q[z1+y0+x1]*u,e=q[z1+y1+x0]*(1-u)+q[z1+y1+x1]*u;return((a*(1-v)+b*v)*(1-w)+(c*(1-v)+e*v)*w)*(1/255.f);} };
template<class T> struct Grid3{int nx=0,ny=0,nz=0;V3 lo,cell,ic;std::vector<T> d;void init(int a,int b,int c,V3 l,V3 ce){nx=a;ny=b;nz=c;lo=l;cell=ce;ic={1/ce.x,1/ce.y,1/ce.z};d.resize((size_t)a*b*c);}size_t id(int x,int y,int z)const{return((size_t)z*nx+x)*ny+y;} // y方向連続
  V3 pos(int x,int y,int z)const{return{lo.x+x*cell.x,lo.y+y*cell.y,lo.z+z*cell.z};}
  bool in(V3 p)const{return p.x>=lo.x&&p.z>=lo.z&&p.x<lo.x+(nx-1)*cell.x&&p.z<lo.z+(nz-1)*cell.z;}
  // 三線形(値はfloatへ変換できる型)。y は端で固定
  template<class C> auto tri(V3 p,C conv)const{float x=clampf((p.x-lo.x)*ic.x,0,nx-1.001f),y=clampf((p.y-lo.y)*ic.y,0,ny-1.001f),z=clampf((p.z-lo.z)*ic.z,0,nz-1.001f);int X=(int)x,Y=(int)y,Z=(int)z;float u=x-X,v=y-Y,w=z-Z;const T*q=&d[id(X,Y,Z)];size_t dx=ny,dz=(size_t)nx*ny;
    auto a=conv(q[0])*(1-v)+conv(q[1])*v,b=conv(q[dx])*(1-v)+conv(q[dx+1])*v,c=conv(q[dz])*(1-v)+conv(q[dz+1])*v,e=conv(q[dz+dx])*(1-v)+conv(q[dz+dx+1])*v;return(a*(1-u)+b*u)*(1-w)+(c*(1-u)+e*u)*w;} };
struct H4{uint16_t v[3];uint16_t od;}; // 半精度: 散乱源 J(RGB) と太陽方向の光学的厚さ
struct V4f{float x,y,z,w;V4f operator*(float s)const{return{x*s,y*s,z*s,w*s};}V4f operator+(V4f o)const{return{x+o.x,y+o.y,z+o.z,w+o.w};}};
inline V4f h2v(const H4&h){__m128 f=_mm_cvtph_ps(_mm_loadl_epi64((const __m128i*)&h));V4f r;_mm_storeu_ps(&r.x,f);return r;}
inline H4 v2h(V4f v){H4 h;_mm_storel_epi64((__m128i*)&h,_mm_cvtps_ph(_mm_loadu_ps(&v.x),0));return h;}
struct Puff{V3 c;float r;float a;}; // 蒸気の塊(中心・半径・濃さ)
struct WakeCell{int16_t o[3];int16_t e;}; // 逆流写像の変位 ψ(x)-x（1/256 m）と蒸発量 e（1/4096）
struct CloudParams{ float sigma=.19f; float A0=40,A05=25,A1=19,A2=6.6f,A3=2.9f,A4=.90f; float L0=640,L0b=397,L05=283,L1=168,L2=47,L3=12.1f,L4=3.4f; float g1=.83f,g2=-.18f,wf=.82f; int orders=10; float msGain=1; float dispMax=66; };
struct CloudField{ const World*W=nullptr; const Sky*sky=nullptr; CloudParams P; NoiseTex bil,per;
  Grid3<int16_t> far,near; // 基底の符号つき距離 [1/16 m] 正=雲の中
  std::vector<float> top2,thk2,puf2,trk2;int n2=0;float x2=0,c2=1; // 広域2D（外周と一様性の変調）
  Grid3<H4> lfar,lnear; bool lit=false; std::vector<float> gl;int gn=0;float gx=0,gc=1; // 地上の明かりの面放射
  Grid3<WakeCell> wake; bool hasWake=false; std::vector<Puff> puffs; Box3 puffBB; std::vector<std::vector<uint16_t>> puffBin;V3 pbLo;float pbC=6;int pbx=0,pby=0,pbz=0;
  bool mistOn=false, hazeOn=false; float mistAmt=1, laneAmt=1; float hazeB=2.6e-5f; Box3 mistBB; V3 bowP,bowD;
  float yTop=1700,yBot=-420;
  void build(const World&,const Sky&,const std::string&cache,bool lite=false);
  void buildWake(const std::string&cache); void buildPuffs();
  void solveLight(const std::vector<Light>&L,const std::string&cache);
  float map2(const std::vector<float>&m,float x,float z)const{float X=clampf((x-x2)/c2,0,n2-1.001f),Z=clampf((z-x2)/c2,0,n2-1.001f);int i=(int)X,j=(int)Z;float u=X-i,v=Z-j;const float*q=&m[(size_t)j*n2+i];return(q[0]*(1-u)+q[1]*u)*(1-v)+(q[n2]*(1-u)+q[n2+1]*u)*v;}
  float base(V3 p)const{auto c=[](int16_t v){return v*(1/16.f);};if(near.in(p)&&p.y<near.lo.y+(near.ny-1)*near.cell.y&&p.y>near.lo.y){float a=near.tri(p,c);float yt=near.lo.y+(near.ny-1)*near.cell.y;float ex=std::min(std::min(p.x-near.lo.x,near.lo.x+(near.nx-1)*near.cell.x-p.x),std::min(p.z-near.lo.z,near.lo.z+(near.nz-1)*near.cell.z-p.z));float k=std::max(smooth(yt-56,yt-4,p.y),1-smooth(4,90,ex)); /*格子の切り替えが水平な切れ込みにならないよう、上端と外周で遠景格子へ混ぜる*/return k>0?lerp(a,far.tri(p,c),k):a;}if(far.in(p))return far.tri(p,c);float t=map2(top2,p.x,p.z),h=map2(thk2,p.x,p.z)*.5f;return h-std::fabs(p.y-(t-h));}
  // D: 表面からの深さ(m, 正=中)。skip: D<0 のとき安全に進める距離の目安
  float D(V3 p,float fp,float&skip)const;
  std::vector<Spray> sprays;struct SprayG{Box3 bb;std::vector<Box3> b;std::vector<int> i;};std::vector<SprayG> sprayG;void setSprays(const std::vector<Spray>&s);float spray(V3 p,float&skip)const;float dens(V3 p,float fp,float&skip)const; float dens(V3 p,float fp)const{float s;return dens(p,fp,s);} // 消散係数 1/m（雲＋蒸気＋漂う霧）
  float mist(V3 p)const; float lane(V3 p)const; Box3 laneBB; float relief(V3 p,float fp)const; float haze(float y)const{return hazeOn?hazeB*(.35f+expf(-(y+60)/420.f)):0;}
  float sunOD(V3 p,float fp,float jit,bool full=true)const; // 太陽までの光学的厚さ（近傍は細部つき行進＋格子）
  V4f grid(V3 p)const{ /*近景格子の端12%は遠景格子へなだらかに混ぜる（境目の段を作らない）*/
    if(lnear.in(p)&&p.y>lnear.lo.y&&p.y<lnear.lo.y+(lnear.ny-1)*lnear.cell.y){const float hx=(lnear.nx-1)*lnear.cell.x*.5f,top=lnear.lo.y+(lnear.ny-1)*lnear.cell.y;float e=std::max(std::fabs(p.x-(lnear.lo.x+hx)),std::fabs(p.z-(lnear.lo.z+hx)))/hx;float k=std::max(smooth(.86f,.99f,e),smooth(top-62,top-4,p.y));V4f a=lnear.tri(p,h2v);if(k<=0||!lfar.in(p))return a;V4f b=lfar.tri(p,h2v);return V4f{lerp(a.x,b.x,k),lerp(a.y,b.y,k),lerp(a.z,b.z,k),lerp(a.w,b.w,k)};}
    return lfar.in(p)?lfar.tri(p,h2v):gridOut(p);}
  V4f gridOut(V3 p)const; float sunSin()const;
};
inline float hg(float c,float g){return(1-g*g)/(4*PI*powf(std::max(1+g*g-2*g*c,1e-5f),1.5f));}
