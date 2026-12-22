// world.h — shared build context: material ids + builders + stage layout (metres, +y up, camera on +z)
#pragma once
#include "geom.h"
struct World { Scene s; std::map<std::string,int> m,d; // materials / media by name
  int M(const char*n)const{auto i=m.find(n);if(i==m.end()){printf("no material %s\n",n);exit(1);}return i->second;} };
inline float envF(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;} // look-dev overrides
// ---- stage: a round layered-cake dais in an open chocolate pavilion ----
constexpr float DAIS_Y=.48f,STEP=.16f; const vec3 DAIS_C(0,0,-.55f); constexpr float DAIS_R[3]={1.72f,2.16f,2.60f};
const vec3 PRINCESS_POS(.0f,DAIS_Y,-.10f);
float floorHeight(float x,float z);
float daisSDF(vec3 p); // cake tiers as cloth meets them: ganache lip, wall and the ring of piped cream at each foot
void buildMaterials(World&w);
void buildPalace(World&w); void buildCandy(World&w); void buildCastle(World&w); void buildClouds(World&w); void buildChandelier(World&w); void buildPrincess(World&w,const std::string&parts);
