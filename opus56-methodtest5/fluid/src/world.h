#pragma once
#include "grid.h"
#include "scene.h"
#include <sys/stat.h>
// 水と場面の境目：静止した距離場＋回る水車
struct World{SGrid g;bool hasBody=false;double th=.1,om=.6,I=240,T0=40,c1=480,hold=0;VF w2;static constexpr float wc=.004f;int wn=0;double tqAvg=0;
  void wheelTable(){float R=sc::WR+.2f;wn=(int)(2*R/wc)+2;w2.resize((size_t)wn*wn);
    PAR(omp parallel for)
    for(int j=0;j<wn;j++)for(int i=0;i<wn;i++)w2[(size_t)j*wn+i]=sc::WheelShape::d2(i*wc-R,j*wc-R);}
  float d2(float x,float y)const{float R=sc::WR+.2f;float a=clampf((x+R)/wc,0,wn-1.01f),b=clampf((y+R)/wc,0,wn-1.01f);int i=(int)a,j=(int)b;a-=i;b-=j;const float*q=&w2[(size_t)j*wn+i];return mix(mix(q[0],q[1],a),mix(q[wn],q[wn+1],a),b);}
  float d3(V3 q)const{float r=std::hypot(q.x,q.y);float a=std::max(d2(q.x,q.y),std::fabs(q.z)-sc::WW);float s=std::max(std::max(r-sc::WR,sc::WRi-.10f-r),std::fabs(std::fabs(q.z)-sc::WW-.022f)-.022f);return std::min(a,s);}
  WallHit wall(V3 p)const{return g.get(p);}
  WallHit bodyWall(V3 p)const{V3 q=p-sc::WC;if(std::fabs(q.z)>sc::WW+.16f||q.x*q.x+q.y*q.y>(sc::WR+.12f)*(sc::WR+.12f))return{1e9,{0,1,0}};float c=std::cos(-th),s=std::sin(-th);V3 l{c*q.x-s*q.y,s*q.x+c*q.y,q.z};const float e=.003f;float d=d3(l);if(d>.12f)return{d,{0,1,0}};V3 n{d3(l+V3(e,0,0))-d3(l-V3(e,0,0)),d3(l+V3(0,e,0))-d3(l-V3(0,e,0)),d3(l+V3(0,0,e))-d3(l-V3(0,0,e))};n=norm(n);return{d,{c*n.x+s*n.y,-s*n.x+c*n.y,n.z}};}
  V3 bodyCenter()const{return sc::WC;} V3 bodyVel(V3 p)const{V3 q=p-sc::WC;return{(float)(-om*q.y),(float)(om*q.x),0};}
  // 回転：水の回転力 − 石臼の負荷。上掛けなので手前から見て時計回り（om<0）
  void advance(double tq,float dt){tqAvg+=(tq-tqAvg)*std::min(1.,dt/.25);if(hold>0){hold-=dt;th+=om*dt;return;}double load=-(T0*std::tanh(om/.08)+c1*om);om+=(tq+load)/I*dt;om=std::max(-3.,std::min(3.,om));th+=om*dt;}
};
