// air.cpp — what the lamp light catches: diamond dust round the lantern, powder thrown up by paws and runners
#include "sleigh.h"
using namespace sleigh;
void buildAir(World&w){Scene&S=w.s;
  S.fog.dust=[](vec3 p){float d=0;
    vec3 q=p-LANTERN;float r2=dot(q,q);if(r2<9.f){float n=fbm(vec3(p.x*2.1f,p.y*2.6f,p.z*1.6f)+vec3(4,2,9),3);d+=env01("DL",.115f)*std::exp(-r2/(1.35f*1.35f))*sat(.60f+1.5f*n);}
    if(p.y<.9f){ // powder: a low wake behind the runners and small puffs under the leading paws
      for(int s=-1;s<=1;s+=2){float x=p.x-s*.36f;float zb=.9f-p.z;if(zb>0&&zb<4.5f){float wd=.05f+.10f*zb,h=.045f+.11f*std::sqrt(zb);float n=fbm(vec3(p.x*5,p.y*6,p.z*2.6f)+vec3(s*7,0,3),4);d+=env01("DW",8.f)*std::exp(-sqr(x/wd))*std::exp(-p.y/h)*sat(-.10f+2.4f*n)*smooth(0,.4f,zb)*std::exp(-zb*.62f);}}
      static const vec4 paw[]={{.45f,.0f,2.98f,.115f},{.36f,.0f,2.42f,.135f},{-.45f,.0f,2.84f,.115f},{-.34f,.0f,2.32f,.135f},{-.02f,.0f,4.88f,.115f},{.06f,.0f,4.38f,.135f}};
      for(auto&a:paw){vec3 e((p.x-a.x),p.y*1.25f,(p.z-a.z)*.60f);e.z+=.10f*sat(p.y*5);float g=dot(e,e)/(a.w*a.w);if(g<6){float n=fbm(p*11.f+vec3(a.z),4);d+=env01("DP",15.f)*std::exp(-g)*sat(-.12f+2.6f*n);}}}
    return d;};
}
