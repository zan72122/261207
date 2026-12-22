// world.h — shared build context: material ids + builders.  Axes: +Z = direction of travel, +X = princess' left, y=0 = ice surface, metres
#pragma once
#include "geom.h"
struct World { Scene s;
  int mCrystal=0,mSilver=0,mGold=0,mPearl=0,mGem=0; int dCrystal=0,dGem=0,dIce=0; };
extern float gStarSigma,gAuroraAz;
void buildMaterials(World&w);
void buildSky(World&w); void buildLake(World&w); void buildLand(World&w); void buildFrost(World&w,vec3 cam,vec3 look);
void buildSleigh(World&w); void buildFoxes(World&w); void buildPrincess(World&w,int parts); void buildAir(World&w);
inline float env01(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;} // look-dev overrides, never set in final renders
constexpr float TRACE_Y=.425f,TRACE_Z=1.225f; // cross-bar between the runner volutes: the traces are tied here
