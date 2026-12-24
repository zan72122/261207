#pragma once
#include "../kit.h"
#include "../volume/cloud.h"
struct Open{float x,y,w,h;}; // 中心x, 下端y
void wallPanel(MB&b,float w,float h,float th,const std::vector<Open>&o); // XY面, x中央, y=0から, 表面z=0, 奥へ -th
void buildStation(Scene&S,World&W); void buildTrain(Scene&S,World&W); void buildPrincess(Scene&S,World&W);
