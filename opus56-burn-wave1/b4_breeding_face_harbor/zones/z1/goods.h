#pragma once
#include "common.h"
namespace z1 {
void fillStall(World&W,Bin&b,int kind,float w,float d,Rng&r,int lod);
Mesh star3(float R,float r,float t); Mesh fishM(float L,int seed); Mesh hangCloth(float w,float h,float t,int seed);
void wreath(World&W,Bin&b,vec3 c,float R,int seed,const Xf&x,int ribbon);
Bin mug(World&W,Lch c); Bin toyHorse(World&W,Lch c,Lch m); Bin nutcracker(World&W,Lch c,float h);
}
