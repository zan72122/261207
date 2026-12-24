// zone.cpp — Z2：大ゼンマイ動力所(B1)・北の伝動軸(B2)・西庭(B3)・西の斜面(B4)
#include "common.h"
#include <chrono>
extern "C" void zone_build(World&W){using namespace z2;L=readLayout("zones/z2/layout.txt");for(auto&r:rows("seed"))SEED=(int)r[0];W.M.prefix="z2";auto t0=std::chrono::steady_clock::now();auto lap=[&](const char*n){auto t=std::chrono::steady_clock::now();printf("  z2 %s %.2fs\n",n,std::chrono::duration<double>(t-t0).count());t0=t;};
  buildSpring(W);lap("spring");
#ifndef ONLY_B1
  buildNorthLine(W);lap("north line");buildWestGarden(W);lap("west garden");buildSlope(W);lap("slope");
#endif
}
