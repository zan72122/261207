#pragma once
#include "geom.h"
#include <map>
struct DressData{ Mesh bodice,tulle,skirt; std::vector<Mesh> sleeves; std::vector<std::vector<vec3>> loops; float midY=0,topY=0,botY=0,tiaraLift=.0190f; vec3 axis,fw; int mSatin=0,mPiping=0,mLace=0,mThread=0; };
extern DressData gDress;

vec3 gownColor(int state,float v);
