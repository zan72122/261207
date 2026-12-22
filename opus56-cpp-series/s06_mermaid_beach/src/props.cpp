// props.cpp — shells, starfish and pearls left by the sea
#include "world.h"
Mesh scallop(int nu,int nv,int ribs){Mesh m=gridMesh(nu,nv,[=](float u,float v){float a=u*2-1,an=a*1.22f;float rb=std::cos(a*ribs*PI);float R=1+.030f*rb-.10f*std::pow(std::fabs(a),3.f);float r=std::pow(std::max(v,.002f),.92f)*R;float dome=.42f*std::sqrt(v)*(1-.80f*v*v)*std::cos(an*.82f);float rel=.030f*rb*smooth(0,.25f,v)*(1-.15f*v);float ear=smooth(.28f,.05f,v)*smooth(.75f,1.f,std::fabs(a));return vec3(std::sin(an)*r+ear*.13f*(a<0?-1:1),dome+rel,std::cos(an)*r);});return m;}
void buildProps(World&w){(void)w;}
