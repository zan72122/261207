// scatter.h — woods, meadows, brooks
#pragma once
#include "z6.h"
namespace z6{
float fbm2(float x,float z,float s,int seed); float woodness(float x,float z);
void woods(float x0,float z0,float x1,float z1,float r,int seed,int kind/*0 near own ground 1 outer ring*/); void meadow(float x0,float z0,float x1,float z1,float r,int seed,int lod); void clumps(); void brook(const string&id,const vector<vec2>&p,float w,int seed); void bridgeSmall(vec2 c,vec2 d,float span,float w); vector<vec2> lanePts(const string&k,int nth=0);
}
