// zone.cpp — Z4：歯車の橋と運河。生成の順：地面の下ごしらえ → 橋 → 運河 → 上流の村 → 橋の前後の野
#include "z4.h"
#include <chrono>
extern "C" void zone_build(World&W){using namespace z4;W.M.prefix="z4";auto t0=std::chrono::steady_clock::now();auto tick=[&](const char*n){auto t=std::chrono::steady_clock::now();auto&s=W.stat[W.curZone];printf("  z4 %-10s %.2fs  tris %.2fM inst %zu\n",n,std::chrono::duration<double>(t-t0).count(),s[0]*1e-6,s[1]);t0=t;};
  prepTerrain(W);prepPasture(W);tick("terrain");buildBridge(W);tick("bridge");buildCanalZone(W);tick("canal");buildUpstream(W);tick("upstream");buildFields(W);tick("fields");closeSlivers(W);checkFolk();dumpMap(W);}
