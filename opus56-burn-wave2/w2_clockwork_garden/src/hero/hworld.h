// hworld.h — the small build context the princess code expects: the shared scene, her own materials, a flat floor at y=0
#pragma once
#include "../geom.h"
#include <map>
struct HeroWorld { Scene&s; std::map<std::string,int> m;
  int M(const char*n)const{auto i=m.find(n);if(i==m.end()){printf("no material %s\n",n);exit(1);}return i->second;} };
inline float envF(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;} // look-dev overrides
constexpr float DAIS_Y=0; const vec3 PRINCESS_POS(0,0,0);
inline float floorHeight(float x,float z){float r=std::sqrt(x*x+z*z);return -.050f*smooth(.752f,.792f,r);} // the train spills over the rim of the fixed dais onto the turning sun gear's face
inline float daisSDF(vec3 p){return p.y;}
