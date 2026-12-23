// hair.h — strand hair interface
#pragma once
#include "face.h"
#include "bodysdf.h"
struct HairCfg{ std::string key="hair"; vec3 wind{.05f,0,-.12f}; bool lab=false; Curves*sink=nullptr; /* collect instead of adding to the scene */ };
extern HairCfg gHairCfg; extern std::function<float(vec3)> gHairObstacle; // collar / hood / cape distance (world)
int hairMat(HW&w); void buildHair(HW&w); const VoxSDF& bodyField();
