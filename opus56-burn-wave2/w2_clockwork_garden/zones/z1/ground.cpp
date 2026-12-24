// ground.cpp — 地面の整形（石造の下は低く、縁は石の面までぴったり）と、道・花壇の塗り、芝と小花の散布
#include "z1.h"
namespace z1{
void ground(Ctx&C){Terrain&T=C.W.T;float wx=C.val("wing",0,26.5f);
  for(int j=0;j<T.n;j++){float z=T.z0+j*T.d;if(z<-14.5f||z>14)continue;for(int i=0;i<T.n;i++){float x=T.x0+i*T.d,ax=std::fabs(x);if(ax>wx)continue;float r=std::hypot(x,z);float&h=T.g[(size_t)j*T.n+i];
    if(z<=-3.5f){float y=YG-.03f+.03f*noise(vec3(x*.5f,1,z*.5f));if(ax<8.6f&&r<13.0f)y=YG-.14f;if(z>-10)h=y;else h=mix(h,y,smooth(-14.5f,-12.5f,z));}
    else{float y=-.035f+.012f*noise(vec3(x*.4f,3,z*.4f));if(r<7.2f)y=-.6f;if(x>7.6f&&x<13.4f&&z<-1.4f)y=-.6f;if(z<9)h=y;else h=mix(y,h,smooth(9,14,z));}}}
  // 塗り：ch0=砂利 1=土 3=刈り芝
  for(int s:{-1,1}){T.paint({{s*8.8f,0,-1.9f},{s*25.f,0,-1.9f}},.7f,0);T.paint({{s*8.4f,0,1.6f},{s*24.f,0,1.6f}},1.15f,0);T.paint({{s*24.f,0,-2.f},{s*24.f,0,9.f}},.8f,0);T.paint({{s*9.6f,0,-5.0f},{s*25.5f,0,-5.0f}},.62f,1);T.paint({{s*4.2f,0,-13.f},{s*9.f,0,-9.f},{s*23.f,0,-8.0f},{s*(s<0?28.6f:27.5f),0,s<0?-8.3f:-8.8f}},.85f,0);}
  T.paint({{0,0,8.6f},{0,0,24.f}},3.1f,0);}
}
