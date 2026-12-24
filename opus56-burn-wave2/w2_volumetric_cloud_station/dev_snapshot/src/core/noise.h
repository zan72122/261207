#pragma once
#include "vmath.h"
// 解析ノイズ（形状生成用）。描画用の周期3D表は volume/noisetex.h
inline float vnoise3(V3 p){int X=(int)floorf(p.x),Y=(int)floorf(p.y),Z=(int)floorf(p.z);V3 f(p.x-X,p.y-Y,p.z-Z);auto q=[](float t){return t*t*t*(t*(t*6-15)+10);};float u=q(f.x),v=q(f.y),w=q(f.z);auto h=[&](int a,int b,int c){return h2f(hash3(X+a,Y+b,Z+c));};
  float a=lerp(lerp(h(0,0,0),h(1,0,0),u),lerp(h(0,1,0),h(1,1,0),u),v),b=lerp(lerp(h(0,0,1),h(1,0,1),u),lerp(h(0,1,1),h(1,1,1),u),v);return lerp(a,b,w);} // 0..1
inline float gnoise3(V3 p){int X=(int)floorf(p.x),Y=(int)floorf(p.y),Z=(int)floorf(p.z);V3 f(p.x-X,p.y-Y,p.z-Z);auto q=[](float t){return t*t*t*(t*(t*6-15)+10);};float u=q(f.x),v=q(f.y),w=q(f.z);
  auto g=[&](int a,int b,int c){uint32_t h=hash3(X+a,Y+b,Z+c)&15;V3 d(f.x-a,f.y-b,f.z-c);float uu=h<8?d.x:d.y,vv=h<4?d.y:(h==12||h==14?d.x:d.z);return((h&1)?-uu:uu)+((h&2)?-vv:vv);};
  return lerp(lerp(lerp(g(0,0,0),g(1,0,0),u),lerp(g(0,1,0),g(1,1,0),u),v),lerp(lerp(g(0,0,1),g(1,0,1),u),lerp(g(0,1,1),g(1,1,1),u),v),w);} // 約-1..1
inline float gnoise2(float x,float z,int seed=0){return gnoise3({x,seed*17.31f+.37f,z});}
inline float fbm3(V3 p,int o,float g=.5f,float l=2.03f){float a=1,s=0,n=0;for(int i=0;i<o;i++){s+=a*gnoise3(p);n+=a;a*=g;p=V3(p.z*l+11.3f,p.x*l+5.7f,p.y*l-3.1f);}return s/n;}
inline float fbm2(float x,float z,int o,int seed=0,float g=.5f){float a=1,s=0,n=0;for(int i=0;i<o;i++){s+=a*gnoise2(x,z,seed+i);n+=a;a*=g;float t=x*1.6f+z*1.2f;z=-x*1.2f+z*1.6f+7.7f;x=t+3.3f;}return s/n;}
inline float ridged2(float x,float z,int o,int seed=0,float g=.5f){float a=1,s=0,n=0,w=1;for(int i=0;i<o;i++){float v=1-std::fabs(gnoise2(x,z,seed+i))*1.4f;v=std::max(v,0.f);v*=v;s+=a*v*w;n+=a;w=sat(v*1.8f);a*=g;float t=x*1.6f+z*1.2f;z=-x*1.2f+z*1.6f+7.7f;x=t+3.3f;}return s/n;}
// 細胞ノイズ: F1,F2 と細胞ID
inline void worley2(float x,float z,int seed,float&f1,float&f2,uint32_t&id,V2*ctr=nullptr){int X=(int)floorf(x),Z=(int)floorf(z);f1=f2=9;id=0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){uint32_t h=hash3(X+i,Z+j,seed);float px=X+i+.15f+.7f*h2f(h),pz=Z+j+.15f+.7f*h2f(hash32(h));float d=sqrtf(sqr(px-x)+sqr(pz-z));if(d<f1){f2=f1;f1=d;id=h;if(ctr)*ctr={px,pz};}else if(d<f2)f2=d;}}
inline float worley3(V3 p,int seed=0){int X=(int)floorf(p.x),Y=(int)floorf(p.y),Z=(int)floorf(p.z);float f=9;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){uint32_t h=hash2(hash3(X+i,Y+j,Z+k),seed);V3 q(X+i+h2f(h),Y+j+h2f(hash32(h)),Z+k+h2f(hash32(h+7)));f=std::min(f,len2(q-p));}return sqrtf(f);}
